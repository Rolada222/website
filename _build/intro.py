# R.G.FORGE | discord channel 1554904443055509504 | MTARISE website opening animation (2.1.0, owner 2026-12-06: "make it like writing" -> pen sketch)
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


def _lattice(x0, x1, y0, y1, step, vertical):
    out = []
    if vertical:  # mast: zigzag between x0 and x1 going up from y0 to y1
        y, left = y0, True
        while y - step >= y1:
            out.append('M%d %dL%d %d' % ((x0, y, x1, y - step) if left else (x1, y, x0, y - step)))
            y -= step
            left = not left
    else:
        x, low = x0, True
        while x + step <= x1:
            out.append('M%d %dL%d %d' % ((x, y1, x + step, y0) if low else (x, y0, x + step, y1)))
            x += step
            low = not low
    return ''.join(out)


SCENE = [  # (d, speed factor, extra class) in drawing order
    ('M8 230L392 230', 2.2, 'gr'),
    ('M88 230L88 222L272 222L272 230', 1.2, ''),
    ('M100 222L100 140L260 140L260 222', 1, ''),
    ('M84 230L84 128', 2, 'sc'), ('M94 230L94 128', 2, 'sc'),
    ('M84 196L100 196M84 164L100 164M84 132L100 132', 2.5, 'sc'),
    ('M100 212L260 212', 4, 'br'), ('M100 202L260 202', 4, 'br'), ('M100 192L260 192', 4, 'br'),
    ('M100 182L260 182', 4, 'br'), ('M100 172L260 172', 4, 'br'), ('M100 162L260 162', 4, 'br'), ('M100 152L260 152', 4, 'br'),
    ('M88 141L180 88L272 141L88 141', 1, ''),
    ('M222 112L222 96L236 96L236 120', 1, ''),
    ('M120 160L148 160L148 184L120 184L120 160', 1.3, ''), ('M212 160L240 160L240 184L212 184L212 160', 1.3, ''),
    ('M168 222L168 182L192 182L192 222', 1.1, ''),
    ('M326 230L326 44', 2.6, 'cr'), ('M338 230L338 44', 2.6, 'cr'),
    (_lattice(326, 338, 230, 56, 12, True), 6, 'cr'),
    ('M170 44L376 44', 2.6, 'cr'), ('M170 52L332 52M170 44L170 52', 2.6, 'cr'),
    (_lattice(180, 320, 44, 52, 10, False), 6, 'cr'),
    ('M332 44L332 26L176 44M332 26L376 44', 2.6, 'cr'),
    ('M360 52L376 52L376 64L360 64L360 52M318 52L340 52L340 64L318 64L318 52', 2, 'cr'),
    ('M180 52L180 74M176 74C176 80 184 80 184 74', 1.5, 'cr'),
    ('M60 230L60 140M54 230L66 230M54 140L66 140', 2, 'dm'),
]

WASH = '''<rect class="wsh w-slab" x="88" y="222" width="184" height="8"/>
<rect class="wsh w-wall" x="100" y="140" width="160" height="82"/>
<polygon class="wsh w-roof" points="88,141 180,88 272,141"/><polygon class="wsh w-roof" points="222,112 222,96 236,96 236,120"/>
<rect class="wsh w-win" x="120" y="160" width="28" height="24"/><rect class="wsh w-win" x="212" y="160" width="28" height="24"/>
<rect class="wsh w-door" x="168" y="182" width="24" height="40"/>
<rect class="wsh w-cw" x="360" y="52" width="16" height="12"/><rect class="wsh w-cab" x="318" y="52" width="22" height="12"/>'''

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
add(ink.filter(function(p){return p.classList.contains('tx')===false}),2700,25);var tScene=t;
add(ink.filter(function(p){return p.classList.contains('tx')}),2100,18);var tEnd=t;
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
