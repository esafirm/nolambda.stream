import { LAMBDA } from '@/lib/lambda-flight'

// The Night Owl colours from css/prism.css
const TOKEN_COLOR = {
  comment: 'rgb(150, 172, 172)',
  string: 'rgb(173, 219, 103)',
  keyword: 'rgb(127, 219, 202)',
  type: 'rgb(255, 203, 139)',
  number: 'rgb(247, 140, 108)',
  function: 'rgb(130, 170, 255)',
  operator: 'rgb(127, 219, 202)',
  punctuation: 'rgb(199, 146, 234)',
}
const PLAIN = '#e5e5e5'

// Good enough for all the languages in the posts, because nobody reads the code in the lambda
const TOKENS =
  /(?<comment>\/\/.*|#\s.*)|(?<string>"[^"\n]*"|'[^'\n]*'|`[^`\n]*`)|(?<keyword>\b(?:abstract|as|async|await|break|by|class|const|continue|data|do|docker|echo|else|enum|export|extends|for|from|fun|function|git|if|implements|import|in|infix|inline|interface|is|let|new|object|open|override|private|public|reified|return|sealed|static|sudo|suspend|this|throw|try|val|var|void|when|while)\b)|(?<type>\b[A-Z]\w*)|(?<number>\b\d+)|(?<function>\b\w+(?=[(<]))|(?<operator>->|=>|::|[=+])|(?<punctuation>[^\w\s])|\w+|\s+/g

// Every letter with its colour, without the spaces. The font only has Latin letters.
function lettersOf(code) {
  return Array.from(code.matchAll(TOKENS)).flatMap(({ 0: text, groups }) => {
    const kind = Object.keys(TOKEN_COLOR).find((name) => groups[name])
    const color = kind ? TOKEN_COLOR[kind] : PLAIN
    return Array.from(text.replace(/[^\x21-\x7e]/g, ''), (char) => ({ char, color }))
  })
}

// LAMBDA.path as short straight lines, for the commands it uses
function linesOf(path) {
  const lines = []
  let at
  const lineTo = (to) => {
    lines.push([at, to])
    at = to
  }
  for (const [, command, rest] of path.matchAll(/([A-Z])([^A-Z]*)/g)) {
    const n = rest.trim().split(/\s+/).map(Number)
    if (command === 'M') at = [n[0], n[1]]
    else if (command === 'H') lineTo([n[0], at[1]])
    else if (command === 'L') lineTo([n[0], n[1]])
    else if (command === 'Q') {
      const [x, y] = at
      for (let step = 1; step <= 8; step++) {
        const t = step / 8
        const mix = (a, b, c) => (1 - t) ** 2 * a + 2 * t * (1 - t) * b + t ** 2 * c
        lineTo([mix(x, n[0], n[2]), mix(y, n[1], n[3])])
      }
    } else throw new Error(`The lambda path uses ${command}, which linesOf does not know`)
  }
  return lines
}

// Wider than on the home page, because link previews are small
const STROKE = 24

const LINES = linesOf(LAMBDA.path)

function isInLambda(x, y) {
  if (y < 0 || y > LAMBDA.height) return false
  return LINES.some(([[x1, y1], [x2, y2]]) => {
    const [dx, dy] = [x2 - x1, y2 - y1]
    const along = ((x - x1) * dx + (y - y1) * dy) / (dx * dx + dy * dy)
    const t = Math.min(1, Math.max(0, along))
    return Math.hypot(x - x1 - t * dx, y - y1 - t * dy) <= STROKE / 2
  })
}

export const lambdaWidth = (height) => (height * LAMBDA.width) / LAMBDA.height

// A lambda written with the letters of `code`, repeated until it is full. With `cutout` the letters
// fill the box and leave the lambda empty. `lambda` is where it goes in the box.
export function CodeLambda({ code, width, height, lambda, size, cutout = false }) {
  const letters = lettersOf(code)
  const cellWidth = size * 0.6
  const cellHeight = size * 0.98
  const scale = LAMBDA.height / lambda.height

  // Letters next to each other with the same colour are drawn together
  const runs = []
  let used = 0
  for (let row = 0; row * cellHeight < height; row++) {
    let run = null
    for (let column = 0; column * cellWidth < width; column++) {
      const x = ((column + 0.5) * cellWidth - lambda.left) * scale
      const y = ((row + 0.5) * cellHeight - lambda.top) * scale
      if (isInLambda(x, y) === cutout) {
        run = null
        continue
      }
      const { char, color } = letters[used++ % letters.length]
      if (run?.color === color) run.text += char
      else {
        run = { text: char, color, left: column * cellWidth, top: row * cellHeight }
        runs.push(run)
      }
    }
  }

  return (
    <div style={{ display: 'flex', position: 'relative', width, height, overflow: 'hidden' }}>
      {runs.map(({ text, color, left, top }, index) => (
        <span
          key={index}
          style={{
            position: 'absolute',
            left,
            top,
            color,
            fontFamily: 'Plex Mono',
            fontWeight: 600,
            fontSize: size,
            lineHeight: 1,
            whiteSpace: 'pre',
          }}
        >
          {text}
        </span>
      ))}
    </div>
  )
}
