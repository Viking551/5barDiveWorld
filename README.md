# 5bar Dive World (Version 2.6.1)

Die 3D-Welt am Tauchplatz Baumgärtli, jetzt für mehrere Leute gleichzeitig. Jeder kann kommen und gehen.
Grundlage ist Version 1.1.2 (Repository TauchplatzBaumgaertli).

## Ordner

| Ordner | Inhalt |
|---|---|
| `spiel/` | das ganze Spiel, so wie es im Browser läuft |
| `spiel/js/treffpunkt/` | alles für mehrere Leute, ein Thema pro Datei |
| `server/` | der offene Raum auf Cloudflare: `raum.js` (Raum), `filter.js` (Chatfilter) |
| `test/` | Testserver und Prüfung |

## Wo ändere ich was?

| Was | Datei in `spiel/js/` |
|---|---|
| Autos: Modelle, Karosserie, Räder, Lack | `welt/autos/` |
| Zapfsäule 5bar Dekobier | `welt/dekobier.js` |
| Bergpanorama | `welt/berge.js`, Bild `bilder/panorama.webp` |
| Spielplatz | `welt/spielplatz.js`, Rutschen in `spiel/rutschbahn.js` |
| Haltestelle 5bar Zugersee Shuttle | `welt/haltestelle.js` (`BAUSTELLE` auf false, wenn fertig), Fahrplan gross `spiel/fahrplan-gross.js` |
| Autos: welches wo steht | `welt/autos.js` |
| Restaurant, Seeterrasse, Steg | `welt/restaurant.js`, Tür und Schild `welt/restaurant-tuer.js`, `welt/seeterrasse.js`, `welt/steg.js` |
| Bäume, Büsche, Gras | `welt/baeume.js`, `welt/platzbaum.js`, `welt/buesche.js`, `welt/gras.js` |
| Strasse, Parkplatz | `welt/strasse-immensee.js`, `welt/strasse-parkplatz.js` |
| Berge, Wasser, Ufer | `welt/berge.js`, `welt/wasser.js`, `welt/ufer.js` |
| Hechte, Egli, Trüschen, Krebs | `tauchplatz/hechte.js`, `egli-schwarm.js`, `trueschen-40m.js`, `kamberkrebs.js` |
| Handzeichen unter Wasser | `treffpunkt/handzeichen.js`, Handformen in `figur/handformen.js` |
| Kamberkrebs | `tauchplatz/kamberkrebs.js` |
| Lage des Wracks | `WRACKPLATZ` in `welt/gelaende-form.js` |
| Baum 25 m, Steilwand, Wrack | `tauchplatz/baum-25m.js`, `steilwand.js`, `wrack-53m.js` |
| Absturzschutz, sparsame Grafik, Fehlermeldung | `kern/schonen.js` |
| Shop innen, Mia | `laden/` |
| Kasse mit Checkout auf 5bar.ch | `spiel/checkout.js`, `css/kasse.css`; Artikelnummern, Grössen, Preise in `daten/shop-varianten.js` (neu erzeugen mit `werkzeug/shop-varianten.py`) |
| Andrea am Parkplatz | Sprüche `daten/andrea-sprueche.js`, Verhalten `spiel/andrea.js` |
| Dusche und Garderobe im Felsen | Raum `garderobe/` (je Thema eine Datei), Eingang `welt/felsentuer.js`, Ablauf `spiel/garderobe-betreten.js`, Parfüms `daten/waswaenzi.js` |
| Beleuchtete Plakatwand | `welt/plakatwand.js` (Plakate in der Liste oben), gross ansehen `spiel/plakat-gross.js` |
| Logbuch-Terminal | `welt/logbuch-terminal.js`, Tauchgänge in `daten/logbuch.js`, gross ansehen `spiel/logbuch-gross.js` |
| Foto-Knopf | `foto/foto.js` (Kamera, Aufnahme, Teilen), `foto/rahmen.js` (Logo und Text) |
| Diagnose | `kern/diagnose.js` (Bericht nach einem Abbruch, Live-Anzeige mit `?debug=1`), Speicher sparen `kern/schonen.js`, `spiel/raum-laden.js` |
| Statistik | `spiel/statistik.js` (Google Analytics nur nach «Annehmen», für alle Figuren gleich; Ereignisse `dw_…`) |
| Galerie im Bau | `welt/galerie.js` (Gebäude), `welt/galerie-bilder.js` (Bilder, Plakat, Bautafel), `welt/baugeruest.js` (Gerüst, Zaun, Kegel) |
| Vorhang und Tür TecDiving | `laden/vorhang.js` |
| Füllstation, Partnerlogos | `fuellstation/` |
| Figuren, Frisuren | `figur/` |
| Kleider, Tauchausrüstung | `kleider/` |
| Artikel im Katalog | `katalog/` |
| Fertige Sätze, Spielnamen | `treffpunkt/saetze.js` |
| Winken, Jubeln | `treffpunkt/gesten.js` |
| Chatfenster und Kärtchen | `treffpunkt/chat.js` |

Neue Dateien in `spiel/index.html` eintragen. Danach `node spiel/werkzeug/pruefen.js`.

## Ausprobieren

    npm install
    npm start      # Testserver mit gespielter KI auf http://localhost:8787
    npm test       # in einem zweiten Fenster

## Auf Cloudflare stellen

1. Cloudflare: Workers & Pages, «Create», «Import a repository», dieses Repository wählen.
2. Deploy-Befehl `npx wrangler deploy`, sonst nichts ändern.
3. Die Adresse endet auf `workers.dev`. Jede Änderung hier geht danach automatisch online.

### Eigene Adresse diveworld.5bar.ch

Ordner `adresse/`: ein Cloudflare-Pages-Projekt, damit ein CNAME bei Hostpoint genügt. Es liefert das Spiel aus und gibt nur `/raum` an den Worker weiter.

| Feld bei Cloudflare | Wert |
| --- | --- |
| Projektname | `diveworld` |
| Build command | `mkdir -p public && cp -r ../spiel/. public/` |
| Build output directory | `public` |
| Root directory | `adresse` |

Freier Chat: in `wrangler.jsonc` bei `CHAT` `"an"` oder `"aus"`. Kinderfiguren sehen immer nur fertige Sätze. Ob Raum und KI-Filter laufen, zeigt `werkzeug/raum-probe.html` auf der Webseite.

## Quellen


- three.js r149 (MIT), geladen von cdn.jsdelivr.net
- Körper, Haut und Haare: MakeHuman (CC0)
- Schriften Barlow und Barlow Condensed: Google Fonts (OFL)
- Logos, Motive und Produktbilder: © 5bar.ch, nicht zur Weiterverwendung freigegeben
- Zugersee-Karte: eigene Bearbeitung, Geodaten © swisstopo
- Seegrund: aus swissBATHY3D abgeleitet, © swisstopo
- Musik in der Garderobe: «Yoga» von velariomusic, von Jet geliefert (Lizenz bei ihm)
- Musik und Geräusche: Pixabay (Content License), für diese Welt geschnitten und gemischt. Bitte nicht einzeln weitergeben, die Originale gibt es auf pixabay.com
  - Schritte: «Walking on concrete»
  - Tauchen: «Diving effect» von peterpiotr
  - Laden: «Background music» von gr0za
  - Draussen: «Nature» von monume
- Fotos von Markus, Claudia und Mike: mit Einverständnis, nicht zur Weiterverwendung
