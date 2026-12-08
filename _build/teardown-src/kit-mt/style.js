// R.G.FORGE | discord channel 1554904443055509504
// MT lesson engine styles (injected by lesson.js)
export const CSS = `
/* R.G.FORGE | discord channel 1554904443055509504
   MT lesson engine 0.0.1 - blueprint pen-sketch look (navy paper, white ink, orange wash) */
html,body{background:#14283B;overflow:hidden;height:100%;margin:0}
body{background-color:#14283B;
 background-image:linear-gradient(rgba(255,255,255,.06) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,.06) 1px,transparent 1px),linear-gradient(rgba(255,255,255,.025) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,.025) 1px,transparent 1px);
 background-size:120px 120px,120px 120px,24px 24px,24px 24px}
#app{position:absolute!important;inset:auto!important;left:0;top:0;width:1600px;height:900px;transform-origin:0 0;color:#F8F5EF;font-family:Inter,system-ui,sans-serif;-webkit-font-smoothing:antialiased}
#gl{position:absolute;inset:0;width:1600px;height:900px;touch-action:none;cursor:grab;display:block}
#gl.drag{cursor:grabbing}
.ui{position:absolute;inset:0;pointer-events:none;transition:opacity .8s}
.ui.off{opacity:0}
.ui .card,.ui button,.ui input,.ui .chip{pointer-events:auto}
.ttl{position:absolute;left:40px;top:30px;width:760px}
.ttl h1{margin:0;text-shadow:0 0 14px #14283B,0 0 4px #14283B;font-size:40px;line-height:1.05;font-weight:800;letter-spacing:-.01em}
.ttl p{margin:8px 0 0;text-shadow:0 0 10px #14283B,0 0 3px #14283B;font-size:16px;line-height:1.45;color:#B8C6D3;max-width:620px}
.card{position:absolute;background:rgba(17,35,52,.86);border:1px solid rgba(248,245,239,.28);padding:16px 18px}
.card::before,.card::after{content:"";position:absolute;width:10px;height:10px;border:1.5px solid #F0A66A}
.card::before{left:-1px;top:-1px;border-right:0;border-bottom:0}
.card::after{right:-1px;bottom:-1px;border-left:0;border-top:0}
.hd{font-size:11px;font-weight:700;letter-spacing:.14em;color:#8FA3B6;margin:0 0 10px}
.lcol{left:40px;top:150px;width:310px}
.rcol{left:1250px;top:150px;width:310px}
.kv{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-bottom:14px}
.kv div{border-left:1.5px solid rgba(248,245,239,.25);padding-left:9px}
.kv b{display:block;font-size:24px;font-weight:700;font-variant-numeric:tabular-nums;white-space:nowrap}
.kv span{font-size:12px;color:#B8C6D3}
.cyl{padding:9px 0;border-top:1px solid rgba(248,245,239,.14)}
.cyl .crow{display:flex;justify-content:space-between;align-items:baseline;gap:8px}
.cyl .nm{font-size:14px;font-weight:600}
.cyl .st{font-size:11px;font-weight:700;letter-spacing:.1em;color:#8FA3B6;white-space:nowrap}
.cyl.ext .st,.cyl.ret .st{color:#F0A66A}
.cyl .bar{height:6px;background:rgba(248,245,239,.12);margin:7px 0 5px;position:relative}
.cyl .bar i{position:absolute;left:0;top:0;bottom:0;background:#B8C6D3}
.cyl.ext .bar i,.cyl.ret .bar i{background:#F0A66A}
.cyl .meta{font-size:12px;color:#B8C6D3;font-variant-numeric:tabular-nums;display:flex;justify-content:space-between}
.drive{margin-top:12px;border-top:1px solid rgba(248,245,239,.14);padding-top:10px}
.sl{display:grid;grid-template-columns:62px 1fr 44px;align-items:center;gap:8px;font-size:13px;color:#B8C6D3;height:30px}
.sl em{font-style:normal;text-align:right;font-variant-numeric:tabular-nums;color:#F8F5EF}
input[type=range]{-webkit-appearance:none;appearance:none;width:100%;height:24px;background:transparent;cursor:pointer;margin:0}
input[type=range]::-webkit-slider-runnable-track{height:2px;background:rgba(248,245,239,.35)}
input[type=range]::-moz-range-track{height:2px;background:rgba(248,245,239,.35)}
input[type=range]::-webkit-slider-thumb{-webkit-appearance:none;width:14px;height:14px;margin-top:-6px;background:#14283B;border:2px solid #F0A66A;transform:rotate(45deg)}
input[type=range]::-moz-range-thumb{width:12px;height:12px;background:#14283B;border:2px solid #F0A66A;border-radius:0;transform:rotate(45deg)}
.grid2{display:grid;grid-template-columns:1fr 1fr;gap:6px}
.grid3{display:grid;grid-template-columns:1fr 1fr 1fr;gap:6px}
.ui button{font:600 13px Inter,sans-serif;color:#F8F5EF;background:transparent;border:1px solid rgba(248,245,239,.32);height:34px;padding:0 10px;cursor:pointer;text-align:left;white-space:nowrap}
.ui button:hover{border-color:#F8F5EF}
.ui button.on{background:#D87532;border-color:#D87532;color:#fff}
.ui button:focus-visible{outline:2px solid #F0A66A;outline-offset:2px}
.pinfo{margin:12px 0 14px;min-height:128px;font-size:14px;line-height:1.5;color:#DDE5EC}
.pinfo b{display:block;font-size:17px;color:#F8F5EF;margin-bottom:4px}
.pinfo .sp{display:block;margin-top:6px;font-size:12.5px;color:#F0A66A;font-variant-numeric:tabular-nums}
.sec{margin-top:12px}
.cycle{left:390px;top:792px;width:820px;padding:12px 14px}
.cycle .top{display:flex;align-items:center;gap:10px}
.cycle .ph{flex:1;display:grid;grid-template-columns:repeat(6,1fr);gap:4px}
.cycle .ph button{text-align:center;font-size:12px;letter-spacing:.08em;height:30px}
.cycle .play{width:84px;text-align:center}
.tape{height:10px;margin-top:9px;position:relative;background:repeating-linear-gradient(90deg,rgba(248,245,239,.55) 0 1px,transparent 1px 8.2px) top/100% 4px no-repeat,repeating-linear-gradient(90deg,rgba(248,245,239,.8) 0 1px,transparent 1px 41px) top/100% 8px no-repeat}
.tape i{position:absolute;left:0;top:0;height:10px;background:rgba(216,117,50,.55)}
.cycle .note{margin-top:6px;font-size:12px;color:#8FA3B6;display:flex;justify-content:space-between}
.tblock{position:absolute;left:1250px;top:792px;width:310px;display:grid;grid-template-columns:1.6fr 1fr;border:1.5px solid #F8F5EF;font-size:11px;background:rgba(17,35,52,.86)}
.tblock div{padding:5px 8px;border-left:1px solid rgba(248,245,239,.5);border-top:1px solid rgba(248,245,239,.5)}
.tblock div:nth-child(odd){border-left:0}.tblock div:nth-child(-n+2){border-top:0}
.tblock small{display:block;font-size:9px;letter-spacing:.12em;color:#8FA3B6}
.tblock b{font-weight:700;letter-spacing:.04em}
.chip{position:absolute;left:1250px;top:40px;display:flex;align-items:center;gap:8px;height:30px;padding:0 14px;border:1px solid rgba(248,245,239,.35);background:rgba(17,35,52,.9);font-size:12.5px;font-weight:600;white-space:nowrap;cursor:pointer}
.chip i{width:8px;height:8px;border-radius:50%;background:#F0A66A}
.chip.tour i{animation:blink 1.2s steps(2) infinite}
@keyframes blink{50%{opacity:.15}}
.lbl{position:absolute;left:0;top:0;font-size:13px;font-weight:700;padding:5px 9px;background:#F8F5EF;color:#14283B;white-space:nowrap;transform:translate(-50%,-100%);transition:opacity .3s}
.lbl.acc{background:#F0A66A}
svg.lead{position:absolute;inset:0;width:1600px;height:900px;pointer-events:none;overflow:visible}
.pen{position:absolute;left:0;top:0;width:46px;height:46px;pointer-events:none;transition:opacity .4s}
.sketchnote{position:absolute;left:800px;top:820px;transform:translateX(-50%);font-size:14px;letter-spacing:.16em;color:#B8C6D3;transition:opacity .5s;white-space:nowrap}
.turn{position:fixed;left:0;right:0;bottom:14px;text-align:center;font:600 13px Inter,sans-serif;color:#B8C6D3;display:none}
@media (orientation:portrait) and (max-width:820px){.turn{display:block}}
@media (prefers-reduced-motion:reduce){.chip.tour i{animation:none}}
/* 0.0.2 embed mode (?embed) for a website section: canvas fills the frame, side panels hidden, bar at the bottom */
.cycle .apart{display:none;width:auto;text-align:center}
html.embed,html.embed body{background-size:96px 96px,96px 96px,16px 16px,16px 16px}
html.embed #gl{touch-action:pan-y}
html.embed svg.lead{width:100%;height:100%}
html.embed .ttl,html.embed .lcol,html.embed .rcol,html.embed .tblock,html.embed .chip,html.embed .turn{display:none!important}
html.embed .cycle{left:10px;right:10px;top:auto;bottom:10px;width:auto;padding:8px 10px}
html.embed .cycle .apart{display:block}
html.embed .cycle .top{gap:6px}
html.embed .cycle .play{width:64px}
html.embed .cycle .ph{gap:3px}
html.embed .cycle .ph button{padding:0 2px;font-size:11px;letter-spacing:.04em}
html.embed .tape{margin-top:7px}
html.embed .sketchnote{left:50%;top:auto;bottom:24px;font-size:12px}
html.embed .lbl{font-size:12px;padding:4px 8px}
@media (max-width:620px){
 html.embed .cycle .top{flex-wrap:wrap}
 html.embed .cycle .ph{order:3;flex:1 1 100%}
 html.embed .cycle .play,html.embed .cycle .apart{flex:1;height:32px}
 html.embed .cycle .ph button{font-size:10px;height:28px}
 html.embed .cycle .note span:last-child{display:none}
}
`;
