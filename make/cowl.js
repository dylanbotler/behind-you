// The cowl, drawn stitch by stitch. rows: top round first; '.' night, '#' snow, 'f' fox, 'b' beak.
export const RIB = 8, S = 12, T = S * 24 / 28
const YARN = { night: ['#243a5e', '#16263f'], snow: ['#f4efe2', '#c9c0ab'], fox: ['#dd6b20', '#a34a10'], beak: ['#eda12f', '#b5741a'] }

export function knit(rows, orange) {
  const W = rows[0].length, H = rows.length + 2 + 2 * RIB
  const c = document.createElement('canvas'); c.width = W * S; c.height = Math.round(H * T)
  const g = c.getContext('2d')
  g.fillStyle = YARN.night[1]; g.fillRect(0, 0, c.width, c.height)
  for (let r = 0; r < H; r++) for (let x = 0; x < W; x++) {
    const k = r - RIB - 1, ch = k >= 0 && k < rows.length ? rows[k][x] : '.'
    const [light, dark] = YARN[ch === '.' ? 'night' : orange && ch === 'f' ? 'fox' : orange && ch === 'b' ? 'beak' : 'snow']
    const px = x * S, py = r * T
    if ((r < RIB || r >= H - RIB) && x % 4 > 1) {   // the purl stitches of the ribbing
      g.fillStyle = '#1b2d4b'; g.beginPath(); g.ellipse(px + S / 2, py + T / 2, S * .46, T * .27, 0, 0, 7); g.fill(); continue
    }
    if (ch !== '.') { g.fillStyle = dark; g.fillRect(px, py, S, T) }
    g.fillStyle = light
    for (const s of [-1, 1]) { g.beginPath(); g.ellipse(px + S / 2 + s * S * .235, py + T * .5, S * .2, T * .66, s * .42, 0, 7); g.fill() }
  }
  return c
}

// Draw it as a loop, squashed the way a cowl sits, with the given stitch facing you.
const FLAT = .42, arc = [0]          // arc[i]: how far round the oval, from the front, after i/500 of a quarter turn
for (let i = 1; i <= 500; i++) { const t = (i - .5) / 500 * Math.PI / 2; arc.push(arc[i - 1] + Math.hypot(Math.cos(t), FLAT * Math.sin(t)) * Math.PI / 1000) }
export const ROUND = 4 * arc[500]    // once round, if the oval is 2 wide
export function loop(canvas, cloth, facing, ratio = 1) {
  const g = canvas.getContext('2d'), CW = canvas.width, CH = canvas.height, n = cloth.width
  const R = CW * .49, tall = ROUND * R * cloth.height / n, dip = R * .1
  const top = (CH - tall) / 2, mid = CW / 2, step = Math.max(1, Math.round(ratio))
  g.clearRect(0, 0, CW, CH)
  for (const back of [true, false]) for (let x = -Math.floor(R); x < R; x += step) {
    const t = Math.asin(x / R), cos = Math.cos(t), far = arc[Math.round(Math.abs(t) / Math.PI * 1000)] * Math.sign(t)
    const u = (((facing + .5) * S + (back ? ROUND / 2 - far : far) / ROUND * n) % n + n) % n
    const y = top + (back ? -dip : dip) * cos, lit = cos / Math.hypot(FLAT * x / R, cos)
    g.drawImage(cloth, Math.min(n - 1, Math.floor(u)), 0, 1, cloth.height, mid + x, y, step, tall)
    g.fillStyle = back ? 'rgba(12,20,36,.78)' : `rgba(8,14,28,${(.62 * (1 - lit) + .1 * (1 - cos)).toFixed(3)})`
    g.fillRect(mid + x, y, step, tall)
  }
}
