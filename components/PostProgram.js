import { Fragment, useEffect, useState } from 'react'
import { useRouter } from 'next/router'
import Link from '@/components/Link'
import PostYears from '@/components/PostYears'
import plexMono from '@/lib/plexMono'
import { splitSeries } from '@/lib/series'
import kebabCase from '@/lib/utils/kebabCase'

const ANY_TOPIC = 'anything'
const SAVE_AFTER = 300

const yearOf = (post) => post.date.slice(0, 4)

const indexIn = (text, query) => text.toLowerCase().indexOf(query.toLowerCase())
const includes = (text, query) => indexIn(text, query) >= 0

const filterFrom = (search) => {
  const params = new URLSearchParams(search)
  return { topic: params.get('about') ?? '', year: params.get('from') ?? '' }
}

const searchOf = ({ topic, year }) => {
  const params = new URLSearchParams()
  if (topic.trim()) params.set('about', topic.trim())
  if (year) params.set('from', year)
  const search = params.toString()
  return search && `?${search}`
}

// The filter lives in the URL, so it is still there when you come back from a post, and a filtered
// list can be shared.
function useFilter() {
  const router = useRouter()
  const { isReady, asPath, events } = router
  const search = asPath.split('#')[0].split('?')[1] ?? ''
  const [filter, setFilter] = useState(() => filterFrom(isReady ? search : ''))

  // The page is prerendered without a query, so the first load gets it here
  useEffect(() => {
    if (isReady) setFilter(filterFrom(search))
    // Only once. After that the filter writes the URL.
  }, [isReady])

  // Following a link to the list itself, like the one in the header
  useEffect(() => {
    const onComplete = (url, { shallow }) => {
      if (!shallow) setFilter(filterFrom(url.split('?')[1] ?? ''))
    }
    events.on('routeChangeComplete', onComplete)
    return () => events.off('routeChangeComplete', onComplete)
  }, [events])

  useEffect(() => {
    const next = searchOf(filter)
    if (!isReady || next === searchOf(filterFrom(search))) return
    const timer = setTimeout(
      () => router.replace(`/posts${next}`, undefined, { shallow: true, scroll: false }),
      SAVE_AFTER
    )
    // Saving while a post is loading would cancel it
    const cancel = () => clearTimeout(timer)
    events.on('routeChangeStart', cancel)
    return () => {
      cancel()
      events.off('routeChangeStart', cancel)
    }
  }, [filter])

  return [filter, setFilter]
}

function Highlight({ text, query }) {
  const start = query ? indexIn(text, query) : -1
  if (start < 0) return text
  const end = start + query.length
  return (
    <>
      {text.slice(0, start)}
      <mark className="bg-primary-800 text-white">{text.slice(start, end)}</mark>
      {text.slice(end)}
    </>
  )
}

const Token = ({ kind, children }) => <span className={`token ${kind}`}>{children}</span>

function Call({ name, children }) {
  return (
    <div className="flex items-baseline pl-[2ch] sm:pl-[4ch]">
      <Token kind="punctuation">.</Token>
      <Token kind="function">{name}</Token>
      <Token kind="punctuation">(</Token>
      {children}
      <Token kind="punctuation">)</Token>
    </div>
  )
}

// One printed line. The year is only visible on the first line of its year. Narrow screens have no
// room for the tags, so there they only show when they are why the post matches.
function PrintedPost({ post, query, startsYear, onPoint }) {
  const { slug, date, title, tags, summary } = post
  const [series, name] = splitSeries(title)
  const inTitle = includes(title, query)
  const inTags = tags.some((tag) => includes(tag, query))

  return (
    <li
      className={`grid grid-cols-[4ch_minmax(0,1fr)] gap-x-[2ch] py-[0.2rem] xl:grid-cols-[4ch_minmax(0,1fr)_auto] ${
        startsYear ? 'mt-4 first:mt-0' : ''
      }`}
    >
      <time dateTime={date} className="text-gray-400">
        <span className={startsYear ? '' : 'sr-only'}>{yearOf(post)}</span>
      </time>
      <Link
        href={`/posts/${slug}`}
        className="justify-self-start underline-offset-4 hover:text-white hover:underline"
        onMouseEnter={() => onPoint(post)}
        onMouseLeave={() => onPoint(null)}
        onFocus={() => onPoint(post)}
        onBlur={() => onPoint(null)}
      >
        {series && (
          <span className="text-gray-400">
            <Highlight text={series} query={query} />
          </span>
        )}
        <Highlight text={name} query={query} />
      </Link>
      {tags.length > 0 && (
        <p
          className={`col-start-2 font-sans text-sm leading-6 text-gray-400 xl:col-start-3 xl:row-start-1 xl:block xl:pl-6 ${
            query && inTags && !inTitle ? '' : 'hidden'
          }`}
        >
          {tags.map((tag, index) => (
            <Fragment key={tag}>
              {index > 0 && ', '}
              <Link href={`/tags/${kebabCase(tag)}`} className="hover:text-white">
                <Highlight text={tag} query={query} />
              </Link>
            </Fragment>
          ))}
        </p>
      )}
      {!inTitle && !inTags && (
        <p className="col-start-2 mb-1 max-w-prose font-sans text-gray-400">
          <Highlight text={summary} query={query} />
        </p>
      )}
    </li>
  )
}

// The blog list as a Kotlin call, without a lambda. Its arguments are the search and the year.
export default function PostProgram({ posts }) {
  const [filter, setFilter] = useFilter()
  const [pointed, setPointed] = useState(null)
  const { topic, year } = filter
  const query = topic.trim()

  const setTopic = (topic) => setFilter((filter) => ({ ...filter, topic }))
  const setYear = (year) => setFilter((filter) => ({ ...filter, year }))

  const found = posts.filter(({ title, summary, tags }) =>
    [title, summary, ...tags].some((text) => includes(text, query))
  )
  const printed = found.filter((post) => !year || yearOf(post) === year)
  const years = Array.from(new Set(posts.map(yearOf)))

  return (
    <div className={`rounded-lg bg-gray-800 text-gray-200 ${plexMono.className}`}>
      <div className="gap-12 border-b border-gray-700 p-5 sm:p-8 xl:flex xl:items-end xl:justify-between">
        <div className="min-w-0 flex-1 leading-9 sm:text-lg sm:leading-9">
          <div>posts</div>
          <Call name="about">
            <Token kind="string">&quot;</Token>
            <input
              type="search"
              aria-label="Search posts"
              value={topic}
              placeholder={ANY_TOPIC}
              autoCapitalize="none"
              autoCorrect="off"
              spellCheck={false}
              onChange={(e) => setTopic(e.target.value)}
              className="code-slot token string min-w-0"
              style={{ width: `calc(${topic ? topic.length + 1 : ANY_TOPIC.length}ch + 0.7em)` }}
            />
            <Token kind="string">&quot;</Token>
          </Call>
          <Call name="from">
            <select
              aria-label="Year"
              value={year}
              onChange={(e) => setYear(e.target.value)}
              className="code-slot token number"
              style={{ width: `calc(${(year || 'anyYear').length}ch + 0.7em)` }}
            >
              <option value="">anyYear</option>
              {years.map((value) => (
                <option key={value}>{value}</option>
              ))}
            </select>
          </Call>
          <Call name="forEach">
            <Token kind="operator">::</Token>
            <Token kind="function">println</Token>
          </Call>
          <div className="text-base leading-9 text-gray-400">
            <span aria-live="polite">
              {`// ${printed.length === posts.length ? '' : `${printed.length} of `}${
                posts.length
              } posts`}
            </span>
            {(topic || year) && (
              <button
                type="button"
                onClick={() => setFilter({ topic: '', year: '' })}
                className="ml-[2ch] text-gray-200 underline underline-offset-4 hover:text-white"
              >
                reset
              </button>
            )}
          </div>
        </div>
        <PostYears
          posts={posts}
          found={new Set(found)}
          pointed={pointed}
          year={year}
          onPick={setYear}
          className="mt-6 xl:mt-0 xl:w-[28rem]"
        />
      </div>
      <div className="p-5 text-sm leading-6 sm:p-8 sm:text-[0.9375rem]">
        {printed.length > 0 ? (
          <ul>
            {printed.map((post, index) => (
              <PrintedPost
                key={post.slug}
                post={post}
                query={query}
                startsYear={!index || yearOf(printed[index - 1]) !== yearOf(post)}
                onPoint={setPointed}
              />
            ))}
          </ul>
        ) : (
          <p>Nothing printed. Try a shorter word{year && ', or another year'}.</p>
        )}
        <p className="mt-6 text-gray-400">Process finished with exit code 0</p>
      </div>
    </div>
  )
}
