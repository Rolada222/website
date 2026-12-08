# Excavator teardown 0.0.1

Interactive 3D explainer: a 20 t class excavator drawn in pen on blueprint paper, washed in colour, running a full dig
cycle (dig, curl, lift, swing, dump, return). Isolate parts, exploded view, sliders to drive it, auto tour.

Build: `TEARDOWN_OUT=~/teardown-builds/out node ~/vendor-skills/teardown/sims/build.mjs ./excavator`
-> `out/dist/excavator.html` (one offline file). Review stills: URL params `?still&t=3.6&view=side&focus=stickCyl&explode`,
`?intro=4` freezes the pen sketch.

Made by R.G.FORGE (discord channel 1554904443055509504). Uses the teardown skill's build tool (elvarofficial/teardown,
MIT) and three.js (MIT). Proportions are typical for a 20 t machine, illustrative, not one maker's model.
