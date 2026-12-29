// node make/look.mjs FILE OUT.html : a chart drawn as knitted stitches
import { readFileSync, writeFileSync } from 'node:fs'
const [f, out] = process.argv.slice(2), rows = readFileSync(f, 'utf8').trimEnd().split('\n')
let s = ''; const w = 8.6, h = w * 24 / 28
rows.forEach((r, y) => [...r].forEach((c, x) => s += `<path fill="${c === '#' ? '#f4ecdc' : '#1d3557'}" d="M${x * w} ${y * h}l${w / 2} ${h * .5}l${w / 2} ${-h * .5}v${h * .85}l${-w / 2} ${h * .55}l${-w / 2} ${-h * .55}z"/>`))
writeFileSync(out, `<body style="margin:0;background:#10203a"><svg width="${rows[0].length * w}" height="${rows.length * h + 4}">${s}</svg><pre style="color:#fff;font:7px/7px monospace">${rows.map((r, i) => r + ' ' + (rows.length - i)).join('\n')}`)
