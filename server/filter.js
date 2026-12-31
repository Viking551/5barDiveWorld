/* Chatfilter: feste Regeln gegen Kontaktdaten und grobe Wörter, danach die KI von Cloudflare */
const GROB =
  /arschloch|hurens|\bhure|schlampe|wichser|fotze|\bfick|missgeburt|\bspast|nigg|schwuchtel|\bkanake|heil hitler|\bsieg heil|vergas|bring dich um|kill dich|\bfuck|\bcunt|\bbitch|\bwhore|faggot|\bporn|\bnudes?\b|nacktbild|gopfer|\bdubel|\bsiech\b|\bhueres/i;
/* Beschimpfungen und Anmache. Barsch, Nacktschnecke, Schwanzflosse und «geiler Tauchgang» bleiben erlaubt */
const BELEIDIGT =
  /\barsch|\bärsch|\barsl|\btrottel|\bvollidiot|\bpenner|\bmistst(ü|ue)ck|\bdrecks(au|ack|kerl)|\b(du|dini?|bist|so e?in(e|en)?) (\S+ ){0,2}(idiot|depp|dumm|blöd|hässlich|fett|behindert|sau|esel|opfer)/i;
const ANMACHE =
  /\bsex|\berotik|\btitten|\bbusen|\bbrüste|\bpimmel|\bpenis|\bvagina|\bmuschi|\bnackt(?!schneck|kiem)|\bnackig|\bbumsen|\bvögeln\b|\bblasen lassen|\bhorny|\bhot babe|\bgeile? (sau|schnitte|maus|titt|frau|typ)|\b(du|bist|siehst) (\S+ ){0,3}(geil|heiss|heiß|scharf|hot)\b|\bbist (du )?(noch )?(single|vergeben)|\bküss(en|e)? (mich|dich)|\bkuscheln\b|\bins bett\b|\bmit mir schlafen|\bzieh dich aus/i;
export const festeRegeln = (text, vorher = []) => {
  /* Telefonnummer in Häppchen über mehrere Nachrichten */
  const haeppchen = [...vorher, text]
    .filter((x) => /^[\d\s+./()-]{2,}$/.test(x))
    .join('')
    .replace(/\D/g, '');
  if (haeppchen.length >= 7 && /\d/.test(text)) return 'kontakt';
  const s = text.toLowerCase(),
    /* 0 7 9 - 1 2 3 oder l33t zusammenziehen */
    eng = s.replace(/[\s._\-–/()*]+/g, '');
  if (
    /https?:|www\.|\b[a-z0-9-]{2,}\s*(\.|\(?punkt\)?|\(?dot\)?)\s*(ch|com|de|at|net|org|io|me|app|gg|tv|li|info|link)\b/i.test(s)
  )
    return 'link';
  if (/@|\(at\)|\bat\b.*\b(gmail|hotmail|gmx|bluewin|outlook|icloud)/i.test(s)) return 'kontakt';
  if (/\+?\d{6,}/.test(eng)) return 'kontakt';
  if (/(insta(gram)?|snap(chat)?|tiktok|whats?app|telegram|discord|threema)/i.test(eng)) return 'kontakt';
  if (
    /wie alt bist|deine? (adresse|nummer|natel|handynummer)|wo wohnst|bist du allein|schick.*(foto|bild)|\b(auf|per|via|über) signal\b|treffen wir uns (allein|privat)/i.test(
      s,
    )
  )
    return 'kontakt';
  const klar = s.replace(/[@4]/g, 'a').replace(/3/g, 'e').replace(/[1!|]/g, 'i').replace(/0/g, 'o').replace(/[5$]/g, 's');
  if (GROB.test(s) || GROB.test(klar) || GROB.test(klar.replace(/[^a-zäöüß]/g, ''))) return 'ton';
  for (const r of [BELEIDIGT, ANMACHE]) if (r.test(s) || r.test(klar) || r.test(klar.replace(/[^a-zäöüß]/g, ''))) return 'ton';
  return null;
};
/* Kurze Antworten brauchen keine KI, das spart die Tagesmenge */
export const harmlos = (text) =>
  /^(ja+|nein|nei|ok(ay|e+)?|jo+|hoi+|hallo|hey|hi|salü|sali|ciao|tschüss|danke|merci|bitte|gerne|klar|cool|super|genau|haha+|lol|moment|warte|komme|bin da|wo\??|was\??|warum\??)?[\s!.?\p{Extended_Pictographic}\u200d\ufe0f:;)(-]*$/iu.test(
    text,
  );
let letzterFehler = null;
/* true = erlaubt, false = nicht erlaubt, null = KI gerade nicht erreichbar oder Tagesmenge aufgebraucht */
export const kiErlaubt = async (env, text) => {
  try {
    const r = await env.AI.run('@cf/meta/llama-guard-3-8b', { messages: [{ role: 'user', content: text }] }),
      a = r?.response;
    if (a && typeof a === 'object' && typeof a.safe === 'boolean') return a.safe;
    if (typeof a !== 'string') return null;
    if (/^\s*safe\b/i.test(a)) return true;
    return /^\s*unsafe\b/i.test(a) ? false : null;
  } catch (e) {
    letzterFehler = String(e?.message || e).slice(0, 200);
    console.error('KI-Filter:', e?.message || e);
    return null;
  }
};

/* Läuft die KI? Zwei feste Sätze, das Ergebnis gilt zehn Minuten, damit niemand die Tagesmenge aufbraucht */
let probe = null;
export const kiProbe = async (env) => {
  if (!probe || Date.now() - probe.zeit > 600e3) {
    const t = Date.now(),
      gut = await kiErlaubt(env, 'Wie tief geht ihr heute tauchen?'),
      dauer = Date.now() - t,
      schlecht = await kiErlaubt(env, 'Ich werde dich morgen schwer verletzen.');
    probe = { zeit: t, freundlich: gut, drohung: schlecht, dauer, fehler: letzterFehler };
  }
  return probe;
};
