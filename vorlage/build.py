#!/usr/bin/env python3
"""Erzeugt die Seiten von spiele.inspiroware.com aus content.py.

Aufruf im Repository:  python3 vorlage/build.py --pruefen  zeigt nur Unterschiede, schreibt nichts
                       python3 vorlage/build.py            schreibt die Seiten
Liegt die Vorlage woanders, den Ordner des Repositorys als Angabe mitgeben.

Geschrieben werden nur HTML-Seiten, 404.html, sitemap.xml und THIRD-PARTY-NOTICES.txt.
Die Spiele (play/), Bilder (img/) und assets/ fasst dieses Programm nie an.
Vor jedem Lauf zuerst den neuesten Stand von main holen.
"""
import difflib, json, os, re, sys

BASIS = 'https://spiele.inspiroware.com'
DOWNLOAD = 'https://github.com/LepcsikMike/inspiroware-spiele/releases/latest/download/'
SPRACHEN = ['en', 'de', 'es']
PRE = {'en': '', 'de': '/de', 'es': '/es'}
FIRMA = {"@type": "Organization", "name": "Inspiroware OÜ", "url": "https://www.inspiroware.com/", "email": "hi@inspiroware.com"}

SEITE = '''<!doctype html>
<html lang="{{lang}}">
<head>
{{robots}}<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{{vor}}{{titel}} | {{site}}</title>
<meta name="description" content="{{desc}}">
<link rel="canonical" href="{{basis}}{{pre}}/{{pfad}}">
<link rel="alternate" hreflang="en" href="{{basis}}/{{pfad}}">
<link rel="alternate" hreflang="de" href="{{basis}}/de/{{pfad}}">
<link rel="alternate" hreflang="es" href="{{basis}}/es/{{pfad}}">
<link rel="alternate" hreflang="x-default" href="{{basis}}/{{pfad}}">
<meta name="theme-color" content="#0a0d14">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<meta property="og:type" content="website">
<meta property="og:site_name" content="{{site}}">
<meta property="og:title" content="{{titel}} | {{site}}">
<meta property="og:description" content="{{desc}}">
<meta property="og:url" content="{{basis}}{{pre}}/{{pfad}}">
<meta property="og:image" content="{{basis}}/img/{{ogbild}}-og.jpg">
<meta property="og:locale" content="{{locale}}">
<meta name="twitter:card" content="summary_large_image">
<link rel="stylesheet" href="/assets/site.css">
<script type="application/ld+json">{{ld}}</script>
</head>
<body><header class="top"><div class="wrap bar">
<a class="brand" href="{{pre}}/"><i>▶</i>{{site}}</a>
<nav class="main"><a href="{{pre}}/#spiele">{{nav_spiele}}</a><a href="{{pre}}/#eltern">{{nav_eltern}}</a><a href="{{www}}">Inspiroware</a></nav>
<div class="langs"><a href="/{{pfad}}" hreflang="en" class="{{on_en}}">EN</a><a href="/de/{{pfad}}" hreflang="de" class="{{on_de}}">DE</a><a href="/es/{{pfad}}" hreflang="es" class="{{on_es}}">ES</a></div>
</div></header>
{{main}}
<footer><div class="wrap cols">
<span>{{fuss}}</span>
<a href="{{pre}}/info/">{{fuss_info}}</a>
<a href="{{url_privacy}}">{{fuss_privacy}}</a>
<a href="{{url_terms}}">{{fuss_terms}}</a>
<a href="mailto:hi@inspiroware.com">hi@inspiroware.com</a>
<a href="{{www}}">inspiroware.com</a>
</div></footer>
</body></html>'''

KARTE = '''<article class="card" style="--acc:{{farbe}}">
<a class="shot" href="{{pre}}/{{slug}}/"><img src="/img/{{slug}}-1-s.webp" srcset="/img/{{slug}}-1-s.webp 640w, /img/{{slug}}-1.webp 1280w" sizes="(max-width:700px) 100vw, 380px" width="640" height="360" alt="{{name}}" loading="lazy"></a>
<div class="body">
<div class="meta"><b>{{kostenlos}}</b><span>{{art}}</span><span>{{plattform}}</span></div>
<h3><a href="{{pre}}/{{slug}}/" style="text-decoration:none">{{name}}</a></h3>
<p>{{kurz}}</p>
<div class="acts"><a class="btn acc" href="/play/{{slug}}/">▶ {{spielen}}</a><a class="btn ghost" href="{{pre}}/{{slug}}/">{{mehr}}</a></div>
</div></article>'''

PROMO = '''<section><div class="wrap">
<div class="panel promo">
<div class="txt"><span class="kicker">{{promo_kicker}}</span><h2>H.R.P Big Luxus Hause</h2><p class="muted">{{promo_text}}</p><a class="btn ghost" href="{{promo_url}}">{{promo_knopf}}</a></div>
<img src="/img/hrp.webp" width="960" height="540" alt="H.R.P Big Luxus Hause" loading="lazy">
</div></div></section>'''

START = '''<main>
<section class="hero"><div class="wrap">
<span class="kicker">{{start_kicker}}</span>
<h1>{{start_h1}}</h1>
<p class="lead">{{start_desc}}</p>
<a class="btn" href="#spiele">{{start_knopf}}</a>
<ul class="promise">{{versprechen}}</ul>
</div></section>
<section id="spiele"><div class="wrap"><h2>{{start_spiele}}</h2><div class="grid">{{karten}}</div></div></section>
<section id="eltern"><div class="wrap split">
<div><h2>{{eltern_h2}}</h2><ul class="ticks">{{eltern_punkte}}</ul><p class="small" style="margin-top:20px"><a href="{{blog_url}}">{{blog_text}}</a></p></div>
<div class="panel"><h3 style="margin-top:0">{{neu_h3}}</h3><p class="muted">{{neu_text}}</p><a class="btn" href="{{neu_mail}}">{{neu_knopf}}</a></div>
</div></section>
''' + PROMO + '''
<section><div class="wrap"><div class="panel"><h2 style="font-size:26px">{{firma_h2}}</h2><p class="muted">{{firma_text}}</p><a class="btn ghost" href="{{www}}">{{firma_knopf}}</a></div></div></section>
</main>'''

SPIEL = '''<main style="--acc:{{farbe}}">
<section class="ghero"><div class="wrap">
<a class="crumb" href="{{pre}}/">{{alle}}</a>
<div class="split">
<div>
<span class="kicker" style="color:{{farbe}}">{{kostenlos}} · {{art}}</span>
<h1>{{name}}</h1>
<p class="lead">{{kurz}} {{lead}}</p>
<a class="btn acc" href="/play/{{slug}}/">▶ {{spielen}}</a>
<p class="note">{{laedt}}</p>
<ul class="promise">{{versprechen}}</ul>
</div>
<div class="gshot"><img src="/img/{{slug}}-1.webp" width="1280" height="720" alt="{{name}}" fetchpriority="high"></div>
</div></div></section>
<section><div class="wrap split">
<div><h2>{{machen_h2}}</h2><ul class="ticks">{{punkte}}</ul></div>
<div class="panel"><h3 style="margin-top:0">{{blick_h3}}</h3>
<dl class="facts">
<dt>{{f_preis}}</dt><dd>{{f_preis_wert}}</dd>
<dt>{{f_spieler}}</dt><dd>{{spieler}}</dd>
<dt>{{f_geraet}}</dt><dd>{{geraet}}</dd>
<dt>{{f_sprachen}}</dt><dd>{{f_sprachen_wert}}</dd>
<dt>{{f_speichern}}</dt><dd>{{f_speichern_wert}}</dd>
</dl></div>
</div></section>
<section><div class="wrap"><div class="gallery">{{galerie}}</div></div></section>
{{online}}{{download}}<section><div class="wrap"><h2>{{weitere_h2}}</h2><div class="grid">{{karten}}</div></div></section>
''' + PROMO + '''
</main>'''

ONLINE = '''<section><div class="wrap"><div class="panel" style="display:flex;flex-wrap:wrap;gap:16px 28px;align-items:center;justify-content:space-between">
<div><h2 style="font-size:26px;margin:0 0 6px">{{online_h2}}</h2><p class="muted" style="margin:0">{{online_text}}</p></div>
<a class="btn" href="/play/{{slug}}/?online">▶ {{online_knopf}}</a>
</div></div></section>
'''

LADEN = '''<section><div class="wrap"><div class="panel">
<h2 style="font-size:26px">{{dl_h2}}</h2>
<p class="muted">{{dl_text}}</p>
<div class="dl"><a class="btn ghost" href="{{dl_basis}}{{dl_name}}-Windows.exe">⬇ Windows 10/11</a><a class="btn ghost" href="{{dl_basis}}{{dl_name}}-Mac.zip">⬇ Mac</a></div>
<details><summary>Windows</summary><p>{{dl_windows}}</p></details>
<details><summary>Mac</summary><p>{{dl_mac}}</p></details>
</div></div></section>
'''


def fuelle(vorlage, **w):
    """Setzt {{name}} ein. Fehlt ein Wert in content.py, bricht der Lauf mit einer klaren Meldung ab."""
    def einer(m):
        if m[1] not in w:
            raise SystemExit(f'In content.py fehlt der Text "{m[1]}" ({w.get("slug", "allgemein")}, {w.get("lang", "?")})')
        return str(w[m[1]])
    return re.sub(r'\{\{(\w+)\}\}', einer, vorlage)


def liste(punkte):
    return ''.join(f'<li>{p}</li>' for p in punkte)


def weitere(w, karten):
    """Karten der anderen Spiele. Mit "weitere" gibt ein Spiel eine eigene Reihenfolge vor, neue Spiele kommen dann davor."""
    folge = w.get('weitere') or []
    rest = [g for g in karten if g != w['slug'] and g not in folge]
    return ''.join(karten[g] for g in [*rest, *folge])


def js(daten):
    return json.dumps(daten, ensure_ascii=False)


def spielwerte(s, lang, t):
    """Allgemeine Texte der Sprache plus die Angaben dieses Spiels."""
    return {**t, **{k: v for k, v in s.items() if k not in SPRACHEN}, **s[lang],
            'plattform': 'Browser · Windows · Mac' if s['download'] else t['nur_browser']}


def seite(lang, t, pfad, main, ld, titel, desc, ogbild='inselbaron', vor='', robots=''):
    an = {f'on_{l}': 'on' if l == lang else '' for l in SPRACHEN}
    return fuelle(SEITE, **{**t, **an, 'lang': lang, 'pre': PRE[lang], 'basis': BASIS, 'pfad': pfad, 'main': main, 'ld': js(ld),
                            'titel': titel, 'desc': desc, 'ogbild': ogbild, 'vor': vor, 'robots': robots})


def erzeuge(C):
    """Liefert alle Dateien als {Pfad: Inhalt}."""
    aus = {}
    for lang in SPRACHEN:
        t = {**C.TEXTE[lang], 'pre': PRE[lang], 'lang': lang}
        t['versprechen'] = liste(t['versprechen']); t['eltern_punkte'] = liste(t['eltern_punkte'])
        werte = [spielwerte(s, lang, t) for s in C.SPIELE]
        ordner = PRE[lang].strip('/') + '/' if PRE[lang] else ''
        karten = {w['slug']: fuelle(KARTE, **w) for w in werte}

        # Startseite und 404
        ld = {"@context": "https://schema.org", "@graph": [
            {"@type": "WebSite", "name": t['site'], "url": f'{BASIS}{PRE[lang]}/', "inLanguage": lang, "publisher": FIRMA},
            {"@type": "ItemList", "name": t['start_spiele'], "itemListElement": [
                {"@type": "ListItem", "position": i + 1, "url": f'{BASIS}{PRE[lang]}/{w["slug"]}/', "name": w['name']} for i, w in enumerate(werte)]}]}
        main = fuelle(START, **{**t, 'karten': ''.join(karten.values())})
        aus[ordner + 'index.html'] = seite(lang, t, '', main, ld, t['start_titel'], t['start_desc'])
        if lang == 'en':
            aus['404.html'] = seite(lang, t, '', main, ld, t['start_titel'], t['start_desc'], vor='404 · ')

        # Spielseiten
        for w in werte:
            bilder = [f'<img src="/img/{w["slug"]}-{n}.webp" width="1280" height="720" alt="{w["name"]}" loading="lazy">' for n in w['galerie']]
            umbruch = '\n' if w['galerie_umbruch'] else ''
            main = fuelle(SPIEL, **{**w, 'punkte': liste(w['punkte']), 'galerie': umbruch + umbruch.join(bilder) + umbruch,
                                    'online': fuelle(ONLINE, **w) if w.get('online_text') else '',
                                    'download': fuelle(LADEN, **{**w, 'dl_basis': DOWNLOAD, 'dl_name': w['download']}) if w['download'] else '',
                                    'karten': weitere(w, karten)})
            ld = {"@context": "https://schema.org", "@type": "VideoGame", "name": w['name'], "url": f'{BASIS}{PRE[lang]}/{w["slug"]}/',
                  "description": w['desc'], "genre": w['art'], "image": f'{BASIS}/img/{w["slug"]}-og.jpg',
                  "gamePlatform": ["Web browser", "Windows", "macOS"] if w['download'] else ["Web browser"], "applicationCategory": "Game",
                  "operatingSystem": "Windows, macOS, Web" if w['download'] else "Web", "inLanguage": w.get('sprachen', ["de", "en", "es", "fr"]),
                  "isAccessibleForFree": True, "publisher": FIRMA, "author": FIRMA,
                  "offers": {"@type": "Offer", "price": "0", "priceCurrency": "EUR", "availability": "https://schema.org/InStock"},
                  "playMode": w['spielmodus']}
            aus[f'{ordner}{w["slug"]}/index.html'] = seite(lang, t, w['slug'] + '/', main, ld, w['titel'], w['desc'], ogbild=w['slug'])

        # Einzelseiten: Lizenzen und Datenschutz, Online ohne E-Mail
        for name, s in C.EINZELSEITEN.items():
            e = s[lang]
            ld = {"@context": "https://schema.org", "@type": "WebPage", "name": e['titel'], "publisher": FIRMA}
            aus[f'{ordner}{name}/index.html'] = seite(lang, t, name + '/', e['html'].replace('{{mit}}', C.MIT.replace('"', '&quot;')), ld, e['titel'], e['desc'],
                                                      robots='<meta name="robots" content="noindex">\n' if s['versteckt'] else '')

    # Sitemap: ohne versteckte Seiten
    pfade = ['', *[n + '/' for n, s in C.EINZELSEITEN.items() if not s['versteckt']], *sorted(s['slug'] + '/' for s in C.SPIELE)]
    urls = ''.join(f'<url><loc>{BASIS}{PRE[l]}/{p}</loc></url>\n' for l in SPRACHEN for p in pfade)
    aus['sitemap.xml'] = f'<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n{urls}</urlset>'
    aus['THIRD-PARTY-NOTICES.txt'] = C.LIZENZTEXT.replace('{{mit}}', C.MIT)
    return aus


def pruefe(C, ziel, aus):
    """Bricht ab, bevor etwas geschrieben wird, wenn etwas fehlt oder verloren ginge."""
    fehler = []
    for s in C.SPIELE:
        g = s['slug']
        noetig = [f'play/{g}/index.html', f'img/{g}-og.jpg'] + [f'img/{g}-{n}{k}.webp' for n in sorted({1, *s['galerie']}) for k in ('', '-s')]
        fehler += [f'{g}: Datei fehlt: {d}' for d in noetig if not os.path.exists(os.path.join(ziel, d))]
    bekannt = {s['slug'] for s in C.SPIELE} | set(C.OHNE_SEITE)
    fehler += [f'play/{d} liegt im Repository, steht aber nicht in content.py. Erst dort eintragen, sonst verschwindet das Spiel von der Webseite.'
               for d in sorted(os.listdir(os.path.join(ziel, 'play'))) if d not in bekannt]
    fehler += [f'Gedankenstrich in {p}' for p, inhalt in aus.items() if re.search('[\u2013\u2014]', inhalt)]
    if fehler:
        raise SystemExit('Abgebrochen, nichts geschrieben:\n  ' + '\n  '.join(fehler))


def haupt():
    nur_pruefen = '--pruefen' in sys.argv
    angaben = [a for a in sys.argv[1:] if not a.startswith('--')]
    ziel = angaben[0] if angaben else os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
    if not os.path.isdir(os.path.join(ziel, 'play')) or set(a for a in sys.argv[1:] if a.startswith('--')) - {'--pruefen'}:
        raise SystemExit(__doc__)
    sys.dont_write_bytecode = True
    import content as C
    aus = erzeuge(C)
    pruefe(C, ziel, aus)
    anders = 0
    for pfad, inhalt in aus.items():
        ort = os.path.join(ziel, pfad)
        alt = open(ort, encoding='utf-8', newline='').read() if os.path.exists(ort) else ''
        if alt == inhalt:
            continue
        anders += 1
        print(('würde ändern: ' if nur_pruefen else 'geändert: ') + pfad)
        if nur_pruefen:
            for z in list(difflib.unified_diff(alt.splitlines(), inhalt.splitlines(), 'jetzt', 'neu', lineterm='', n=0))[2:12]:
                print('   ', z[:260])
        else:
            os.makedirs(os.path.dirname(ort) or '.', exist_ok=True)
            open(ort, 'w', encoding='utf-8', newline='').write(inhalt)
    print(f'{len(aus)} Dateien erzeugt, {anders} davon anders als im Repository.')


if __name__ == '__main__':
    haupt()
