#!/usr/bin/env python3
"""R.G.FORGE | discord channel 1554904443055509504
MTARISE website V2 builder (plain Python 3, no packages).

    python3 _build/build.py          -> writes the site's .html pages, sitemap.xml and robots.txt into the repo root

Content lives in _build/site.json (facts, services, FAQ, projects, reviews) and _build/pages/*.html (page bodies).
Pages start with a JSON comment:  <!--meta {"file": "about.html", "title": "...", "description": "...", "nav": "about"} -->
Tokens in page bodies: {{phone}} {{phone_uri}} {{email}} {{hours_short}} {{area}} {{service_cards}} {{faq:id,id}}
{{faq_all}} {{steps}} {{cta}} {{projects}} {{reviews}} {{hours_rows}} {{address_html}} {{maps_url}} {{linkedin}}
"""
import html
import json
import os
import re
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
S = json.load(open(os.path.join(HERE, 'site.json'), encoding='utf-8'))
C = S['company']
BASE = S['base_url']
V = S['version']
DESIGN = S.get('design', '2.0')
HTML_CLASS = {'2.1': ' class="d21"', '3.0': ' class="d21 d30"'}.get(DESIGN, '')
INTRO = bool(S.get('intro'))  # 2.0.9: opening animation once per visit (owner 2026-12-06); false = off
INTRO_HEAD = """<script>try{if(!sessionStorage.getItem('mt-intro')&&!matchMedia('(prefers-reduced-motion: reduce)').matches){document.documentElement.classList.add('intro-on');sessionStorage.setItem('mt-intro','1')}}catch(e){}</script>"""
INTRO_BODY = """<div id="intro" aria-hidden="true"><div class="in-box">
<svg class="in-site" viewBox="0 0 400 250" width="400" height="250">
<path class="c-ground" pathLength="1" d="M8 230H392"/>
<rect class="c-found" x="88" y="222" width="184" height="8"/>
<g class="c-scaf"><path pathLength="1" d="M84 230V128M94 230V128M84 196H100M84 164H100M84 132H100"/></g>
<rect class="c-walls" x="100" y="140" width="160" height="82"/>
<path class="c-brick" pathLength="1" d="M100 212H260M100 202H260M100 192H260M100 182H260M100 172H260M100 162H260M100 152H260"/>
<path class="c-mast" pathLength="1" d="M326 230V44M338 230V44M326 230L338 218M338 218L326 206M326 206L338 194M338 194L326 182M326 182L338 170M338 170L326 158M326 158L338 146M338 146L326 134M326 134L338 122M338 122L326 110M326 110L338 98M338 98L326 86M326 86L338 74M338 74L326 62M326 62L338 50"/>
<path class="c-jib" pathLength="1" d="M170 44H376M170 52H332M170 44V52M180 52L190 44M190 44L200 52M200 52L210 44M210 44L220 52M220 52L230 44M230 44L240 52M240 52L250 44M250 44L260 52M260 52L270 44M270 44L280 52M280 52L290 44M290 44L300 52M300 52L310 44M310 44L320 52M320 52L330 44M332 44V26M332 26L176 44M332 26L376 44"/>
<rect class="c-cw" x="360" y="52" width="16" height="12"/><rect class="c-cab" x="318" y="52" width="22" height="12"/>
<rect class="c-trol" x="175" y="52" width="10" height="4"/>
<line class="c-cable" x1="180" y1="56" x2="180" y2="88"/>
<g class="c-roof"><polygon points="222,112 222,96 236,96 236,120"/><polygon points="88,141 180,88 272,141"/><path class="c-ridge" d="M96 136L180 88L264 136"/></g>
<rect class="c-win w1" x="120" y="160" width="28" height="24"/><rect class="c-win w2" x="212" y="160" width="28" height="24"/>
<rect class="c-door" x="168" y="182" width="24" height="40"/>
<path class="c-dim" pathLength="1" d="M60 230V140M54 230H66M54 140H66"/>
</svg>
<p class="in-co">MTARISE Construction</p>
<p class="in-t"><span><span>Build</span> <span>your</span> <span>tomorrow,</span></span><span><span class="o">today.</span></span></p>
</div><div class="in-tape"></div><p class="in-skip">Click to skip</p></div>
<script>(function(){var h=document.documentElement,d=document.getElementById('intro');if(!h.classList.contains('intro-on')){d.remove();return}
function go(){if(h.classList.contains('intro-out'))return;h.classList.add('intro-out');setTimeout(function(){h.classList.remove('intro-on','intro-out');d.remove()},700)}
setTimeout(go,4300);['click','keydown','wheel','touchstart'].forEach(function(e){addEventListener(e,go,{once:true,passive:true})})})();</script>"""
D30 = DESIGN == '3.0'  # 3.0 = "big-photo magazine" look (owner pick 2026-12-06); builds on 2.1
# 3.0: photo behind the top banner of these pages (service pages use their own photo)
HERO_30 = {'services.html': 'rear-extension', 'about.html': 'dublin-terrace-street', 'architects-and-trade.html': 'drawings-on-desk',
           'faq.html': 'plastering', 'quote.html': 'shaker-kitchen', 'contact.html': 'hand-tools'}
E = html.escape
# 2.1 look: a small-caps label right above a heading is dropped (the heading speaks for itself)
KICKER = re.compile(r'<p class="eyebrow[^"]*">[^<]*(?:<[^/][^<]*)*?</p>\s*(<h[1-3][ >])')

NAV = [('services', 'services.html', 'Services'), ('work', 'projects.html', 'Our work'), ('about', 'about.html', 'About'),
       ('trade', 'architects-and-trade.html', 'Architects &amp; trade'), ('faq', 'faq.html', 'FAQ'),
       ('contact', 'contact.html', 'Contact')]
SVC = {s['slug']: s for s in S['services']}
PHOTOS = {x['id']: x for x in S.get('images', {}).get('photos', [])}


def photo(pid, cls='', lazy=True, sizes='(max-width: 860px) 100vw, 50vw', w=1600, h=1067):
    p = PHOTOS[pid]
    return ('<img%s src="assets/photos/%s-800.webp" srcset="assets/photos/%s-800.webp 800w, assets/photos/%s-1600.webp 1600w" '
            'sizes="%s" alt="%s" width="%d" height="%d"%s>') % ((' class="%s"' % cls) if cls else '', pid, pid, pid, sizes,
                                                             E(p['alt']), w, h, ' loading="lazy"' if lazy else ' fetchpriority="high"')
FAQ = {f['id']: f for f in S['faq']}


# ----------------------------------------------------------------------------- guards: nothing unproven goes out
def check_content():
    bad = []
    for p in S['projects']:
        if not (p.get('client_permission') is True and p.get('photos_genuine') is True):
            bad.append('project %r lacks client_permission/photos_genuine = true' % p.get('slug'))
    for r in S['reviews']:
        if r.get('permission') is not True:
            bad.append('review by %r lacks permission = true' % r.get('name'))
    if bad:
        sys.exit('REFUSED:\n  ' + '\n  '.join(bad))


BANNED = [r'\b20(0\d|1\d)\b(?![\d-])', r'since 20', r'established', r'\bEst\.', r'\d+\+?\s*years', r'500\+', r'120\+',
          r'100%', r'guarantee', r'warrant', r'RECI', r'RGII', r'SEAI', r'award', r'5\.0', r'★', r'Houzz',
          r'Checkatrade', r'world-class', r'unparalleled', r'dreams? into reality']


def scan(name, text):
    plain = re.sub(r'<script type="application/ld\+json">.*?</script>', '', text, flags=re.S)
    plain = re.sub(r'<[^>]+>', ' ', plain)
    hits = []
    for pat in BANNED:
        for m in re.finditer(pat, plain, flags=re.I):
            hits.append('%s: "%s" (%s)' % (name, plain[max(0, m.start() - 30):m.end() + 30].strip(), pat))
    return hits


# ----------------------------------------------------------------------------- pieces
def logo(kind='full_fullcolour', cls='', w=116, h=86):
    return '<img src="assets/logo/mtarise-%s.svg" alt="MTARISE Construction" width="%d" height="%d"%s>' % (
        kind, w, h, (' class="%s"' % cls) if cls else '')


def header(active):
    items = ''.join('<li><a href="%s"%s>%s</a></li>' % (href, ' aria-current="page"' if key == active else '', label)
                    for key, href, label in NAV)
    return f'''<a class="skip" href="#main">Skip to content</a>
<header class="site-header"><div class="wrap">
  <a class="brand" href="index.html" aria-label="MTARISE Construction, home">{logo('full_reversed') if D30 else logo()}</a>
  <button class="menu-btn" type="button" aria-expanded="false" aria-controls="site-nav"><span aria-hidden="true">&#9776;</span> <span class="lbl">Menu</span></button>
  <nav class="nav" id="site-nav" aria-label="Main"><ul>{items}<li class="nav-quote"><a href="quote.html"{' aria-current="page"' if active == 'quote' else ''}>Free quote</a></li></ul></nav>
  <div class="head-cta"><a class="head-phone" href="{C['phone_uri']}">{C['phone']}</a><a class="btn btn-primary" href="quote.html">Free quote</a></div>
</div></header>'''


def footer():
    svc = ''.join('<li><a href="%s.html">%s</a></li>' % (s['slug'], E(s['name'])) for s in S['services'])
    return f'''<footer class="site-footer"><div class="wrap">
  <div class="foot-grid">
    <div>{logo('full_reversed', 'foot-logo')}
      <p>General contractor for renovations, extensions and interior work. {E(C['area'])}.</p>
      <p>Fully insured. Free, itemised written quotes.</p></div>
    <div><h2>Services</h2><ul>{svc}</ul></div>
    <div><h2>Company</h2><ul><li><a href="projects.html">Our work</a></li><li><a href="about.html">About</a></li>
      <li><a href="architects-and-trade.html">Architects &amp; trade</a></li><li><a href="faq.html">FAQ</a></li>
      <li><a href="quote.html">Free quote</a></li><li><a href="contact.html">Contact</a></li></ul></div>
    <div><h2>Contact</h2><ul><li>{E(C['contact_name'])}</li><li><a href="{C['phone_uri']}">{C['phone']}</a> <span class="sr">(from the UK: {C['phone_intl']})</span></li>
      <li><a href="{C['whatsapp_uri']}" rel="noopener">WhatsApp</a></li><li><a href="mailto:{C['email']}">{C['email']}</a></li><li>{E(C['hours_short'])}</li>
      <li>{E(', '.join(C['address_lines']))}</li><li><a href="{C['linkedin']}" rel="noopener">LinkedIn</a></li></ul></div>
  </div>
  <div class="foot-bottom"><p>&copy; 2026 {E(C['legal_name'])}. All rights reserved.</p>
    <p><a href="privacy.html">Privacy</a> &middot; <a href="terms.html">Terms</a> &middot; Drawings and photographs on this site illustrate our services; they are not photographs of client homes.</p></div>
</div></footer>
<nav class="mobile-bar" aria-label="Quick contact"><a class="call" href="{C['phone_uri']}">Call</a><a class="call" href="{C['whatsapp_uri']}" rel="noopener">WhatsApp</a><a class="quote" href="quote.html">Free quote</a></nav>'''


def head(meta):
    url = BASE + '/' + ('' if meta['file'] == 'index.html' else meta['file'])
    robots = '<meta name="robots" content="noindex,follow">' if meta.get('noindex') else ''
    ld = meta.get('ld', [])
    ld_html = ''.join('<script type="application/ld+json">%s</script>' % json.dumps(x, ensure_ascii=False) for x in ld)
    return f'''<!DOCTYPE html>
<html lang="en-IE"{HTML_CLASS}>
<head>
<!-- R.G.FORGE | discord channel 1554904443055509504 | MTARISE website v{V} -->
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{E(meta['title'])}</title>
<meta name="description" content="{E(meta['description'])}">
{robots}<link rel="canonical" href="{url}">
<meta property="og:type" content="website"><meta property="og:site_name" content="MTARISE Construction">
<meta property="og:title" content="{E(meta['title'])}"><meta property="og:description" content="{E(meta['description'])}">
<meta property="og:url" content="{url}"><meta property="og:image" content="{BASE}/assets/og-image.png">
<meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:locale" content="en_IE">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#14283B">
<link rel="icon" href="favicon.svg" type="image/svg+xml"><link rel="icon" href="favicon-32.png" sizes="32x32"><link rel="apple-touch-icon" href="apple-touch-icon.png">
<link rel="preload" href="assets/fonts/PlayfairDisplay-SemiBold.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="assets/fonts/Inter-Regular.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="assets/css/site.css?v={V}">
{INTRO_HEAD if INTRO else ''}{ld_html}
</head>'''


def page(meta, body):
    if D30 and meta.get('hero_photo'):
        body = body.replace('<section class="page-hero">', '<section class="page-hero has-photo">' +
                            photo(meta['hero_photo'], 'ph-bg', lazy=False, sizes='100vw'), 1)
    return (head(meta) + '\n<body>\n' + (INTRO_BODY + '\n' if INTRO else '') + header(meta.get('nav', '')) + '\n<main id="main" tabindex="-1">\n' + body +
            '\n</main>\n' + footer() + f'\n<script src="assets/js/site.js?v={V}" defer></script>\n</body>\n</html>\n')


def service_cards(only=None):
    out = []
    for s in S['services']:
        if only and s['slug'] not in only:
            continue
        out.append(f'''<a class="card reveal" href="{s['slug']}.html">{photo(s['photo'], sizes='(max-width: 600px) 100vw, 300px', w=800, h=613) if s.get('photo') else '<img src="assets/art/service-%s.svg" alt="" width="300" height="230" loading="lazy">' % s['vignette']}
<div class="body"><h3>{E(s['name'])}</h3><p>{E(s['short'])}</p><span class="more">More about {E(s['name'].lower())}</span></div></a>''')
    return '<div class="cards">' + '\n'.join(out) + '</div>'


def service_spreads(only=None):
    out = []
    for s in S['services']:
        if only and s['slug'] not in only:
            continue
        out.append(f'''<div class="spread reveal"><a class="ph" href="{s['slug']}.html" tabindex="-1" aria-hidden="true">{photo(s['photo'], sizes='(max-width: 820px) 100vw, 55vw')}</a>
<div><h3><a href="{s['slug']}.html">{E(s['name'])}</a></h3><p>{E(s['short'])}</p><a class="more" href="{s['slug']}.html">More about {E(s['name'].lower())}</a></div></div>''')
    return '<div class="spreads">' + '\n'.join(out) + '</div>'


FACTS_HTML = '''<div class="facts" aria-label="Why people choose us"><div class="wrap"><ul>
  <li><b>Fully insured</b><span>Public and employer's liability, Ireland and the UK</span></li>
  <li><b>Free written quotes</b><span>Itemised, with no obligation</span></li>
  <li><b>One point of contact</b><span>Every trade on one plan</span></li>
  <li><b>Small jobs welcome</b><span>One room or the whole house</span></li>
</ul></div></div>'''


def service_tiles(only):
    # 3.0: big photo tiles with the name over the photo (related services)
    return '<div class="tiles">' + ''.join(
        '<a class="tile reveal" href="%s.html">%s<span class="t"><b>%s</b><span>%s</span><span class="more">More about %s</span></span></a>' % (
            s['slug'], photo(s['photo'], sizes='(max-width: 820px) 100vw, 33vw', w=800, h=533), E(s['name']), E(s['short']), E(s['name'].lower()))
        for s in S['services'] if s['slug'] in only) + '</div>'


def service_also(only):
    return '<div class="also"><h3>We also do</h3><ul>' + ''.join(
        '<li><a href="%s.html">%s%s</a></li>' % (s['slug'], photo(s['photo'], sizes='72px', w=800, h=533).replace('alt="%s"' % E(PHOTOS[s['photo']]['alt']), 'alt=""'), E(s['name']))
        for s in S['services'] if s['slug'] in only) + '</ul></div>'


def faq_html(ids):
    return '<div class="faq">' + ''.join(
        '<details><summary>%s</summary><div class="a"><p>%s</p></div></details>' % (E(FAQ[i]['q']), E(FAQ[i]['a']))
        for i in ids) + '</div>'


def faq_ld(ids):
    return {"@context": "https://schema.org", "@type": "FAQPage", "mainEntity": [
        {"@type": "Question", "name": FAQ[i]['q'], "acceptedAnswer": {"@type": "Answer", "text": FAQ[i]['a']}} for i in ids]}


FEATURED = ['house-renovations', 'house-extensions', 'kitchens-and-bathrooms', 'attic-conversions']
STEPS = [('Get in touch', 'Call, email or send the form. We aim to reply within 24 hours.'),
         ('Site visit', 'Usually within 2 to 3 working days. We look at the job with you and talk it through.'),
         ('Free written quote', 'Itemised, usually within 3 to 5 days of the visit. No obligation to go ahead.'),
         ('Build and hand over', 'One point of contact, regular updates and a tidy site, then snagging and sign-off with you.')]


def call_band(title='Talk to us about your project.', sub='Every climb starts with one step. Tell us what you have in mind and we will visit and send a written quote.'):
    return f'''<section class="call-band"><div class="wrap">
  <div><h2>{E(title)}</h2><p>{E(sub)}</p></div>
  <div><a class="num" href="{C['phone_uri']}">{C['phone']}</a><div class="actions"><a class="btn btn-dark" href="{C['whatsapp_uri']}" rel="noopener">WhatsApp</a><a class="btn btn-line" href="mailto:{C['email']}">Email us</a></div>
    <p class="small">{E(C['contact_name'])} &middot; <a href="mailto:{C['email']}">{C['email']}</a></p></div>
</div></section>'''


# 3.0 Our work (2.0.7): drawn project sheets, no photographs (owner 2026-12-06: drawings only for now)
SHEET_ART = {'house-renovations': 'service-renovation', 'house-extensions': 'service-extension', 'attic-conversions': 'service-attic',
             'kitchens-and-bathrooms': 'service-kitchen', 'period-property-restoration': 'house-exterior', 'plumbing': 'service-plumbing',
             'interior-finishing': 'service-tiling', 'commercial-refurbishment': 'service-commercial', 'property-maintenance': 'service-painting'}


def project_sheets():
    out = []
    for i, sv in enumerate(S['services'], 1):
        art = SHEET_ART.get(sv['slug'], 'service-' + (sv.get('vignette') or 'renovation'))
        items = ''.join('<li>%s</li>' % E(x) for x in sv.get('includes', [])[:4])
        out.append(f'''<a class="dsheet reveal" href="{sv['slug']}.html"><span class="no">Sheet {i:02d}</span>
<span class="art"><img src="assets/art/{art}.svg" alt="" width="300" height="230" loading="lazy"></span>
<span class="tb"><b>{E(sv['name'])}</b><span class="sc">Typical scope</span><ul>{items}</ul><span class="go">More about {E(sv['name'].lower())}</span></span></a>''')
    return '<div class="dsheets">' + '\n'.join(out) + '</div>'


def steps_line():
    return '<ol class="line">' + ''.join('<li><h3>%s</h3><p>%s</p></li>' % (E(a), E(b)) for a, b in STEPS) + '</ol>'


def steps_html():
    return '<ol class="steps">' + ''.join('<li><h3>%s</h3><p>%s</p></li>' % (E(a), E(b)) for a, b in STEPS) + '</ol>'


def cta(title='Planning work on your home?', sub='Tell us about it. The site visit and written quote are free.'):
    return f'''<section class="cta-band section tight on-dark"><div class="wrap">
  <div><h2>{E(title)}</h2><p>{E(sub)}</p></div>
  <div class="actions"><a class="btn btn-primary" href="quote.html">Discuss your project</a><a class="btn btn-line" href="{C['phone_uri']}">Call {C['phone']}</a></div>
</div><img class="hero-mountains" src="assets/art/mountains.svg" alt="" width="1200" height="240" loading="lazy"></section>'''


def projects_html():
    if not S['projects']:
        return f'''<div class="empty reveal"><h2>Case studies are on the way</h2>
<p>We photograph our jobs from start to finish, and we only publish a home with the owner's permission. The first case studies will appear here as clients agree.</p>
<p>Until then, we are glad to show you photographs of recent work in person, or put you in touch with a recent client where they have agreed to it. Just ask when you call.</p>
<div class="actions"><a class="btn btn-dark" href="quote.html">Discuss your project</a><a class="btn btn-line" href="{C['phone_uri']}">Call {C['phone']}</a></div></div>'''
    cats = sorted({p['category'] for p in S['projects']})
    f = '<div class="filters" role="group" aria-label="Filter projects"><button type="button" data-cat="all" aria-pressed="true">All</button>' + ''.join(
        '<button type="button" data-cat="%s" aria-pressed="false">%s</button>' % (E(c), E(c)) for c in cats) + '</div>'
    cards = []
    for p in S['projects']:
        ph = next((x for x in p['photos'] if x.get('stage') == 'after'), p['photos'][0])
        cards.append(f'''<a class="proj-card" data-cat-card="{E(p['category'])}" href="project-{p['slug']}.html"><img src="{E(ph['src'])}" alt="{E(ph['alt'])}" width="600" height="400" loading="lazy">
<div class="body"><p class="note">{E(p['category'])} &middot; {E(p['area'])}</p><h3>{E(p['title'])}</h3><p class="muted">{E(p['summary'])}</p></div></a>''')
    return f + '<div class="proj-grid">' + '\n'.join(cards) + '</div>'


def project_page(p):
    def ba():
        b = next((x for x in p['photos'] if x.get('stage') == 'before'), None)
        a = next((x for x in p['photos'] if x.get('stage') == 'after'), None)
        if not (b and a):
            return ''
        return f'''<div class="ba"><img src="{E(b['src'])}" alt="Before: {E(b['alt'])}"><img class="after" src="{E(a['src'])}" alt="After: {E(a['alt'])}">
<span class="tag b">Before</span><span class="tag a">After</span><label class="sr" for="ba-{p['slug']}">Compare before and after</label>
<input id="ba-{p['slug']}" type="range" min="0" max="100" value="50"></div>'''
    gal = ''.join('<figure class="fig"><img src="%s" alt="%s" loading="lazy"><figcaption class="note">%s</figcaption></figure>' % (
        E(x['src']), E(x['alt']), E(x.get('stage', ''))) for x in p['photos'])
    scope = ''.join('<li>%s</li>' % E(x) for x in p.get('scope', []))
    meta = {'file': 'project-%s.html' % p['slug'], 'title': '%s, %s | MTARISE Construction' % (p['title'], p['area']),
            'description': p['summary'][:155], 'nav': 'work'}
    body = f'''<section class="page-hero"><div class="wrap"><nav class="crumbs" aria-label="Breadcrumb"><ol><li><a href="index.html">Home</a></li><li><a href="projects.html">Our work</a></li><li aria-current="page">{E(p['title'])}</li></ol></nav>
<p class="eyebrow">{E(p['category'])} &middot; {E(p['area'])} &middot; {E(p.get('year', ''))}</p><h1>{E(p['title'])}</h1><p class="lead">{E(p['summary'])}</p></div></section>
<section class="section"><div class="wrap split"><div>{ba()}</div><div><h2>Scope of work</h2><ul class="ticks">{scope}</ul>
{('<h3>The challenge</h3><p>%s</p>' % E(p['challenge'])) if p.get('challenge') else ''}{('<h3>What we did</h3><p>%s</p>' % E(p['solution'])) if p.get('solution') else ''}</div></div></section>
<section class="section bg-white"><div class="wrap"><h2>Photographs</h2><div class="proj-grid">{gal}</div></div></section>''' + cta()
    return meta, body


def reviews_html():
    if not S['reviews']:
        return ''
    items = ''.join('<figure class="concern"><blockquote><p>&ldquo;%s&rdquo;</p></blockquote><figcaption><strong>%s</strong>, %s <span class="note">(%s)</span></figcaption></figure>' % (
        E(r['text']), E(r['name']), E(r['job']), E(r['source'])) for r in S['reviews'])
    return '<section class="section bg-white"><div class="wrap"><p class="eyebrow">From our clients</p><h2>What clients say</h2><div class="concerns">%s</div></div></section>' % items


def form_attrs():
    F = S.get('form', {})
    if not F.get('access_key'):
        return ''
    return ' data-endpoint="%s" data-key="%s"' % (E(F['endpoint']), E(F['access_key']))


def form_privacy():
    if not S.get('form', {}).get('access_key'):
        return ('The forms on this website do not send or store anything themselves. They prepare an email in your own '
                'email app (or your device\'s share function), and nothing is sent until you press Send there.')
    return ('When you press Send on a form, your details are passed to our form provider, Web3Forms, which forwards '
            'them to our email inbox. Web3Forms states that it does not store form submissions, keeps server logs for '
            'up to two months, and runs its servers in the United States. If you prefer, you can email or call us instead.')


def quote_options():
    opts = ''.join('<option data-key="%s">%s</option>' % (s['slug'], E(s['name'])) for s in S['services'])
    return ('<option value="">Choose one</option>' + opts +
            '<option data-key="partner">Partnership or trade enquiry (architects, developers, managers)</option>'
            '<option>Something else</option>')


def business_ld():
    return {"@context": "https://schema.org", "@type": "HomeAndConstructionBusiness", "@id": BASE + "/#business",
            "name": C['legal_name'], "alternateName": "MTARISE", "url": BASE + "/", "logo": BASE + "/assets/logo/mtarise-full_fullcolour.svg",
            "image": BASE + "/assets/og-image.png", "telephone": C['phone_intl'], "email": C['email'],
            "address": {"@type": "PostalAddress", "streetAddress": C['address']['street'], "addressLocality": C['address']['locality'], "addressCountry": C['address']['country']},
            "areaServed": [{"@type": "City", "name": "Dublin"}, {"@type": "Country", "name": "Ireland"}, {"@type": "Country", "name": "United Kingdom"}],
            "openingHoursSpecification": [
                {"@type": "OpeningHoursSpecification", "dayOfWeek": ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"], "opens": "08:00", "closes": "18:00"},
                {"@type": "OpeningHoursSpecification", "dayOfWeek": "Saturday", "opens": "09:00", "closes": "14:00"}],
            "sameAs": [C['linkedin']],
            "makesOffer": [{"@type": "Offer", "itemOffered": {"@type": "Service", "name": s['name'], "url": BASE + "/" + s['slug'] + ".html"}} for s in S['services']]}


def crumbs_ld(items):
    return {"@context": "https://schema.org", "@type": "BreadcrumbList", "itemListElement": [
        {"@type": "ListItem", "position": i + 1, "name": n, "item": BASE + "/" + u} for i, (n, u) in enumerate(items)]}


def service_page(s):
    inc = ''.join('<li>%s</li>' % E(x) for x in s['includes'])
    body_p = ''.join('<p>%s</p>' % E(x) for x in s['body'])
    others = [x['slug'] for x in S['services'] if x['slug'] != s['slug']][:3]
    fig2 = ('<div style="margin-top:20px">%s</div>' % photo(s['photo2'])) if s.get('photo2') else ''
    main_img = photo(s['photo'], lazy=False) if s.get('photo') else '<img src="assets/art/service-%s.svg" alt="" width="300" height="230">' % s['vignette']
    if D30 and s.get('photo'):
        main_img = photo(s['photo2']) if s.get('photo2') else ('<img src="assets/art/service-%s.svg" alt="" width="300" height="230" loading="lazy">' % s['vignette'] if s.get('vignette') else photo(s['photo']))
        fig2 = ''
    meta = {'file': s['slug'] + '.html', 'title': s['title'], 'description': s['description'], 'nav': 'services',
            'hero_photo': s.get('photo') if D30 else None,
            'ld': [crumbs_ld([('Home', ''), ('Services', 'services.html'), (s['name'], s['slug'] + '.html')]),
                   {"@context": "https://schema.org", "@type": "Service", "name": s['name'], "serviceType": s['name'],
                    "description": s['description'], "provider": {"@id": BASE + "/#business"},
                    "areaServed": ["Dublin", "Ireland", "United Kingdom"], "url": BASE + "/" + s['slug'] + ".html"},
                   faq_ld(s['faq'])]}
    body = f'''<section class="page-hero"><div class="wrap">
<nav class="crumbs" aria-label="Breadcrumb"><ol><li><a href="index.html">Home</a></li><li><a href="services.html">Services</a></li><li aria-current="page">{E(s['name'])}</li></ol></nav>
<p class="eyebrow light">Dublin &middot; Ireland &middot; UK</p><h1>{E(s['h1'])}</h1><p class="lead">{E(s['lead'])}</p>
<div class="actions"><a class="btn btn-primary" href="quote.html?type={s['slug']}">Discuss your project</a><a class="btn btn-line" href="{C['phone_uri']}">Call {C['phone']}</a></div>
</div></section>
<section class="section"><div class="wrap split" style="align-items:start">
<div class="reveal">{body_p}<p><strong>Good for:</strong> {E(s['good_for'])}</p></div>
<div class="reveal"><figure class="fig photo">{main_img}{fig2}</figure></div>
</div></section>
<section class="section bg-white"><div class="wrap split" style="align-items:start">
<div><p class="eyebrow">What is included</p><h2>The work, from start to finish</h2><ul class="ticks">{inc}</ul>
<p class="aside-note"><strong>Your quote lists exactly what is included</strong> and what is not, so there are no surprises later.</p></div>
<div><p class="eyebrow">How it works</p><h2>Step by step</h2>{steps_html()}</div>
</div></section>
<section class="section"><div class="wrap"><div class="section-head"><p class="eyebrow">Questions</p><h2>Common questions</h2></div>{faq_html(s['faq'])}
<p style="margin-top:24px"><a class="textlink" href="faq.html">All questions and answers</a></p></div></section>
<section class="section tight bg-stone"><div class="wrap"><h2 style="font-size:1.6rem">Related services</h2>{service_cards(others)}</div></section>
''' + cta()
    if D30:
        first, rest = s['body'][0], s['body'][1:]
        wide = ('<section class="wide-photo reveal">%s</section>' % photo(s['photo2'], sizes='100vw')) if s.get('photo2') else ''
        body = body.split('<section class="section">', 1)[0] + FACTS_HTML + f'''
<section class="section"><div class="wrap svc-intro">
<p class="first reveal">{E(first)}</p>
<div class="reveal">{''.join('<p>%s</p>' % E(x) for x in rest)}<p class="good"><strong>Good for</strong>{E(s['good_for'])}</p></div>
</div></section>
{wide}<section class="section band-dark"><div class="wrap">
<div class="intro"><h2>The work, from start to finish.</h2><p>Your quote lists exactly what is included and what is not, so there are no surprises later.</p></div>
<ul class="ticks30">{inc}</ul>
</div></section>
<section class="section"><div class="wrap"><div class="intro"><h2>Step by step, to the top.</h2></div>{steps_line()}</div></section>
<section class="section bg-white"><div class="wrap"><div class="intro"><h2>Common questions</h2></div>{faq_html(s['faq'])}
<p style="margin-top:24px"><a class="textlink" href="faq.html">All questions and answers</a></p></div></section>
<section class="section"><div class="wrap"><div class="intro"><h2>Related services</h2></div>{service_tiles(others)}</div></section>
''' + cta()
    return meta, body


# ----------------------------------------------------------------------------- render
def tokens(body):
    rep = {'phone': C['phone'], 'phone_uri': C['phone_uri'], 'phone_intl': C['phone_intl'], 'email': C['email'],
           'hours_short': E(C['hours_short']), 'area': E(C['area']), 'service_cards': service_cards(),
           'steps': steps_html(), 'cta': cta(), 'projects': projects_html(), 'reviews': reviews_html(),
           'faq_all': '', 'maps_url': E(C['maps_url']), 'linkedin': C['linkedin'],
           'address_html': '<br>'.join(E(x) for x in C['address_lines']),
           'hours_rows': ''.join('<div><dt>%s</dt><dd>%s</dd></div>' % (E(a), E(b)) for a, b in C['hours']),
           'home_faq': faq_html(S['home_faq']), 'contact_name': E(C['contact_name']),
           'whatsapp_uri': C['whatsapp_uri'], 'form_attrs': form_attrs(), 'form_privacy': form_privacy(),
           'quote_options': quote_options(), 'photo:dublin-georgian-doors': photo('dublin-georgian-doors', 'hero-photo', lazy=False, sizes='(max-width: 860px) 100vw, 45vw'),
           'photo:drawings-on-desk': photo('drawings-on-desk'),
           'service_spreads': service_spreads(), 'home_features': service_spreads(FEATURED) + service_also([x['slug'] for x in S['services'] if x['slug'] not in FEATURED]),
           'steps_line': steps_line(), 'facts': FACTS_HTML,
           'project_sheets': project_sheets(), 'projects_list': projects_html() if S['projects'] else ''}
    body = re.sub(r'\{\{img:([\w-]+)(?:\|([\w -]*))?\}\}', lambda m: photo(m.group(1), m.group(2) or '', sizes='100vw' if 'bg' in (m.group(2) or '') else '(max-width: 820px) 100vw, 50vw', lazy='eager' not in (m.group(2) or '')), body)
    body = re.sub(r'\{\{faq:([\w,-]+)\}\}', lambda m: faq_html(m.group(1).split(',')), body)
    body = re.sub(r'\{\{call_band:([^|}]*)\|([^}]*)\}\}', lambda m: call_band(m.group(1), m.group(2)), body)
    body = re.sub(r'\{\{cta:([^|}]*)\|([^}]*)\}\}', lambda m: cta(m.group(1), m.group(2)), body)
    for k, v in rep.items():
        body = body.replace('{{%s}}' % k, v)
    left = re.findall(r'\{\{[^}]+\}\}', body)
    if left:
        sys.exit('unknown tokens: %s' % left)
    return body


def main():
    check_content()
    out, hits = {}, []
    for fn in sorted(os.listdir(os.path.join(HERE, 'pages'))):
        if not fn.endswith('.html'):
            continue
        alt = os.path.join(HERE, 'pages-30', fn)
        src = open(alt if D30 and os.path.exists(alt) else os.path.join(HERE, 'pages', fn), encoding='utf-8').read()
        m = re.match(r'\s*<!--meta (.*?)-->\s*', src, flags=re.S)
        meta = json.loads(m.group(1))
        body = src[m.end():]
        if D30 and meta['file'] in HERO_30:
            meta['hero_photo'] = HERO_30[meta['file']]
        if meta.get('redirect'):
            out[meta['file']] = (meta, None)
            continue
        if meta.get('ld') == 'business':
            meta['ld'] = [business_ld()]
        elif meta.get('ld') == 'faq':
            meta['ld'] = [faq_ld([f['id'] for f in S['faq']])]
        else:
            meta['ld'] = []
        if meta['file'] == 'faq.html':
            body = body.replace('{{faq_all}}', faq_html([f['id'] for f in S['faq']]))
        out[meta['file']] = (meta, tokens(body))
    for s in S['services']:
        meta, body = service_page(s)
        out[meta['file']] = (meta, body)
    for p in S['projects']:
        meta, body = project_page(p)
        out[meta['file']] = (meta, body)
    sitemap = []
    for name, (meta, body) in sorted(out.items()):
        if meta.get('redirect'):
            t = meta['redirect']
            text = ('<!DOCTYPE html>\n<html lang="en-IE"><head><meta charset="utf-8"><title>%s</title>'
                    '<meta name="robots" content="noindex,follow"><link rel="canonical" href="%s/%s">'
                    '<meta http-equiv="refresh" content="0; url=%s"></head><body><p>This page has moved: '
                    '<a href="%s">continue</a>.</p></body></html>\n') % (E(meta['title']), BASE, t.split('#')[0], t, t)
            with open(os.path.join(ROOT, name), 'w', encoding='utf-8') as f:
                f.write(text)
            continue
        text = page(meta, body)
        if DESIGN in ('2.1', '3.0'):
            text = KICKER.sub(r'\1', text)
        if not meta.get('noindex'):
            hits += scan(name, text)
            sitemap.append(BASE + '/' + ('' if name == 'index.html' else name))
        with open(os.path.join(ROOT, name), 'w', encoding='utf-8') as f:
            f.write(text)
    with open(os.path.join(ROOT, 'sitemap.xml'), 'w') as f:
        f.write('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
                ''.join('  <url><loc>%s</loc></url>\n' % u for u in sitemap) + '</urlset>\n')
    with open(os.path.join(ROOT, 'robots.txt'), 'w') as f:
        f.write('User-agent: *\nDisallow: /_build/\n\nSitemap: %s/sitemap.xml\n' % BASE)
    print('built %d pages (v%s)' % (len(out), V))
    if hits:
        print('CLAIM CHECK FAILED:\n  ' + '\n  '.join(hits))
        sys.exit(2)
    print('claim check: clean')


if __name__ == '__main__':
    main()
