import fs from 'fs'
import siteMetadata from '@/data/siteMetadata'
import { LONG, PROGRAM, TYPE_SLOT } from '@/lib/long-way-program'
import { PROVINCE_MAP } from '@/lib/province-map'
import { splitSeries } from '@/lib/series'
import formatDate from '@/lib/utils/formatDate'
import { CodeLambda, lambdaWidth } from './code-lambda'

export const WIDTH = 1200
export const HEIGHT = 630
const PADDING = 64
const INNER = WIDTH - PADDING * 2

// The neutral and teal colours from the Tailwind config
const GRAY = {
  100: '#f5f5f5',
  300: '#d4d4d4',
  400: '#a3a3a3',
  600: '#525252',
  700: '#404040',
  800: '#262626',
  900: '#171717',
}
const TEAL = { 300: '#5eead4', 500: '#14b8a6' }

const Card = ({ background = GRAY[800], style, children }) => (
  <div
    style={{
      display: 'flex',
      position: 'relative',
      width: WIDTH,
      height: HEIGHT,
      padding: PADDING,
      background,
      color: GRAY[100],
      fontFamily: 'Plex Sans',
      ...style,
    }}
  >
    {children}
  </div>
)

// The robot from the browser tab
const ROBOT = `data:image/png;base64,${fs
  .readFileSync('public/static/favicons/android-icon-192x192.png')
  .toString('base64')}`

const Robot = ({ size, style }) => (
  <img src={ROBOT} alt="" width={size} height={size} style={style} />
)

const Title = ({ size, children }) => (
  <div
    style={{
      fontSize: size,
      fontWeight: 700,
      lineHeight: 1.08,
      letterSpacing: '-0.03em',
      whiteSpace: 'pre-wrap',
    }}
  >
    {children}
  </div>
)

const Note = ({ children, style }) => (
  <div style={{ fontSize: 32, lineHeight: 1.3, color: GRAY[400], ...style }}>{children}</div>
)

// About how wide a bold line is, in ems
const widthOf = (text) =>
  Array.from(text).reduce((width, char) => {
    if (/[ iljtfrI.,:;'()/-]/.test(char)) return width + 0.36
    return width + (/[A-Zmw&#]/.test(char) ? 0.7 : 0.56)
  }, 0)

function wrap(title, width) {
  const lines = []
  // A dash stays at the end of a line
  for (const word of title.split(/ (?!- )/)) {
    const longer = lines.length ? `${lines.at(-1)} ${word}` : word
    if (lines.length && widthOf(longer) <= width) lines[lines.length - 1] = longer
    else lines.push(word)
  }
  return lines
}

// The biggest size at which the title fits, with lines of about the same length. The renderer can
// break lines too, but it does so inside bind() and /etc/hosts.
function fitTitle(title, width, height) {
  const fits = (lines, size) =>
    lines.length * size * 1.08 <= height && lines.every((line) => widthOf(line) * size <= width)
  let size = 92
  while (size > 40 && !fits(wrap(title, width / size), size)) size -= 2

  let lines = wrap(title, width / size)
  for (let narrower = width / size; narrower > 0; narrower -= 0.25) {
    const next = wrap(title, narrower)
    if (next.length > lines.length || !fits(next, size)) break
    lines = next
  }
  return { size, lines }
}

const LAMBDA_HEIGHT = HEIGHT - PADDING * 2
const LAMBDA_WIDTH = lambdaWidth(LAMBDA_HEIGHT)
const TITLE_WIDTH = INNER - LAMBDA_WIDTH - 40

// The post's own code, poured into a lambda like the program on the home page
export function PostCard({ title, date, tags = [], code }) {
  const [series, name] = splitSeries(title)
  const { size, lines } = fitTitle(name, TITLE_WIDTH, series ? 310 : 360)
  return (
    <Card style={{ justifyContent: 'space-between' }}>
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          width: TITLE_WIDTH,
        }}
      >
        <div style={{ display: 'flex', flexDirection: 'column' }}>
          {series && <Note style={{ marginBottom: 12 }}>{series.replace(' - ', '')}</Note>}
          {lines.map((line) => (
            <Title key={line} size={size}>
              {line}
            </Title>
          ))}
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 28 }}>
          <Robot size={112} />
          <div style={{ display: 'flex', flexDirection: 'column', fontSize: 28, lineHeight: 1.4 }}>
            <span style={{ fontWeight: 700 }}>{siteMetadata.author}</span>
            <span style={{ color: GRAY[400] }}>{formatDate(date)}</span>
            <span style={{ color: TEAL[300] }}>{tags.join(', ')}</span>
          </div>
        </div>
      </div>
      <CodeLambda
        code={code}
        width={LAMBDA_WIDTH}
        height={LAMBDA_HEIGHT}
        lambda={{ left: 0, top: 0, height: LAMBDA_HEIGHT }}
        size={17}
      />
    </Card>
  )
}

// The program from the home page, with a hole where the lambda would be
export function HomeCard() {
  const width = 640
  const height = 520
  return (
    <Card>
      <div style={{ display: 'flex', position: 'absolute', right: 0, top: 0 }}>
        <CodeLambda
          code={(PROGRAM + LONG).replace(TYPE_SLOT, 'Post')}
          width={width}
          height={HEIGHT}
          lambda={{
            left: (width - lambdaWidth(height)) / 2,
            top: (HEIGHT - height) / 2,
            height,
          }}
          size={19}
          cutout
        />
      </div>
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          width: 460,
        }}
      >
        <Title size={112}>{siteMetadata.title}</Title>
        <div style={{ display: 'flex', alignItems: 'center', gap: 28 }}>
          <Robot size={96} />
          <Note>{siteMetadata.author}</Note>
        </div>
      </div>
    </Card>
  )
}

// Every post as a mark on the year it was written, like on the blog page
function PostYears({ posts, isOn }) {
  const yearOf = (post) => Number(post.date.slice(0, 4))
  const years = posts.map(yearOf)
  const first = Math.min(...years)
  const columns = Array.from({ length: Math.max(...years) - first + 1 }, (_, i) => first + i)
  const most = Math.max(...columns.map((year) => years.filter((y) => y === year).length))
  const step = Math.min(300 / most, 24)

  return (
    <div style={{ display: 'flex', alignItems: 'flex-end', gap: 12, width: INNER }}>
      {columns.map((year) => (
        <div key={year} style={{ display: 'flex', flexDirection: 'column', flex: 1 }}>
          {/* It stands on the newest year */}
          {year === columns.at(-1) && <Robot size={96} style={{ marginBottom: 4 }} />}
          {posts
            .filter((post) => yearOf(post) === year)
            // The marks that are on stand on the year, so they can be compared
            .sort((a, b) => Number(isOn(a)) - Number(isOn(b)))
            .map((post) => (
              <div
                key={post.slug}
                style={{
                  height: step * 0.7,
                  marginBottom: step * 0.3,
                  background: isOn(post) ? TEAL[500] : GRAY[700],
                }}
              />
            ))}
          <div
            style={{
              display: 'flex',
              justifyContent: 'center',
              marginTop: 6,
              fontSize: 26,
              color: GRAY[400],
            }}
          >
            {year}
          </div>
        </div>
      ))}
    </div>
  )
}

const postCount = (count) => `${count} ${count === 1 ? 'post' : 'posts'}`

export function PostYearsCard({ title, posts, isOn = () => true }) {
  return (
    <Card style={{ flexDirection: 'column', justifyContent: 'space-between' }}>
      <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between' }}>
        <Title size={96}>{title}</Title>
        <Note style={{ fontSize: 40 }}>{postCount(posts.filter(isOn).length)}</Note>
      </div>
      <PostYears posts={posts} isOn={isOn} />
    </Card>
  )
}

// The tags with the most posts, a mark for each post
export function TagsCard({ tags }) {
  const markWidth = (INNER - 280) / tags[0].posts.length - 10
  return (
    <Card style={{ flexDirection: 'column', justifyContent: 'space-between' }}>
      <Title size={96}>Tags</Title>
      <Robot size={190} style={{ position: 'absolute', right: PADDING, bottom: PADDING }} />
      <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        {tags.slice(0, 6).map(({ slug, name, posts }) => (
          <div key={slug} style={{ display: 'flex', alignItems: 'center', height: 46 }}>
            <div style={{ display: 'flex', width: 280, fontSize: 40, fontWeight: 700 }}>{name}</div>
            <div style={{ display: 'flex', gap: 10 }}>
              {posts.map((post) => (
                <div
                  key={post.slug}
                  style={{ width: markWidth, height: 38, background: TEAL[500] }}
                />
              ))}
            </div>
          </div>
        ))}
      </div>
    </Card>
  )
}

const Head = ({ size, color }) => (
  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
    <div
      style={{ width: size * 0.56, height: size * 0.62, borderRadius: size, background: color }}
    />
    <div
      style={{
        width: size,
        height: size * 0.7,
        marginTop: size * 0.06,
        borderRadius: `${size * 0.42}px ${size * 0.42}px 0 0`,
        background: color,
      }}
    />
  </div>
)

const Row = ({ count, size, color, top, left = 0 }) => (
  <div
    style={{
      display: 'flex',
      position: 'absolute',
      left,
      top,
      gap: size * 0.14,
    }}
  >
    {Array.from({ length: count }, (_, index) => (
      <Head key={index} size={size} color={color} />
    ))}
  </div>
)

// The robot shows the title on the big screen, with one person in the audience for each talk
export function TalksCard({ title, talks }) {
  const back = Math.ceil(talks.length / 2)
  const front = talks.length - back
  // The front row sits half a seat to the right, so everybody can see
  const seat = WIDTH / (back + 0.5)
  const size = seat / 1.14
  return (
    <Card background={GRAY[900]} style={{ justifyContent: 'space-between', paddingTop: 44 }}>
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          width: 820,
          height: 400,
          padding: '0 64px',
          background: GRAY[100],
          color: GRAY[900],
        }}
      >
        <Title size={112}>{title}</Title>
        <Note style={{ marginTop: 20, color: GRAY[600] }}>
          {`${siteMetadata.author}, ${talks.length} times since ${talks.at(-1).date.slice(0, 4)}`}
        </Note>
      </div>
      <Robot size={190} style={{ marginTop: 210 }} />
      <Row count={back} size={size} color={GRAY[600]} top={472} />
      <Row count={front} size={size} color={GRAY[700]} top={546} left={seat / 2} />
    </Card>
  )
}

const slotStyle = {
  padding: '0 14px',
  borderRadius: 8,
  background: GRAY[700],
  color: TEAL[300],
  fontWeight: 500,
  borderBottom: `4px solid ${TEAL[300]}`,
}

// A tool as a sentence, like on the tools page. Text between [ and ] is a slot.
export function ToolCard({ title, sentence, answer }) {
  // Punctuation stays with the slot in front of it
  const parts = sentence.match(/\[[^\]]+\][.,]?|[^\s[]+/g)
  return (
    <Card style={{ flexDirection: 'column', justifyContent: 'space-between' }}>
      <Title size={answer ? 56 : 96}>{title}</Title>
      <Robot size={140} style={{ position: 'absolute', right: PADDING, top: PADDING }} />
      <div style={{ display: 'flex', flexDirection: 'column' }}>
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            gap: '18px 12px',
            fontSize: 52,
            lineHeight: 1.3,
            color: GRAY[300],
          }}
        >
          {parts.map((part, index) => {
            const [, slot, after] = part.match(/^\[(.+)\](.?)$/) ?? []
            if (!slot) return <span key={index}>{part}</span>
            return (
              <div key={index} style={{ display: 'flex' }}>
                <span style={slotStyle}>{slot}</span>
                {after && <span>{after}</span>}
              </div>
            )
          })}
        </div>
        {answer && (
          <div style={{ display: 'flex', marginTop: 28 }}>
            <Title size={104}>{answer}</Title>
          </div>
        )}
      </div>
    </Card>
  )
}

const MAP_COLUMNS = 19
const TILE_GAP = 5
const TILE = (INNER + TILE_GAP) / MAP_COLUMNS

export function WanderlistCard({ provinces, members }) {
  const been = (area) => new Set(members.flatMap(({ visited }) => visited[area]))
  const visited = been('indonesia')
  const planned = new Set(members.flatMap((member) => member.planned?.indonesia ?? []))
  const tileStyle = (code) => {
    if (visited.has(code)) return { background: TEAL[500], color: GRAY[900] }
    if (planned.has(code)) return { border: `3px solid ${TEAL[500]}`, color: TEAL[300] }
    return { background: GRAY[700], color: GRAY[400] }
  }

  return (
    <Card style={{ flexDirection: 'column', justifyContent: 'space-between' }}>
      <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between' }}>
        <Title size={78}>Wanderlist</Title>
        <Note style={{ fontSize: 34 }}>
          {`${been('world').size} countries, ${visited.size} of ${provinces.length} provinces`}
        </Note>
      </div>
      <div style={{ display: 'flex', position: 'relative', height: TILE * 7 - TILE_GAP }}>
        {provinces
          .filter(({ code }) => PROVINCE_MAP[code])
          .map(({ code }) => {
            const [column, row] = PROVINCE_MAP[code]
            return (
              <div
                key={code}
                style={{
                  display: 'flex',
                  position: 'absolute',
                  left: (column - 1) * TILE,
                  top: (row - 1) * TILE,
                  width: TILE - TILE_GAP,
                  height: TILE - TILE_GAP,
                  alignItems: 'center',
                  justifyContent: 'center',
                  borderRadius: 4,
                  fontSize: 22,
                  fontWeight: 500,
                  ...tileStyle(code),
                }}
              >
                {code}
              </div>
            )
          })}
        <Robot size={150} style={{ position: 'absolute', left: TILE * 14, bottom: 0 }} />
      </div>
    </Card>
  )
}

export function AboutCard({ name, avatar }) {
  return (
    <Card style={{ alignItems: 'center', gap: 64 }}>
      <div style={{ display: 'flex', position: 'relative' }}>
        <img src={avatar} alt="" width={360} height={360} style={{ borderRadius: 360 }} />
        <Robot size={130} style={{ position: 'absolute', right: -14, bottom: -6 }} />
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', flex: 1 }}>
        <Title size={112}>{name}</Title>
        <Note style={{ marginTop: 24, fontSize: 40 }}>
          A software engineer who mostly works on Android and developer tooling.
        </Note>
      </div>
    </Card>
  )
}
