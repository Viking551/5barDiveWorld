/* Treffpunkt Baumgärtli: ein offener Raum. Läuft als Cloudflare Worker, jeder Raum ist ein Durable Object.
   Der Server prüft alles, was von den Browsern kommt, und gibt es an die anderen weiter. Gespeichert wird nichts. */
import { DurableObject } from 'cloudflare:workers';
import { FISCHE, SAETZE, GESTEN } from '../spiel/js/treffpunkt/saetze.js';
import { festeRegeln, harmlos, kiErlaubt, kiProbe } from './filter.js';

const PLAETZE = 20, // so viele Leute pro Raum
  RAEUME = 5, // so viele Räume höchstens
  TAKT = 120, // ms, so oft gehen Positionen hinaus
  HOERWEITE = 20, // Meter, so weit reicht der Chat
  SPERRE = 15 * 60e3,
  ORTE = ['', 'see', 'shop', 'studio', 'bad'];

export default {
  async fetch(req, env) {
    const u = new URL(req.url);
    if (u.pathname === '/raum/da') return Response.json({ ok: true, chat: env.CHAT === 'an' });
    if (u.pathname === '/raum/ki') return Response.json(await kiProbe(env));
    if (u.pathname !== '/raum') return env.ASSETS.fetch(req);
    if (req.headers.get('Upgrade') !== 'websocket') return new Response('WebSocket erwartet', { status: 426 });
    /* nur die eigene Seite darf sich verbinden */
    const von = req.headers.get('Origin');
    if (von && new URL(von).host !== u.host) return new Response('fremde Seite', { status: 403 });
    for (let i = 1; i <= RAEUME; i++) {
      const r = await env.RAUM.get(env.RAUM.idFromName('raum' + i)).fetch(req);
      if (r.status !== 503) return r;
    }
    return new Response('alles voll', { status: 503 });
  },
};

/* Kopf unter Wasser: dort hört man nichts, es gehen nur Handzeichen */
const taucht = (p) => !!p.p && !!p.p[5] && p.p[6] < 0.5;
const zahl = (v, a, b) => (Number.isFinite(v) ? Math.round(Math.min(b, Math.max(a, v)) * 100) / 100 : 0),
  wort = (v) => (typeof v === 'string' && /^[a-z0-9_-]{1,24}$/i.test(v) ? v : null);

/* Aussehen: nur kurze Kennwörter und kleine Zahlen, keine freien Texte */
const aussehen = (c) => {
  const fit = {};
  for (const [k, v] of Object.entries(c?.fit || {}).slice(0, 12)) if (wort(k) && wort(v)) fit[k] = v;
  return {
    sex: ['m', 'f', 'k'].includes(c?.sex) ? c.sex : 'm',
    skin: zahl(c?.skin, 0, 20) | 0,
    hair: zahl(c?.hair, 0, 20) | 0,
    style: wort(c?.style) || 'kurz',
    bart: typeof c?.bart === 'string' ? wort(c.bart) || false : !!c?.bart,
    fit,
  };
};

export class Raum extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
    this.leute = new Map(); // Verbindung -> Person
    this.takt = new Map(); // Verbindung -> Bremse
    this.gesperrt = new Map(); // Kennung -> bis wann
    this.neu = new Set(); // wer sich seit dem letzten Takt bewegt hat
    this.uhr = null;
    /* nach einer Ruhepause sind die Verbindungen noch da */
    for (const ws of ctx.getWebSockets()) {
      const p = ws.deserializeAttachment();
      if (p) this.leute.set(ws, p);
    }
    ctx.setWebSocketAutoResponse(new WebSocketRequestResponsePair('ping', 'pong'));
  }

  async fetch(req) {
    /* Kennung für Sperren: verschlüsselte IP mit Tagesdatum, nur im Arbeitsspeicher */
    const roh = (req.headers.get('CF-Connecting-IP') || '') + new Date().toISOString().slice(0, 10) + this.ctx.id,
      h = new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(roh))),
      wer = [...h.slice(0, 8)].map((b) => b.toString(16).padStart(2, '0')).join('');
    const bis = this.gesperrt.get(wer);
    if (bis > Date.now()) return new Response('gesperrt', { status: 403 });
    if (bis) this.gesperrt.delete(wer);
    this.fegen();
    if (this.ctx.getWebSockets().length >= PLAETZE) return new Response('voll', { status: 503 });
    const [a, b] = Object.values(new WebSocketPair());
    this.ctx.acceptWebSocket(b);
    const benutzt = new Set([...this.leute.values()].map((p) => p.id));
    let id = 1;
    while (benutzt.has(id)) id++;
    const p = { id, wer, da: false, n: '', c: null, p: null, strafe: 0, melder: [], seit: Date.now() };
    this.leute.set(b, p);
    b.serializeAttachment(p);
    return new Response(null, { status: 101, webSocket: a });
  }

  /* Tote Verbindungen: jedes Spiel meldet sich alle 25 Sekunden */
  fegen() {
    const jetzt = Date.now();
    this.gefegt = jetzt;
    for (const [ws, p] of this.leute) {
      const zuletzt = Math.max(p.seit, this.ctx.getWebSocketAutoResponseTimestamp(ws)?.getTime() || 0);
      if (jetzt - zuletzt > 80e3) this.raus(ws, 'still');
    }
  }

  an(ws, m) {
    try {
      ws.send(typeof m === 'string' ? m : JSON.stringify(m));
    } catch (e) {}
  }
  alle(m, ausser) {
    const s = JSON.stringify(m);
    for (const [ws, p] of this.leute) if (ws !== ausser && p.da) this.an(ws, s);
  }

  /* Eimer: füllt sich mit der Zeit, jede Nachricht kostet */
  darf(ws, art, proSek, vorrat) {
    const k = this.takt.get(ws) || {};
    this.takt.set(ws, k);
    const jetzt = Date.now(),
      e = (k[art] = k[art] || { v: vorrat, t: jetzt });
    e.v = Math.min(vorrat, e.v + ((jetzt - e.t) / 1000) * proSek);
    e.t = jetzt;
    if (e.v < 1) return false;
    e.v--;
    return true;
  }

  async webSocketMessage(ws, roh) {
    const ich = this.leute.get(ws);
    if (!ich) return;
    if (typeof roh !== 'string' || roh.length > 1500) return this.raus(ws, 'zu gross');
    if (!this.darf(ws, 'alles', 12, 40)) {
      if ((ich.flut = (ich.flut || 0) + 1) > 60) this.raus(ws, 'zu viel');
      return;
    }
    let m;
    try {
      m = JSON.parse(roh);
    } catch (e) {
      return;
    }
    if (!Array.isArray(m)) return;
    ich.seit = Date.now();
    const [art, a, b] = m;

    if (art === 'hallo' && !ich.da) return this.hallo(ws, ich, a);
    if (!ich.da) return;

    if (art === 'p') {
      /* x, y, z, Richtung, Tempo, schwimmt, Oberfläche, ausgerüstet, Ort */
      const q = m.slice(1);
      ich.p = [
        zahl(q[0], -200, 300),
        zahl(q[1], -60, 40),
        zahl(q[2], -200, 60),
        zahl(q[3], -7, 7),
        zahl(q[4], 0, 8),
        q[5] ? 1 : 0,
        zahl(q[6], 0, 1),
        q[7] ? 1 : 0,
        ORTE.includes(q[8]) ? q[8] : '',
      ];
      ws.serializeAttachment(ich);
      this.neu.add(ich);
      this.uhr ??= setTimeout(() => this.hinaus(), TAKT);
    } else if (art === 'kleid') {
      if (!this.darf(ws, 'kleid', 0.5, 6)) return;
      ich.c = aussehen(a);
      this.an(ws, ['darf', this.env.CHAT === 'an' && ich.c.sex !== 'k']);
      ws.serializeAttachment(ich);
      this.alle(['kleid', ich.id, ich.c], ws);
    } else if (art === 'satz') {
      if (SAETZE[a] === undefined || !this.darf(ws, 'reden', 0.4, 4)) return;
      if (taucht(ich)) return this.an(ws, ['nein', 'unten']);
      const s = JSON.stringify(['satz', ich.id, a]);
      for (const [w, p] of this.leute) if (p.da && !taucht(p)) this.an(w, s);
    } else if (art === 'geste') {
      if (!GESTEN.includes(a) || !this.darf(ws, 'geste', 0.5, 4)) return;
      this.alle(['geste', ich.id, a], ws);
    } else if (art === 'frage') {
      /* Einladung zum Chatten, nur an jemanden in der Nähe */
      if (taucht(ich) || !this.darf(ws, 'frage', 0.15, 3)) return;
      for (const [w, p] of this.nah(ich)) if (p.id === a && !taucht(p)) this.an(w, ['frage', ich.id]);
    } else if (art === 'tippt') {
      if (this.env.CHAT !== 'an' || ich.c.sex === 'k' || taucht(ich) || !this.darf(ws, 'tippt', 0.6, 3)) return;
      for (const [w, p] of this.nah(ich)) if (p.c.sex !== 'k' && !taucht(p)) this.an(w, ['tippt', ich.id]);
    } else if (art === 'chat') {
      await this.chat(ws, ich, a);
    } else if (art === 'melden') {
      this.melden(ich, a);
    }
  }

  /* Hereinkommen. Der Spielname ist frei, muss aber durch dieselben Filter wie der Chat */
  async hallo(ws, ich, a) {
    if (ich.kommt) return;
    if (!this.darf(ws, 'name', 0.2, 6)) return this.an(ws, ['nein', 'langsam']);
    ich.kommt = true;
    const n = await this.name(a?.name);
    ich.kommt = false;
    if (!this.leute.has(ws)) return;
    if (!n.ok) return this.an(ws, ['name', n.grund]);
    /* gleiche Namen bekommen eine Nummer */
    const da = new Set([...this.leute.values()].filter((p) => p.da).map((p) => p.n.toLowerCase()));
    let name = n.ok;
    for (let i = 2; da.has(name.toLowerCase()); i++) name = `${n.ok} ${i}`;
    ich.n = name;
    ich.c = aussehen(a);
    ich.da = true;
    ws.serializeAttachment(ich);
    const chat = this.env.CHAT === 'an' && ich.c.sex !== 'k';
    this.an(ws, [
      'da',
      ich.id,
      ich.n,
      chat,
      [...this.leute.values()].filter((p) => p.da && p !== ich).map((p) => [p.id, p.n, p.c, p.p]),
    ]);
    this.alle(['neu', ich.id, ich.n, ich.c, null], ws);
  }
  async name(roh) {
    const n = String(roh ?? '')
      .normalize('NFC')
      .replace(/\s+/g, ' ')
      .trim();
    if (!/^[\p{L}\p{N}][\p{L}\p{N} ._'-]{1,15}$/u.test(n)) return { grund: 'form' };
    if (FISCHE.some((f) => new RegExp(`^${f} \\d{1,2}$`).test(n))) return { ok: n };
    /* niemand soll sich als 5bar oder als Figur aus dem Spiel ausgeben */
    if (/5\s*bar|admin|moderator|^(mia|alea|nik|sina|luca)$/i.test(n)) return { grund: 'vergeben' };
    if (festeRegeln(n)) return { grund: 'ton' };
    const ok = await kiErlaubt(this.env, `Mein Spielname ist ${n}.`);
    return ok ? { ok: n } : { grund: ok === null ? 'pause' : 'ton' };
  }

  hinaus() {
    this.uhr = null;
    const l = [...this.neu].filter((p) => p.p).map((p) => [p.id, ...p.p]);
    this.neu.clear();
    if (l.length) this.alle(['p', l]);
    if (Date.now() - (this.gefegt || 0) > 20e3) this.fegen();
  }

  /* Wer in Hörweite ist: gleicher Ort, höchstens HOERWEITE Meter */
  nah(ich) {
    return [...this.leute].filter(
      ([, p]) =>
        p !== ich &&
        p.da &&
        p.p &&
        ich.p &&
        ich.p[8] &&
        p.p[8] === ich.p[8] &&
        Math.hypot(p.p[0] - ich.p[0], p.p[1] - ich.p[1], p.p[2] - ich.p[2]) <= HOERWEITE,
    );
  }
  /* Freier Text: zuerst feste Regeln, dann die KI. Ohne klares Ja der KI kommt nichts durch.
     Kinderfiguren schreiben und lesen keinen freien Text */
  async chat(ws, ich, text) {
    if (this.env.CHAT !== 'an' || ich.c.sex === 'k' || typeof text !== 'string') return;
    text = text
      .replace(/[\p{C}\p{Zl}\p{Zp}]+/gu, ' ')
      .replace(/\s+/g, ' ')
      .trim()
      .slice(0, 120);
    if (!text) return;
    if (!this.darf(ws, 'schreiben', 0.8, 5)) return this.an(ws, ['nein', 'langsam']);
    if (taucht(ich)) return this.an(ws, ['nein', 'unten']);
    const nah = this.nah(ich),
      da = nah.filter(([, p]) => !taucht(p));
    if (nah.length && !da.length) return this.an(ws, ['nein', 'oben']);
    if (!da.some(([, p]) => p.c.sex !== 'k')) return this.an(ws, ['nein', da.length ? 'kind' : 'leer']);
    const grund = festeRegeln(text, ich.letzte);
    ich.letzte = [...(ich.letzte || []), text].slice(-3);
    if (grund) return this.strafe(ws, ich, grund);
    const ok = harmlos(text) || (await kiErlaubt(this.env, text));
    if (!this.leute.has(ws)) return;
    if (ok === null) return this.an(ws, ['nein', 'pause']);
    if (!ok) return this.strafe(ws, ich, 'ton');
    const s = JSON.stringify(['chat', ich.id, text]);
    this.an(ws, s);
    for (const [w, p] of this.nah(ich)) if (p.c.sex !== 'k' && !taucht(p)) this.an(w, s);
  }
  strafe(ws, ich, grund) {
    ich.strafe++;
    ws.serializeAttachment(ich);
    if (ich.strafe >= 3) return this.sperren(ws, ich);
    this.an(ws, ['nein', grund, 3 - ich.strafe]);
  }
  melden(ich, id) {
    for (const [ws, p] of this.leute) {
      if (p.id !== id || p === ich || !p.da || p.melder.includes(ich.wer)) continue;
      p.melder.push(ich.wer);
      ws.serializeAttachment(p);
      /* drei verschiedene Leute genügen */
      if (p.melder.length >= 3) this.sperren(ws, p);
    }
  }
  sperren(ws, p) {
    this.gesperrt.set(p.wer, Date.now() + SPERRE);
    this.an(ws, ['raus', 'gesperrt']);
    this.raus(ws, 'gesperrt');
  }
  raus(ws, grund) {
    try {
      ws.close(4000, grund);
    } catch (e) {}
    this.weg(ws);
  }
  weg(ws) {
    const p = this.leute.get(ws);
    if (!p) return;
    this.leute.delete(ws);
    this.takt.delete(ws);
    this.neu.delete(p);
    if (p.da) this.alle(['weg', p.id]);
  }
  webSocketClose(ws) {
    this.weg(ws);
  }
  webSocketError(ws) {
    this.weg(ws);
  }
}
