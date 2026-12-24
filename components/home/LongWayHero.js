import { useEffect, useRef, useState } from 'react'
import Link from '@/components/Link'
import { LAMBDA } from '@/lib/lambda-flight'
import plexMono from '@/lib/plexMono'
import Headline from './Headline'
import Intro from './Intro'
import LambdaFlight from './LambdaFlight'

const REVERT_AFTER = 2200
export const COUNT = 7
export const TYPES = ['Post', 'Talk', 'Work']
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

// The joke gets old for everyone at the same speed
const undoneMessage = (times) => {
  if (times === 1) return 'Change undone. I have no lambda.'
  if (times === 2) return 'Undone again. Still no lambda.'
  return `Undone ${times} times. There is no lambda.`
}

function LambdaIcon() {
  return (
    <svg
      viewBox={`0 0 ${LAMBDA.width} ${LAMBDA.height}`}
      aria-hidden="true"
      className="h-7 overflow-hidden"
    >
      <path d={LAMBDA.path} fill="none" stroke="currentColor" strokeWidth={LAMBDA.stroke} />
    </svg>
  )
}

export default function LongWayHero({ output }) {
  const [type, setType] = useState(TYPES[0])
  // 'long', 'flying' while the code is a lambda on the whole screen, or 'short' for people who
  // prefer less motion: there it only changes in place
  const [state, setState] = useState('long')
  const [undone, setUndone] = useState(0)
  const paneRef = useRef(null)
  const codeRef = useRef(null)

  // The IDE offers to shorten it, and it never sticks
  const revert = () => {
    setState('long')
    setUndone((times) => times + 1)
  }

  useEffect(() => {
    if (state !== 'short') return
    const timer = setTimeout(revert, REVERT_AFTER)
    return () => clearTimeout(timer)
  }, [state])

  const convert = () => {
    if (state !== 'long') return
    const lessMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    setState(lessMotion ? 'short' : 'flying')
  }

  const short = state === 'short'
  const flying = state === 'flying'
  const nextType = TYPES[(TYPES.indexOf(type) + 1) % TYPES.length]

  return (
    <>
      <Headline className="pb-10">
        <Intro className="max-w-md" />
      </Headline>
      <div
        className={`long-way grid rounded-lg bg-gray-800 text-gray-200 xl:grid-cols-[minmax(0,1fr)_40%] ${plexMono.className}`}
      >
        <div className="flex min-w-0 flex-col">
          <pre
            ref={paneRef}
            className="flex-1 overflow-x-auto rounded-t-lg bg-gray-800 p-5 sm:p-8 xl:rounded-tr-none"
          >
            <code ref={codeRef} className={`${plexMono.className} ${flying ? 'invisible' : ''}`}>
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
          <div className="flex flex-col gap-x-5 gap-y-3 px-5 pb-5 font-sans sm:flex-row sm:items-center sm:px-8 sm:pb-8">
            <button
              type="button"
              aria-disabled={state !== 'long'}
              onClick={convert}
              className="flex shrink-0 items-center justify-center gap-3 rounded-md bg-primary-700 px-6 py-3.5 text-lg font-semibold text-white transition hover:bg-primary-800 active:scale-[0.97]"
            >
              <LambdaIcon />
              Convert to lambda
            </button>
            <p aria-live="polite" className="text-sm text-gray-400">
              {undone > 0 ? undoneMessage(undone) : `Tap ${type} in the code to change it.`}
            </p>
          </div>
        </div>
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
      {flying && (
        <LambdaFlight codeRef={codeRef} paneRef={paneRef} onDone={revert}>
          <span className={plexMono.className}>
            <Code>{SHORT.trim()}</Code>
          </span>
        </LambdaFlight>
      )}
    </>
  )
}
