# R.G.FORGE | discord channel 1554904443055509504 | MTARISE website opening animation (2.1.0 pen sketch, owner 2026-12-06; 2.1.8 scene redrawn as a real architect's elevation, owner 2026-12-12 "rework and update")
# A pencil draws every line of the scene (house, scaffold, crane), then writes "BUILD YOUR TOMORROW, TODAY." in single-stroke
# architect's hand lettering; colour washes in after the lines. All coordinates are baked into the paths (no transforms), so the
# pen can follow them with getPointAtLength. Used by build.py when site.json "intro" is true.
import re

# single-stroke capitals on a 10-unit cap height (y down), only M / L / C commands
GLYPHS = {
    'B': (5.6, ['M0 10L0 0L3.4 0C5.6 0 5.6 4.7 3.4 4.7L0 4.7', 'M3.4 4.7C6.1 4.7 6.1 10 3.4 10L0 10']),
    'U': (6, ['M0 0L0 6.4C0 10.7 6 10.7 6 6.4L6 0']),
    'I': (0, ['M0 0L0 10']),
    'L': (5, ['M0 0L0 10L5 10']),
    'D': (6, ['M0 10L0 0L2.4 0C7.2 0 7.2 10 2.4 10L0 10']),
    'Y': (6, ['M0 0L3 5L6 0', 'M3 5L3 10']),
    'O': (6.4, ['M3.2 0C1.4 0 0 2.2 0 5C0 7.8 1.4 10 3.2 10C5 10 6.4 7.8 6.4 5C6.4 2.2 5 0 3.2 0']),
    'R': (5.6, ['M0 10L0 0L3.4 0C5.8 0 5.8 5 3.4 5L0 5', 'M2.8 5L5.6 10']),
    'T': (6, ['M0 0L6 0', 'M3 0L3 10']),
    'M': (7.4, ['M0 10L0 0L3.7 7L7.4 0L7.4 10']),
    'W': (8.6, ['M0 0L2.1 10L4.3 2.6L6.5 10L8.6 0']),
    'A': (6.4, ['M0 10L3.2 0L6.4 10', 'M1.2 6.4L5.2 6.4']),
    ',': (1, ['M0.9 9.1C1.1 10.2 0.8 11.2 0 12']),
    '.': (0.6, ['M0.3 9.5L0.35 10']),
}
GAP, SPACE = 2.3, 5.2


def _xf(d, dx, dy, s):
    nums = iter(float(n) for n in re.findall(r'-?\d+(?:\.\d+)?', d))
    out = []
    for cmd in re.findall(r'[MLC]', d):
        k = 3 if cmd == 'C' else 1
        pts = []
        for _ in range(k):
            x, y = next(nums), next(nums)
            pts.append('%.2f %.2f' % (dx + x * s, dy + y * s))
        out.append(cmd + ' '.join(pts))
    return ''.join(out)


def _width(text):
    w = 0.0
    for i, ch in enumerate(text):
        w += SPACE if ch == ' ' else GLYPHS[ch][0] + (GAP if i < len(text) - 1 else 0)
    return w


def lettering(text, cx, top, s, cls):
    x = cx - _width(text) * s / 2
    paths = []
    for ch in text:
        if ch == ' ':
            x += SPACE * s
            continue
        w, strokes = GLYPHS[ch]
        paths += ['<path class="ink tx %s" data-f="1" d="%s"/>' % (cls, _xf(p, x, top, s)) for p in strokes]
        x += (w + GAP) * s
    return '\n'.join(paths)


import math
import random

_R = random.Random(11)  # fixed seed: the same "hand" on every build


def ln(x1, y1, x2, y2, ov=0.8, wob=0.15):
    """one hand-drawn line: ends overshoot a little, long lines wander a hair off straight"""
    dx, dy = x2 - x1, y2 - y1
    L = math.hypot(dx, dy) or 1
    ux, uy = dx / L, dy / L
    o1, o2 = ov * (0.5 + _R.random()), ov * (0.5 + _R.random())
    pts = [(x1 - ux * o1, y1 - uy * o1)]
    if wob and L > 60:
        for k in range(1, int(L // 45) + 1):
            t = k * 45.0 / L
            if t >= 0.97:
                break
            j = _R.uniform(-wob, wob)
            pts.append((x1 + dx * t - uy * j, y1 + dy * t + ux * j))
    pts.append((x2 + ux * o2, y2 + uy * o2))
    return 'M%.1f %.1f' % pts[0] + ''.join('L%.1f %.1f' % p for p in pts[1:])


def rect(x, y, w, h, ov=0.7, wob=0.12):
    return (ln(x, y, x + w, y, ov, wob) + ln(x + w, y, x + w, y + h, ov, wob) +
            ln(x + w, y + h, x, y + h, ov, wob) + ln(x, y + h, x, y, ov, wob))


def raw(*pts):
    return 'M%.1f %.1f' % pts[0] + ''.join('L%.1f %.1f' % p for p in pts[1:])


def courses(y0, y1, step, xl, xr, holes):
    """horizontal brick-course lines from y0 (low) up to y1, broken at the openings (x0, x1, ytop, ybot)"""
    out, y, k = '', y0, 0
    while y > y1:
        segs = [(xl, xr)]
        for hx0, hx1, ht, hb in holes:
            if ht <= y <= hb:
                nxt = []
                for a, b in segs:
                    if b <= hx0 or a >= hx1:
                        nxt.append((a, b))
                    else:
                        if a < hx0:
                            nxt.append((a, hx0))
                        if b > hx1:
                            nxt.append((hx1, b))
                segs = nxt
        segs.sort(reverse=(k % 2 == 1))
        for a, b in segs:
            out += ln(a, y, b, y, 0, 0.1) if k % 2 == 0 else ln(b, y, a, y, 0, 0.1)
        y -= step
        k += 1
    return out


def soldier(x0, x1, ytop, ybot):
    """soldier course: a band of upright bricks over an opening"""
    out, x = '', x0 + 2.8
    while x < x1 - 1:
        out += 'M%.1f %.1fL%.1f %.1f' % (x, ytop, x, ybot)
        x += 2.8
    return out


G, PL, XL, XR, EV, ST = 232, 226, 96, 264, 108, 168
WIN_G = [(114, 142), (218, 246)]              # ground-floor windows, head 178, sill 210
WIN_F = [(114, 142), (166, 194), (218, 246)]  # first-floor windows, head 120, sill 150
HG, SG, HF, SF = 178, 210, 120, 150
HOLES = ([(a - 2, b + 2, HG - 8, SG + 4) for a, b in WIN_G] + [(164, 196, 168, 227)] +
         [(a - 2, b + 2, HF - 8, SF + 4) for a, b in WIN_F])


def window(x0, x1, yh, ys):
    """-> frame outer, glazing + bars + meeting rail, sill, soldier-course lines, soldier-course bricks"""
    w, mid = x1 - x0, (yh + ys) / 2.0
    fr = rect(x0 - 2, yh - 2, w + 4, ys - yh + 2, 0.6)
    gl = rect(x0, yh, w, ys - yh, 0.0, 0)
    bars = ''
    for fx in (w / 3.0, 2 * w / 3.0):
        bars += raw((x0 + fx, yh), (x0 + fx, mid - 0.8)) + raw((x0 + fx, mid + 1.6), (x0 + fx, ys))
    for yy in ((yh + mid - 0.8) / 2.0, (mid + 1.6 + ys) / 2.0):
        bars += raw((x0, yy), (x1, yy))
    bars += raw((x0, mid - 0.8), (x1, mid - 0.8)) + raw((x0, mid + 1.6), (x1, mid + 1.6))
    sill = (ln(x0 - 4, ys + 1.6, x1 + 4, ys + 1.6, 0.5) + ln(x0 - 4, ys + 3.8, x1 + 4, ys + 3.8, 0.4) +
            raw((x0 - 4, ys + 1.6), (x0 - 4, ys + 3.8)) + raw((x1 + 4, ys + 1.6), (x1 + 4, ys + 3.8)))
    band = ln(x0 - 3, yh - 7, x1 + 3, yh - 7, 0.4) + ln(x0 - 3, yh - 2, x1 + 3, yh - 2, 0.3)
    return fr, gl + bars, sill, band, soldier(x0 - 3, x1 + 3, yh - 7, yh - 2)


def _hip(y, left):
    return 90 + (104 - y) * 54 / 42.0 if left else 270 - (104 - y) * 54 / 42.0


def build_scene():
    S = []

    def add(cls, f, d):
        S.append((d, f, cls))

    # construction lines first: the setting-out an architect starts with
    add('cl', 5, ln(96, 46, 96, 246, 2, 0) + ln(264, 46, 264, 246, 2, 0) + ln(180, 40, 180, 246, 2, 0) +
        ln(40, 108, 304, 108, 3, 0) + ln(70, 168, 292, 168, 3, 0) + ln(120, 62, 240, 62, 3, 0))
    add('gr', 2.2, ln(8, G, 392, G, 0.6, 0.2))
    hat = ''.join('M%.1f %.1fL%.1f %.1f' % (x, 239 - _R.uniform(0, 1), x + 5, G + 1) for x in range(14, 384, 7))
    add('ht', 9, hat)
    add('ol', 1.2, rect(92, PL, 176, 6, 1.2))
    add('dt', 2, rect(162, 229, 36, 3, 0.5))
    # walls
    add('ol', 1, ln(XL, PL, XL, EV, 1.4) + ln(XR, PL, XR, EV, 1.4))
    add('dt', 2, ln(93, 166, 267, 166, 1) + ln(93, 170, 267, 170, 0.8))
    add('fn', 5, courses(223.4, 171, 3.6, XL + 1, XR - 1, HOLES) + courses(162.4, 110, 3.6, XL + 1, XR - 1, HOLES))
    patch = ''
    for x0 in (100, 224):
        for k in range(4):
            y = 222 - 3.6 * k
            x = x0 + (3.75 if k % 2 else 0)
            while x < x0 + 38:
                patch += 'M%.1f %.1fL%.1f %.1f' % (x, y, x, y - 3.6)
                x += 7.5
    add('fn', 6, patch)
    # openings
    allw = [window(a, b, HG, SG) for a, b in WIN_G] + [window(a, b, HF, SF) for a, b in WIN_F]
    add('dt', 1.6, ''.join(w[0] for w in allw))
    add('dt', 2.4, ''.join(w[3] + w[2] for w in allw))
    add('fn', 3, ''.join(w[4] for w in allw))
    add('dt', 2, ''.join(w[1] for w in allw))
    door = rect(166, 180, 28, 46, 0.6) + rect(169, 182, 22, 44, 0, 0)
    add('dt', 1.5, door + ln(164, 173, 196, 173, 0.4) + ln(164, 178, 196, 178, 0.3) + ln(188, 205, 188, 210, 0, 0))
    add('fn', 3, rect(172, 185, 7, 13, 0, 0) + rect(182, 185, 7, 13, 0, 0) + rect(172, 207, 7, 15, 0, 0) +
        rect(182, 207, 7, 15, 0, 0) + raw((169, 201), (191, 201)) + raw((169, 204), (191, 204)) + soldier(164, 196, 173, 178))
    # roof: hips, ridge, tile courses, fascia, gutter, downpipe
    add('ol', 1, ln(90, 104, 144, 62, 1.4) + ln(270, 104, 216, 62, 1.4) + rect(88, 104, 184, 4, 1.2))
    add('dt', 2, ln(141, 60.2, 219, 60.2, 0.6) + ln(144, 62, 216, 62, 0.3) + ln(88, 110.2, 272, 110.2, 0.8) +
        raw((88, 108), (88, 110.2)) + raw((272, 108), (272, 110.2)))
    tiles, y = '', 100.6
    while y > 64:
        tiles += ln(_hip(y, True) + 1, y, _hip(y, False) - 1, y, 0, 0.1)
        y -= 3.4
    add('fn', 5, tiles)
    chim = (raw((222, 66.7), (222, 50), (238, 50), (238, 78.9)) + rect(220, 47, 20, 3, 0.5) +
            rect(225, 40, 4.4, 7, 0, 0) + rect(231, 40, 4.4, 7, 0, 0) + ln(224, 40, 230.4, 40, 0.3) + ln(230, 40, 236.4, 40, 0.3))
    add('dt', 1.5, chim)
    add('fn', 4, ''.join(ln(222.5, yy, 237.5, yy, 0, 0) for yy in (53.6, 57.2, 60.8, 64.4)))
    add('dt', 2, ln(258, 112, 258, 224, 0, 0.1) + ln(261.6, 112, 261.6, 224, 0, 0.1) + rect(255, 111, 9, 4, 0.3) +
        ''.join(ln(256.5, yy, 263, yy, 0, 0) for yy in (140, 180, 215)))
    # scaffold: standards, base plates, boards, toe boards, guard rails, brace, ties, ladder, couplers
    sc = ln(58, 232, 58, 84, 0.6) + ln(82, 232, 82, 84, 0.6)
    sc += ln(53, 232, 63, 232, 0.4) + ln(77, 232, 87, 232, 0.4) + rect(51, 232, 14, 2, 0.2, 0) + rect(75, 232, 14, 2, 0.2, 0)
    add('sc', 2, sc)
    brd, rails, cps = '', '', ''
    for yb in (190, 148, 106):
        brd += rect(52, yb, 44, 2.2, 0.3, 0) + rect(56, yb - 3.4, 28, 3.4, 0, 0)
        rails += ln(56, yb - 20, 84, yb - 20, 0.8) + ln(56, yb - 10, 84, yb - 10, 0.8)
        for yy in (yb, yb - 10, yb - 20):
            cps += 'M58 %dL58.1 %d' % (yy, yy) + 'M82 %dL82.1 %d' % (yy, yy)
    add('sc', 2.5, brd)
    add('s2', 2.5, rails + ln(58, 232, 82, 106, 0, 0) + ''.join(ln(82, yy, 96, yy, 0.2, 0) for yy in (190, 148, 106)))
    add('cp', 6, cps)
    lad = ln(36, 232, 42, 86, 0.6) + ln(44, 232, 50, 86, 0.6)
    yy = 224
    while yy > 94:
        t = (232 - yy) / 146.0
        lad += raw((36 + 6 * t + 0.2, yy), (44 + 6 * t - 0.2, yy))
        yy -= 8.6
    add('sc', 3, lad)
    # tower crane
    add('c1', 2.4, rect(312, 224, 34, 8, 0.8) + ln(322, 224, 322, 35, 0.7) + ln(336, 224, 336, 35, 0.7))
    lat, yy, left = '', 224, True
    while yy - 14.2 >= 34:
        lat += raw((322, yy), (336, yy)) if left else ''
        lat += raw((322, yy), (336, yy - 14.2)) if left else raw((336, yy), (322, yy - 14.2))
        yy -= 14.2
        left = not left
    lat += raw((322, yy), (336, yy))
    add('c2', 5, lat)
    add('c1', 2.4, rect(317, 33, 24, 3.5, 0.5) + ln(322, 33, 329, 4, 0.5) + ln(336, 33, 329, 4, 0.5) + ln(324.5, 20, 333.5, 20, 0.2, 0))
    jt = lambda x: 30 - (x - 160) * 4 / 180.0
    add('c1', 2.4, raw((160, 30), (340, 26)) + raw((160, 35), (340, 35)) + raw((160, 30), (160, 35)) +
        raw((340, 26), (388, 26)) + raw((340, 35), (388, 35)) + raw((388, 26), (388, 35)))
    jl, x, low = '', 160, True
    while x + 9 <= 340:
        jl += raw((x, 35), (x + 9, jt(x + 9))) if low else raw((x, jt(x)), (x + 9, 35))
        x += 9
        low = not low
    x, low = 340, True
    while x + 8 <= 388:
        jl += raw((x, 35), (x + 8, 26)) if low else raw((x, 26), (x + 8, 35))
        x += 8
        low = not low
    add('c2', 5, jl)
    add('c2', 4, raw((329, 4), (250, 27.4)) + raw((329, 4), (196, 28.6)) + raw((329, 4), (384, 26)))
    add('c1', 2, rect(308, 36, 14, 11, 0.5) + raw((310, 39), (320, 39)))
    add('c1', 2, rect(366, 36, 14, 5, 0.3, 0) + rect(366, 41, 14, 5, 0.3, 0) + rect(366, 46, 14, 5, 0.3, 0))
    add('c1', 2, rect(286, 35, 10, 4, 0.3, 0) + raw((291, 39), (291, 90)) + rect(287, 90, 8, 6, 0.3, 0) +
        'M291 96L291 99C291 103 297 103 297 99.5')
    add('c2', 3, raw((291, 99), (280, 108)) + raw((291, 99), (302, 108)))
    add('c1', 2, rect(278, 108, 26, 12, 0.4, 0))
    add('c2', 3, raw((278, 112.4), (304, 112.4)) + raw((278, 116), (304, 116)) + raw((284, 108), (284, 120)) + raw((298, 108), (298, 120)))
    # dimension line with ticks and extension lines
    add('dm', 2, ln(22, 232, 22, 108, 3, 0) + ln(16, G, 34, G, 0, 0) + ln(16, ST, 34, ST, 0, 0) + ln(16, EV, 34, EV, 0, 0) +
        raw((19, 235), (25, 229)) + raw((19, ST + 3), (25, ST - 3)) + raw((19, EV + 3), (25, EV - 3)))
    return S


SCENE = build_scene()

WASH = '''<rect class="wsh w-slab" x="92" y="226" width="176" height="6"/>
<rect class="wsh w-wall" x="96" y="108" width="168" height="118"/>
<polygon class="wsh w-roof" points="88,104 144,62 216,62 272,104"/><rect class="wsh w-slab" x="88" y="104" width="184" height="4"/>
<polygon class="wsh w-roof" points="222,66.7 222,50 238,50 238,78.9"/>
<rect class="wsh w-win" x="114" y="178" width="28" height="32"/><rect class="wsh w-win" x="218" y="178" width="28" height="32"/>
<rect class="wsh w-win" x="114" y="120" width="28" height="30"/><rect class="wsh w-win" x="166" y="120" width="28" height="30"/><rect class="wsh w-win" x="218" y="120" width="28" height="30"/>
<rect class="wsh w-door" x="169" y="182" width="22" height="44"/>
<rect class="wsh w-cw" x="366" y="36" width="14" height="15"/><rect class="wsh w-cab" x="308" y="36" width="14" height="11"/><rect class="wsh w-cw" x="278" y="108" width="26" height="12"/>'''

PEN = '''<g id="in-pen"><g transform="rotate(32)"><rect x="-3.6" y="-44" width="7.2" height="34" rx="1" fill="#D87532"/>
<rect x="-3.6" y="-48" width="7.2" height="5" rx="1" fill="#B8C6D3"/><polygon points="0,0 3.6,-10 -3.6,-10" fill="#F7CEAD"/>
<polygon points="0,0 1.3,-3.6 -1.3,-3.6" fill="#fff"/></g></g>'''

SCRIPT = '''<script>(function(){var h=document.documentElement,d=document.getElementById('intro');if(!h.classList.contains('intro-on')){d.remove();return}
var done=false;function go(){if(done)return;done=true;h.classList.add('intro-out');setTimeout(function(){h.classList.remove('intro-on','intro-out');d.remove()},750)}
['click','keydown','wheel','touchstart'].forEach(function(e){addEventListener(e,go,{once:true,passive:true})});
var ink=[].slice.call(d.querySelectorAll('.ink')),pen=document.getElementById('in-pen'),plan=[],t=250;
function add(list,budget,gap){var tot=0;list.forEach(function(p){p._l=p.getTotalLength();tot+=p._l/(+p.getAttribute('data-f')||1)});
var avail=budget-gap*list.length;list.forEach(function(p){var dur=Math.max(20,avail*(p._l/(+p.getAttribute('data-f')||1))/tot);
p.style.strokeDasharray=p._l+' '+p._l;p.style.strokeDashoffset=p._l;p.style.opacity=0;plan.push([p,t,dur]);t+=dur+gap})}
add(ink.filter(function(p){return p.classList.contains('tx')===false}),2900,8);var tScene=t;
add(ink.filter(function(p){return p.classList.contains('tx')}),1950,18);var tEnd=t;
d.classList.add('ready');d.querySelector('.in-tape').style.animationDuration=(tEnd+700)+'ms';
setTimeout(function(){d.classList.add('wash')},tScene-200);setTimeout(function(){d.classList.add('pen-off')},tEnd+100);setTimeout(go,tEnd+800);
var t0=performance.now(),i=0;function f(now){if(done)return;var e=now-t0;while(i<plan.length&&e>=plan[i][1]+plan[i][2]){plan[i][0].style.strokeDashoffset=0;plan[i][0].style.opacity=1;i++}
if(i<plan.length&&e>=plan[i][1]){var p=plan[i][0];p.style.opacity=1;var L=p._l*(e-plan[i][1])/plan[i][2];p.style.strokeDashoffset=p._l-L;var pt=p.getPointAtLength(L);pen.setAttribute('transform','translate('+pt.x.toFixed(1)+' '+pt.y.toFixed(1)+')')}
if(i<plan.length)requestAnimationFrame(f)}requestAnimationFrame(f)})();</script>'''


def intro_body():
    scene = '\n'.join('<path class="ink %s" data-f="%s" d="%s"/>' % (c, f, d) for d, f, c in SCENE)
    text = lettering('BUILD YOUR TOMORROW,', 200, 270, 2.25, 'l1') + '\n' + lettering('TODAY.', 200, 306, 2.25, 'l2')
    svg = ('<svg class="in-site" viewBox="0 0 400 340" width="400" height="340">\n' + WASH + '\n' + scene + '\n' + text +
           '\n<text class="in-co" x="200" y="253" text-anchor="middle">MTARISE CONSTRUCTION</text>\n' + PEN + '\n</svg>')
    return ('<div id="intro" aria-hidden="true"><div class="in-box">\n' + svg +
            '\n</div><div class="in-tape"></div><p class="in-skip">Click to skip</p></div>\n' + SCRIPT)
