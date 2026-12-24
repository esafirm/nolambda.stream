// The code leaves its panel, pours into a lambda as tall as the screen, cannot hold it, and goes
// back to where it was. Every glyph on the way is one that is really in the code.

// Drawn here, because the site's fonts have no Greek
export const LAMBDA = {
  width: 100,
  height: 140,
  stroke: 19,
  path: 'M4 10H15Q28 10 33 24L84 152M48.5 62L13 152',
}

const GLYPH_FLIGHT = 850
const FORM_SPREAD = 500
const FORM = GLYPH_FLIGHT + FORM_SPREAD
const HOLD = 1700
const TREMBLE = 500
const RETURN_FLIGHT = 1000
const FALL_SPREAD = 350
const UNDO = RETURN_FLIGHT + FALL_SPREAD
const PANEL = 600
const GRAVITY = 0.0032

// The size of the letters in the lambda sets how many it takes. Fewer than this is hard to read.
const MIN_CELLS = 620
const CAPTION_SPACE = 88

const clamp = (value) => Math.min(1, Math.max(0, value))
const mix = (from, to, amount) => from + (to - from) * amount
const easeInOut = (t) => (t < 0.5 ? 4 * t ** 3 : 1 - (2 - 2 * t) ** 3 / 2)

function readGlyphs(code, ascent) {
  const glyphs = []
  const range = document.createRange()
  const walker = document.createTreeWalker(code, NodeFilter.SHOW_TEXT)
  while (walker.nextNode()) {
    const node = walker.currentNode
    const { color } = getComputedStyle(node.parentElement)
    Array.from(node.data).forEach((char, index) => {
      if (!char.trim()) return
      range.setStart(node, index)
      range.setEnd(node, index + 1)
      const { left, top } = range.getBoundingClientRect()
      glyphs.push({ char, color, homeX: left, homeY: top + ascent })
    })
  }
  return glyphs
}

// Rows of cells that are inside the lambda, in reading order
function lambdaCells(ctx, box, minCells) {
  const shape = new Path2D(LAMBDA.path)
  const scale = box.height / LAMBDA.height
  const cellsOf = (size) => {
    const width = size * 0.6
    const height = size * 0.95
    const cells = []
    for (let y = 0; y + height <= box.height; y += height) {
      for (let x = 0; x + width <= box.width; x += width) {
        if (ctx.isPointInStroke(shape, (x + width / 2) / scale, (y + height / 2) / scale)) {
          cells.push({ x: box.left + x, y: box.top + y + height * 0.8, size })
        }
      }
    }
    return cells
  }

  ctx.save()
  ctx.setTransform(1, 0, 0, 1, 0, 0)
  ctx.lineWidth = LAMBDA.stroke
  let size = box.height / 12
  let cells = cellsOf(size)
  while (cells.length < minCells) {
    size *= 0.96
    cells = cellsOf(size)
  }
  ctx.restore()
  return cells
}

// `overlay` covers the screen and holds `canvas`. `onPhase` gets 'formed', 'undoing' and 'done'.
// Returns a function that stops it without a trace.
export function flyToLambda({ overlay, canvas, code, pane, onPhase }) {
  const ctx = canvas.getContext('2d')
  const { width, height } = overlay.getBoundingClientRect()
  const ratio = Math.min(window.devicePixelRatio || 1, 2)
  canvas.width = width * ratio
  canvas.height = height * ratio

  const { fontSize, fontFamily } = getComputedStyle(code)
  const codeSize = parseFloat(fontSize)
  const font = `${fontSize} ${fontFamily}`
  ctx.font = font
  const source = readGlyphs(code, ctx.measureText('M').fontBoundingBoxAscent)

  const lambdaHeight = Math.min(
    (height - CAPTION_SPACE) * 0.84,
    (width * 0.94 * LAMBDA.height) / LAMBDA.width
  )
  const lambdaWidth = (lambdaHeight * LAMBDA.width) / LAMBDA.height
  const box = {
    left: (width - lambdaWidth) / 2,
    top: (height - lambdaHeight - CAPTION_SPACE) / 2,
    width: lambdaWidth,
    height: lambdaHeight,
  }
  overlay.style.setProperty('--caption-top', `${box.top + box.height + 24}px`)

  // The lambda takes more letters than the program has, so it repeats, still in reading order
  const cells = lambdaCells(ctx, box, Math.max(MIN_CELLS, source.length))
  const glyphs = cells.map((cell, index) => ({
    ...source[index % source.length],
    cell,
    formDelay: Math.random() * FORM_SPREAD,
    // The feet give way first
    fallDelay: (1 - (cell.y - box.top) / box.height) * FALL_SPREAD * 0.8 + Math.random() * 70,
    bend: (Math.random() - 0.5) * 160,
    drift: (Math.random() - 0.5) * 0.12,
  }))

  const paneRect = pane.getBoundingClientRect()
  const ground = getComputedStyle(pane).backgroundColor
  const scrollY = window.scrollY
  let phase = 'forming'
  let since = performance.now()
  let open = 0
  let openAtUndo = 1
  let frame

  const enter = (next, now) => {
    phase = next
    since = now
    onPhase(next)
  }

  const undo = (now = performance.now()) => {
    if (phase === 'undoing' || phase === 'done') return
    glyphs.forEach((glyph) => {
      glyph.fromX = glyph.x
      glyph.fromY = glyph.y
      glyph.fromSize = glyph.size
    })
    openAtUndo = open
    navigator.vibrate?.([20, 40, 60])
    enter('undoing', now)
  }

  const place = (glyph, elapsed, scrolled) => {
    const homeY = glyph.homeY - scrolled
    if (phase === 'forming') {
      const t = easeInOut(clamp((elapsed - glyph.formDelay) / GLYPH_FLIGHT))
      const bend = Math.sin(Math.PI * t) * glyph.bend
      glyph.x = mix(glyph.homeX, glyph.cell.x, t) + bend
      glyph.y = mix(homeY, glyph.cell.y, t) + bend / 2
      glyph.size = mix(codeSize, glyph.cell.size, t)
    } else if (phase === 'formed') {
      const shake = clamp((elapsed - HOLD + TREMBLE) / TREMBLE) * 5
      glyph.x = glyph.cell.x + (Math.random() - 0.5) * shake
      glyph.y = glyph.cell.y + (Math.random() - 0.5) * shake
      glyph.size = glyph.cell.size
    } else {
      const falling = Math.max(0, elapsed - glyph.fallDelay)
      const t = easeInOut(clamp((falling - 150) / (RETURN_FLIGHT - 150)))
      glyph.x = mix(glyph.fromX + falling * glyph.drift, glyph.homeX, t)
      glyph.y = mix(glyph.fromY + (GRAVITY * falling ** 2) / 2, homeY, t)
      glyph.size = mix(glyph.fromSize, codeSize, t)
    }
  }

  const draw = (now) => {
    let elapsed = Math.max(0, now - since)
    if (phase === 'forming' && elapsed >= FORM) {
      enter('formed', now)
      elapsed = 0
    } else if (phase === 'formed' && elapsed >= HOLD) {
      undo(now)
      elapsed = 0
    } else if (phase === 'undoing' && elapsed >= UNDO) {
      stop()
      enter('done', now)
      return
    }

    if (phase === 'forming') open = easeInOut(clamp(elapsed / PANEL))
    if (phase === 'undoing') {
      open = openAtUndo * (1 - easeInOut(clamp((elapsed - UNDO + PANEL) / PANEL)))
    }

    // The page can still scroll under it, and the code moves with the page
    const scrolled = window.scrollY - scrollY
    const left = mix(paneRect.left, 0, open)
    const top = mix(paneRect.top - scrolled, 0, open)
    const right = mix(paneRect.right, width, open)
    const bottom = mix(paneRect.bottom - scrolled, height, open)

    ctx.setTransform(ratio, 0, 0, ratio, 0, 0)
    ctx.clearRect(0, 0, width, height)
    ctx.save()
    ctx.beginPath()
    ctx.rect(left, top, right - left, bottom - top)
    ctx.clip()
    ctx.fillStyle = ground
    ctx.fillRect(left, top, right - left, bottom - top)
    ctx.font = font
    glyphs.forEach((glyph) => {
      place(glyph, elapsed, scrolled)
      const scale = (glyph.size / codeSize) * ratio
      ctx.setTransform(scale, 0, 0, scale, glyph.x * ratio, glyph.y * ratio)
      ctx.fillStyle = glyph.color
      ctx.fillText(glyph.char, 0, 0)
    })
    ctx.restore()
    frame = requestAnimationFrame(draw)
  }

  const onPointerDown = () => undo()
  const onKeyDown = ({ key }) => key === 'Escape' && undo()
  // Everything here was measured for the old size
  const onResize = () => {
    stop()
    enter('done', performance.now())
  }
  const stop = () => {
    cancelAnimationFrame(frame)
    window.removeEventListener('pointerdown', onPointerDown)
    window.removeEventListener('keydown', onKeyDown)
    window.removeEventListener('resize', onResize)
  }

  window.addEventListener('pointerdown', onPointerDown)
  window.addEventListener('keydown', onKeyDown)
  window.addEventListener('resize', onResize)
  draw(since)
  return stop
}
