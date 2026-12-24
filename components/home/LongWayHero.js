import { useEffect, useState } from 'react'
import { IBM_Plex_Mono } from 'next/font/google'
import Link from '@/components/Link'
import Headline from './Headline'
import Intro from './Intro'

// The code is the first thing on the page, so its font is preloaded with it. lib/fonts.js sets up
// the same font for the posts, without a preload.
const plexMono = IBM_Plex_Mono({
  weight: '400',
  subsets: ['latin'],
  display: 'swap',
  fallback: ['ui-monospace', 'Menlo', 'Consolas', 'monospace'],
  adjustFontFallback: false,
})

const REVERT_AFTER = 2200
export const COUNT = 7
export const TYPES = ['Talk', 'Post', 'Work']
const TYPE_SLOT = '§'

// Real Kotlin, it compiles with `posts`, `talks` and a sealed interface Work { date, line },
// where line is the year and the title.
// Not one lambda in it, only delegation, references and an object that implements a function type.
const PROGRAM = `object Esa : List<Work> by posts + talks

fun main() = Esa
    .latest<${TYPE_SLOT}>(${COUNT})
    .forEach(Work::line then ::println)

inline fun <reified T : Work> List<Work>.latest(n: Int) =
    filterIsInstance<T>()
        .sortedByDescending(Work::date)
        .take(n)

infix fun <A, B, C> ((A) -> B).then(next: (B) -> C) = `

const LONG = `object : (A) -> C {
    override fun invoke(a: A) = next(this@then(a))
}`

// Same number of lines, so the page does not jump
const SHORT = `
    { a: A -> next(this(a)) }
 `

const TOKENS =
  /(?<keyword>\b(?:object|infix|inline|reified|fun|override|by|this)\b(?:@\w+)?)|(?<type>\b[A-Z]\w*)|(?<number>\b\d+)|(?<function>\b(?:then|println)\b|\b\w+(?=[(<]))|(?<operator>->|::|[=+])|(?<punctuation>[^\w\s])|\w+|\s+/g

// Token names from css/prism.css, so the colours are the ones used in the posts
const TOKEN_CLASS = {
  keyword: 'token keyword',
  type: 'token class-name',
  number: 'token number',
  function: 'token function',
  operator: 'token operator',
  punctuation: 'token punctuation',
}

function Code({ children, slot }) {
  return Array.from(children.matchAll(TOKENS), ({ 0: text, index, groups }) => {
    if (text === TYPE_SLOT) return <span key={index}>{slot}</span>
    const kind = Object.keys(TOKEN_CLASS).find((name) => groups[name])
    return kind ? (
      <span key={index} className={TOKEN_CLASS[kind]}>
        {text}
      </span>
    ) : (
      text
    )
  })
}

export default function LongWayHero({ output }) {
  const [type, setType] = useState(TYPES[0])
  const [state, setState] = useState('long')

  // The IDE offers to shorten it, and it never sticks
  useEffect(() => {
    if (state !== 'short') return
    const timer = setTimeout(() => setState('reverted'), REVERT_AFTER)
    return () => clearTimeout(timer)
  }, [state])

  const short = state === 'short'
  const nextType = TYPES[(TYPES.indexOf(type) + 1) % TYPES.length]

  return (
    <>
      <Headline className="pb-10">
        <Intro className="max-w-md" />
      </Headline>
      <div
        className={`long-way grid rounded-lg bg-gray-800 text-gray-200 xl:grid-cols-[minmax(0,1fr)_40%] ${plexMono.className}`}
      >
        <pre className="overflow-x-auto p-5 sm:p-8">
          <code className={plexMono.className}>
            <Code
              slot={
                <button
                  type="button"
                  aria-label={`Type argument ${type}. Change it to ${nextType}.`}
                  className="token class-name long-way-type"
                  onClick={() => setType(nextType)}
                >
                  {type}
                </button>
              }
            >
              {PROGRAM}
            </Code>
            <span className={short ? undefined : 'long-way-hint'}>
              <Code>{short ? SHORT : LONG}</Code>
            </span>
          </code>
        </pre>
        {/* The run console, with what main() prints. Every list is there, so the tallest sets the height
            and switching type moves nothing. */}
        <div className="grid border-t border-gray-700 p-5 sm:p-8 xl:border-l xl:border-t-0">
          {TYPES.map((name) => (
            <ul
              key={name}
              aria-label={`Latest ${name}`}
              className={`long-way-output ${name === type ? 'long-way-printing' : 'invisible'}`}
            >
              {output[name].map(({ year, title, href }, index) => (
                <li key={index} style={{ '--i': index }}>
                  <span className="text-gray-400">{year}</span>
                  <Link href={href} className="underline-offset-4 hover:text-white hover:underline">
                    {title}
                  </Link>
                </li>
              ))}
              <li
                className="long-way-exit text-gray-400"
                style={{ '--i': output[name].length + 1 }}
              >
                Process finished with exit code 0
              </li>
            </ul>
          ))}
        </div>
      </div>
      <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-3">
        <button
          type="button"
          disabled={short}
          onClick={() => setState('short')}
          className="rounded-md bg-primary-700 px-4 py-2 font-medium text-white transition-colors hover:bg-primary-800 disabled:opacity-60"
        >
          Convert to lambda
        </button>
        <p aria-live="polite" className="text-sm text-gray-600 dark:text-gray-400">
          {state === 'reverted'
            ? 'Change undone. I have no lambda.'
            : `Click ${type} in the code to run it with another type.`}
        </p>
      </div>
    </>
  )
}
