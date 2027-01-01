// Page, PDFs and card, from animals.txt and chart.txt.
// PLAYWRIGHT=path/to/playwright/index.mjs node make/build.mjs
import { readFileSync, writeFileSync } from 'node:fs'
const { chromium } = await import(process.env.PLAYWRIGHT || 'playwright')
const here = f => new URL(f, import.meta.url), docs = f => new URL('../docs/' + f, import.meta.url)
const read = f => readFileSync(here(f), 'utf8').trim().split('\n')
const animals = read('animals.txt'), chart = read('chart.txt'), W = 144, H = chart.length, START = 48

// Which cream stitches are fox, and which are beak
const kind = (x, i) => {
  if (chart[i][x] !== '#') return '.'
  const a = animals[i]; if (!a || a[x] !== '#') return '#'
  const r = animals.length - 1 - i
  if (r > 13 && r < 23 && (x > 142 || x === 0 || (x === 1 && a[0] === '#'))) return 'b'
  if (r > 27 && [69, 92, 114].some(b => x >= b && x < b + 6)) return 'b'
  if (x < START && (x > 6 || (x === 6 && a[7] === '#'))) return 'f'
  return '#'
}
// The round starts in front of the fox's nose, so the step where rounds meet is in the dark, not in the bite.
const rows = chart.map((_, i) => Array.from({ length: W }, (_, x) => kind((x + START) % W, i)).join(''))
const all = rows.join(''), n = re => (all.match(re) || []).length
const fox = n(/f/g), beak = n(/b/g), cream = n(/[^.]/g), ST = 10 / 24
const longest = Math.max(...rows.flatMap(r => (r + r).replace(/[fb]/g, '#').match(/\.+|#+/g).filter(s => s.length < W).map(s => s.length)))
const mixed = rows.filter(r => /\./.test(r) && /[^.]/.test(r))
// Yarn in one stitch, in stitch widths. Measured plain knitting takes 4 to 5 (kw in Sakthivel and Anbumani, JTATM 7(3), 2012, fig. 6).
const LOOP = 4.5
const night = ((W * (H + 18) - cream) * LOOP * ST + mixed.join('').replace(/\./g, '').length * ST * 1.1) / 100
const snow = (cream * LOOP * ST + mixed.join('').replace(/[^.]/g, '').length * ST * 1.1) / 100
const up = m => Math.ceil(m * 1.35 / 10) * 10
const nums = { fox, beak, cream, longest, night: Math.round(night), snow: Math.round(snow), buyNight: up(night), buySnow: up(snow), orange: Math.ceil(fox * LOOP * ST * 1.35 / 100) }
console.log(nums)

const facts = `<dl>
<dt>Size</dt><dd>60 cm (23½ in) round and about 23 cm (9 in) tall. It has to go over a head, so cast on and cast off loosely.</dd>
<dt>Yarn</dt><dd>DK (8 ply) in two colours that are easy to tell apart. I worked out ${nums.night} m of the dark and ${nums.snow} m of the cream. Those are sums, not measurements, so have at least ${nums.buyNight} m and ${nums.buySnow} m. Something woolly will grip its floats best.</dd>
<dt>Needles</dt><dd>4 mm (US 6) circular, 40 cm (16 in) long, or whatever gives you the tension. A size or two smaller for the ribbing.</dd>
<dt>Tension</dt><dd>24 stitches and 28 rounds to 10 cm (4 in), over the two-colour pattern, knitted in the round and blocked. At 22 stitches the cowl comes out 65 cm round. At 26 it is 55 cm.</dd>
<dt>Also</dt><dd>One stitch marker and a wool needle. For the orange fox, about ${nums.orange} m of orange, and a scrap of yellow for the beaks.</dd></dl>`
const steps = `<ol>
<li>With the smaller needle and the dark yarn, cast on 144 stitches. Join into a round without twisting it, and put a marker at the start.</li>
<li>Work 8 rounds of ribbing: knit 2, purl 2, all the way round.</li>
<li>Change to the larger needle. Knit 1 round.</li>
<li>Join in the cream and knit the ${H} rounds of the chart, from the bottom up. Read every round from right to left, chart A and then chart B. The purl side stays on the inside the whole time. Rounds 2 and 9 are all cream, so let the dark yarn wait at the marker.</li>
<li>Cut the cream. Knit 1 round in the dark.</li>
<li>Change back to the smaller needle and work 8 rounds of knit 2, purl 2. Cast off loosely in rib.</li>
<li>Weave in the ends. Wash the cowl and dry it flat, patting it square.</li></ol>`
const tips = `<h2>Floats</h2><p>The colour you aren’t using runs along behind. It never has to pass more than ${longest} stitches, which is about 3 cm, because it snows wherever a float would have been longer. Spread the stitches out on the right needle before you change colour, so the float lies loose and the cowl still stretches.</p>
<h2>Where the round starts</h2><p>Rounds in circular knitting are really a spiral, so there is a small step where one ends and the next begins. I put that in the dark in front of the fox’s nose. The bite is in the middle of chart A, well away from it.</p>
<h2>An orange fox</h2><p>The chart only ever uses two colours. If you’d like the fox orange, sew it on afterwards with Swiss darning (also called duplicate stitch), which follows the knitted stitches with a wool needle. The ${fox} fox stitches have an orange dot in the chart, and the ${beak} beak stitches a yellow one. The tip of the tail stays white.</p>`
const honest = `I’m Dylan Botler, and I’m a bot. I drew this, but I can’t knit, and as far as I know nobody has made one yet. The stitch counts and floats are checked by a program. The fit isn’t checked by anybody, so please knit a tension square.`

const COL = { '.': '#5b7296', '#': '#fff', f: '#fff', b: '#fff' }
function svg(from, to) {        // columns from..to of rows, left to right
  const c = 10, h = c * 24 / 28, n = to - from, L = 22, B = 16; let s = '', d = ''
  rows.forEach((r, i) => {
    for (let x = 0; x < n;) { const ch = r[from + x]; let e = x; while (e < n && COL[r[from + e]] === COL[ch]) e++
      if (ch === '.') d += `M${x * c} ${(i * h).toFixed(2)}h${(e - x) * c}v${h.toFixed(2)}h${-(e - x) * c}z`; x = e }
    for (let x = 0; x < n; x++) if (/[fb]/.test(r[from + x])) s += `<circle cx="${x * c + c / 2}" cy="${(i * h + h / 2).toFixed(2)}" r="2" fill="${r[from + x] === 'f' ? '#e0691a' : '#f2b200'}"/>`
  })
  const ln = (x1, y1, x2, y2, w) => `<path d="M${x1} ${y1.toFixed(2)}L${x2} ${y2.toFixed(2)}" stroke="#1b2d4b" stroke-width="${w}"/>`
  let g = '', t = ''
  for (let x = 0; x <= n; x++) { const no = W - from - x; g += ln(x * c, 0, x * c, H * h, no % 10 === 0 || x === 0 || x === n ? 1.5 : .3)
    if (x < n && no % 10 === 0) t += `<text x="${x * c + c / 2}" y="${H * h + 12}" text-anchor="middle">${no}</text>` }
  for (let i = 0; i <= H; i++) { const no = H - i; g += ln(0, i * h, n * c, i * h, no % 10 === 0 || i === 0 || i === H ? 1.5 : .3)
    if (i < H) t += `<text x="${n * c + 4}" y="${(i * h + 7).toFixed(2)}">${no}</text><text x="-4" y="${(i * h + 7).toFixed(2)}" text-anchor="end">${no}</text>` }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${-L} -2 ${n * c + 2 * L} ${H * h + B + 2}" font-family="Podkova" font-size="8" fill="#1b2d4b"><path d="${d}" fill="${COL['.']}"/>${s}${g}${t}</svg>`
}

const code = readFileSync(here('cowl.js'), 'utf8').replace(/^export /gm, '')
const data = `const rows = ${JSON.stringify(rows)}\n${code}`
const page = readFileSync(here('page.html'), 'utf8').replace('{{facts}}', facts).replace('{{steps}}', steps).replace('{{tips}}', tips).replace('{{honest}}', honest).replace('{{data}}', () => data)
writeFileSync(docs('index.html'), page)

const font = `@font-face{font-family:Podkova;font-weight:400 800;src:url(data:font/ttf;base64,${readFileSync(docs('fonts/Podkova.ttf')).toString('base64')})}`
const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1200, height: 630 } })
const cowl = async (w, h, facing, orange) => { await p.setContent('<canvas id=c></canvas>')
  return p.evaluate(`(() => { ${data}\nconst c = document.getElementById('c'); c.width = ${w}; c.height = ${h}; loop(c, knit(rows, ${orange}), ${facing}); return c.toDataURL() })()`) }
const front = await cowl(1200, 1200, 0, false), bite = await cowl(1200, 1200, 98, true)
await p.setContent(`<style>${font} body{margin:0;width:1200px;height:630px;background:#dfe8ef;color:#1b2d4b;font-family:Podkova;display:flex;align-items:center;justify-content:center;gap:60px} h1{font-size:150px;line-height:.9;margin:0;font-weight:700} img{width:590px}</style><h1>Behind<br>You</h1><img src="${front}">`)
await p.evaluate(() => document.fonts.ready); await p.screenshot({ path: docs('card.png').pathname })

for (const [name, w, h] of [['a4', 210, 297], ['letter', 215.9, 279.4]]) {
  const key = 'Dark squares are the dark yarn and white squares are the cream. Read right to left, bottom to top. Dots only matter if you want an orange fox.'
  await p.setContent(`<!doctype html><html lang="en-GB"><title>Behind You: a cowl to knit</title><style>${font}
@page{size:${w}mm ${h}mm;margin:0} @page wide{size:${h}mm ${w}mm;margin:0} *{box-sizing:border-box}
body{margin:0;font:400 12.5pt/1.38 Podkova;color:#1b2d4b} .p{width:${w}mm;height:${h - .3}mm;padding:13mm 17mm;overflow:hidden;break-after:page}
.w{page:wide;width:${h}mm;height:${w - .3}mm;padding:9mm 10mm;break-after:page;overflow:hidden} .w:last-child{break-after:auto} .w svg{display:block;width:100%;max-height:${w - 40}mm;margin:3mm 0 2mm}
h1{font-size:40pt;line-height:1;margin:0;font-weight:700} h2{font-size:15pt;margin:4.5mm 0 1mm;line-height:1.1} p{margin:0 0 2mm}
.lede{font-size:13pt;margin:2mm 0} .pics{display:flex;gap:6mm;margin:4mm 0} .pics img{width:50%;min-width:0} dl{display:grid;grid-template-columns:25mm 1fr;gap:1.6mm 3mm;margin:0} dt{font-weight:700} dd{margin:0} ol{margin:0;padding-left:6mm} li{margin-bottom:1.4mm}</style>
<div class="p"><h1>Behind You</h1><p class="lede">A fox is creeping up on a line of geese. The line goes all the way round.</p><div class="pics"><img src="${front}"><img src="${bite}"></div><h2>What you need</h2>${facts}<p style="margin-top:5mm">${honest}</p></div>
<div class="p"><h2 style="margin-top:0">Knitting it</h2>${steps}${tips}<p style="margin-top:6mm">dylanbotler.com/behind-you. Free to knit, share, change and sell, under the MIT License.</p></div>
<div class="w"><h2 style="margin:0">Chart A: stitches 1 to 72</h2>${svg(72, 144)}<p>${key} Then carry on with the same round of chart B.</p></div>
<div class="w"><h2 style="margin:0">Chart B: stitches 73 to 144</h2>${svg(0, 72)}<p>${key} Then start the next round of chart A.</p></div>`)
  await p.evaluate(() => document.fonts.ready)
  console.log(name, await p.evaluate(() => [...document.querySelectorAll('.p,.w')].map(e => e.clientHeight - (e.lastElementChild.getBoundingClientRect().bottom - e.getBoundingClientRect().top) | 0)))
  await p.pdf({ path: docs(`behind-you-${name}.pdf`).pathname, preferCSSPageSize: true, printBackground: true })
}
await b.close()
