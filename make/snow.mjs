// Reads animals.txt, adds the ground, and lets it snow wherever a float would be too long.
// node make/snow.mjs [longest float] [seed] : writes make/chart.txt
import { readFileSync, writeFileSync } from 'node:fs'
const MAX = +(process.argv[2] || 7); let seed = +(process.argv[3] || 5)
const rnd = () => (seed = (seed * 48271) % 2147483647) / 2147483647
const read = n => readFileSync(new URL(n, import.meta.url), 'utf8').trimEnd().split('\n').map(r => [...r])
const top = read('animals.txt'), W = top[0].length, rep = s => [...s.repeat(W / s.length)]
const ground = ['########', '#####..#', '####...#', '#####..#', '#..#####', '...#####', '#..#####', '########', '#.#.#.#.'].map(rep)
const g = [...top, ...ground], art = g.map(r => r.slice()), H = g.length, m = x => (x + W) % W
const runs = r => { const out = []; let s = 0; while (s < W && r[s] === r[m(s - 1)]) s++
  if (s === W) return []                       // one colour all the way round has no floats
  for (let i = 0; i < W;) { let n = 1; while (r[m(s + i + n)] === r[m(s + i)] && i + n < W) n++; out.push([m(s + i), n, r[m(s + i)]]); i += n } return out }
for (let y = 0; y < top.length; y++) {
  if (!g[y].includes('#')) g[y][Math.floor(rnd() * W)] = '#'
  for (let k = 0; k < 999; k++) {
    const long = runs(g[y]).find(r => r[1] > MAX); if (!long) break
    const [s, n, c] = long, d = c === '#' ? '.' : '#'; let best, bs = 1e9
    for (let i = 1; i < n - 1; i++) { const x = m(s + i); let cost = rnd() * 3
      const parts = Math.ceil((n + 1) / (MAX + 1)); cost += 6 * Math.min(...Array.from({ length: parts - 1 }, (_, j) => Math.abs(i - (j + 1) * (n + 1) / parts + 1))) / MAX
      if (i > MAX && n - 1 - i > MAX && n - 1 - i < MAX + 3) cost += 4
      for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) { const q = g[y + dy]?.[m(x + dx)]; if (q === d && (dx || dy)) cost += [0, 14, 5, 0, 3][Math.abs(dx) + Math.abs(dy)] * (art[y + dy][m(x + dx)] === d ? 1.6 : 1) }
      if (cost < bs) { bs = cost; best = x } }
    g[y][best] = d } }
g.forEach((r, y) => runs(r).filter(q => q[1] > MAX).forEach(q => console.log('long float: round', H - y, q)))
writeFileSync(new URL('chart.txt', import.meta.url), g.map(r => r.join('')).join('\n') + '\n')
console.log(W, 'stitches', H, 'rounds')
