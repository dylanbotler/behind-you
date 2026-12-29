// Draws the animals as smooth shapes and samples them once per stitch.
// Units are stitch widths; y goes up from the snow. Writes make/animals.txt.
import { writeFileSync } from 'node:fs'
export const W = 144, H = 38, RH = 24 / 28   // 24 stitches and 28 rounds to 10 cm
const grid = Array.from({ length: H }, () => Array(W).fill('.'))   // grid[0] is the lowest round
const curve = (p, closed = true) => {
  const out = [], n = p.length, at = i => closed ? p[(i + n) % n] : p[Math.max(0, Math.min(n - 1, i))]
  for (let i = 0; i < (closed ? n : n - 1); i++) for (let s = 0; s < 10; s++) {
    const t = s / 10, a = at(i - 1), b = at(i), c = at(i + 1), d = at(i + 2)
    out.push([0, 1].map(k => b[k] + .5 * t * (c[k] - a[k] + t * (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k] + t * (3 * (b[k] - c[k]) + d[k] - a[k])))))
  }
  if (!closed) out.push(p[n - 1])
  return out
}
const inside = (q, x, y) => { let r = false; for (let i = 0, j = q.length - 1; i < q.length; j = i++) if ((q[i][1] > y) !== (q[j][1] > y) && x < (q[j][0] - q[i][0]) * (y - q[i][1]) / (q[j][1] - q[i][1]) + q[i][0]) r = !r; return r }
const put = (x, r, c) => { if (r >= 0 && r < H) grid[r][((x % W) + W) % W] = c }
const fill = (ox, pts, c = '#', smooth = true) => { const q = smooth ? curve(pts) : pts
  for (let r = 0; r < H; r++) for (let x = -5; x < 55; x++) { let k = 0
    for (const dx of [.2, .5, .8]) for (const dy of [.2, .5, .8]) k += inside(q, x + dx, (r + dy) * RH)
    if (k >= 5) put(ox + x, r, c) } }
const line = (ox, pts, c = '.') => { const q = curve(pts, false)
  for (let i = 0; i + 1 < q.length; i++) for (let t = 0; t < 1; t += .1) put(ox + Math.floor(q[i][0] + t * (q[i + 1][0] - q[i][0])), Math.floor((q[i][1] + t * (q[i + 1][1] - q[i][1])) / RH), c) }
const dot = (ox, x, y, c = '.') => put(ox + Math.floor(x), Math.floor(y / RH), c)

const legs = (o, step) => { for (const [x, d] of step ? [[8, -2], [12, 2]] : [[9, 0], [13, 0]]) {
  line(o, [[x + .5, 7], [x + d * .5 + .5, 3.5], [x + d + .5, .3]], '#'); line(o, [[x + d + .5, .3], [x + d + 2.5, .3]], '#') } }
const wing = o => { line(o, [[3.5, 13], [7, 10.3], [11.5, 9.6], [14.5, 11.5], [14.5, 14]]); line(o, [[6.5, 13.5], [9, 12.5], [11.5, 12.6]]) }
function goose(o, step, up = 0) {
  fill(o, [[-.5, 16], [4, 15.3], [9, 16], [13.3, 16.6], [15, 20], [15.2, 25], [16.5, 28 + up], [19, 28.6 + up], [20.6, 27 + up], [19.6, 25.2 + up], [18.6, 23.5], [18.8, 19], [19.4, 13], [17, 8], [12, 6], [6, 7], [2, 11]])
  fill(o, [[20, 27.9 + up], [23.6, 26.3 + up * 2], [19.8, 25.4 + up]], '#', false)
  dot(o, 18.5, 27.3 + up); wing(o); legs(o, step) }
function front(o) {
  fill(o, [[-.5, 15.5], [4, 15], [9, 16], [14, 16.5], [18, 18], [22, 19.6], [25, 18.6], [26, 16.6], [24, 15.2], [21.5, 16], [19.5, 13], [17, 8], [12, 6], [6, 7], [2, 11]])
  fill(o, [[25, 18.4], [30, 17.6], [25, 16.7]], '#', false); fill(o, [[24.5, 16.6], [28.6, 12.6], [23.6, 14.8]], '#', false)
  dot(o, 23.5, 17.8); wing(o); legs(o, true) }
function fox(o) {
  // tail
  fill(o, [[0, 14.6], [3, 17.6], [9, 18.4], [14, 15.6], [19, 13], [18, 10.4], [13, 10.4], [7, 11], [2.5, 12.4]])
  line(o, [[6, 18.6], [4.6, 16.4], [6.4, 14.4], [5, 11]])
  // body
  fill(o, [[16, 12], [20, 15], [26, 14], [31, 15.4], [35, 15.6], [37, 11], [33, 7.6], [28, 8], [23, 8], [19, 6.8], [16, 9]])
  // far legs, near legs
  line(o, [[23, 8], [25, 4], [23.5, .3], [25.5, .3]], '#'); line(o, [[31.5, 8], [30.5, 4], [28.5, .3], [30.5, .3]], '#')
  fill(o, [[16, 10], [22, 10], [20.5, 5.5], [18.4, 3.2], [18.2, 1.5], [20, 0], [15.6, 0], [15.6, 3], [17, 5.6]])
  fill(o, [[32.5, 9], [36.6, 9], [36.8, 6], [39.4, 4.6], [39.8, 2.6], [38, 3], [35, 4], [33.4, 5.8]])
  line(o, [[21, 12.6], [22.6, 10.6], [21.6, 7.6]])
  // head
  fill(o, [[32.6, 13], [34, 17.4], [37.6, 18.8], [41, 17.4], [44, 14.4], [47.2, 12.6], [46.6, 11.2], [42, 10], [37, 8.6], [33.6, 10]])
  line(o, [[33.4, 17.4], [32.2, 13.4], [34, 9.4], [36.4, 8]])
  fill(o, [[33.6, 16.5], [33.4, 24.6], [38.4, 18.4]], '#', false); fill(o, [[38.2, 18], [41.6, 24.6], [42.4, 16.4]], '#', false)
  dot(o, 39.4, 15.9); dot(o, 40.4, 15); dot(o, 41.4, 15); line(o, [[43, 11.6], [45, 11.8]]) }
fox(1); goose(49, false); goose(72, true, .6); goose(94, false); front(117)
// The fox's head, placed by hand. Its top line is round 28, its left edge stitch 33.
const head = `
...............
...............
...............
..#.....#......
..##...##......
..##...##......
..###.###......
..#######......
.#########.....
.##########....
.#####..####...
.######..#####.
.#############.
.###.########..
..####..####...
...######......
....###........`.trim().split('\n')
head.forEach((l, i) => [...l].forEach((c, x) => put(33 + x, 27 - i, c)))
writeFileSync(new URL('animals.txt', import.meta.url), grid.slice().reverse().map(r => r.join('')).join('\n') + '\n')
