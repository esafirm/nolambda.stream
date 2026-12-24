import { Fragment } from 'react'
import Link from '@/components/Link'
import siteMetadata from '@/data/siteMetadata'
import talks from '@/data/talks'
import PageLayout from '@/layouts/PageLayout'

// Talks before this year are folded, so the page opens on the recent ones.
const FOLD_BEFORE = 2022

const frontMatter = {
  title: 'Talks & Workshops',
  summary: 'Conference talks, meetups and workshops I have given, newest first.',
}

const yearOf = (talk) => Number(talk.date.slice(0, 4))

const groupByYear = (items) =>
  [...new Set(items.map(yearOf))].map((year) => ({
    year,
    items: items.filter((talk) => yearOf(talk) === year),
  }))

const recentTalks = talks.filter((talk) => yearOf(talk) >= FOLD_BEFORE)
const earlierTalks = talks.filter((talk) => yearOf(talk) < FOLD_BEFORE)

// The year is already the group heading. The day is left out when it is unknown (YYYY-MM).
const formatDay = (date) =>
  new Date(date).toLocaleDateString(siteMetadata.locale, {
    month: 'short',
    day: date.length > 7 ? 'numeric' : undefined,
    timeZone: 'UTC',
  })

const linkStyle =
  'font-medium text-primary-700 hover:text-primary-800 dark:text-primary-500 dark:hover:text-primary-400'

function Partners({ partners }) {
  return (
    <p>
      with{' '}
      {partners.map(({ name, url }, index) => (
        <Fragment key={name}>
          {index > 0 && ', '}
          {url ? (
            <Link href={url} className={linkStyle}>
              {name}
            </Link>
          ) : (
            name
          )}
        </Fragment>
      ))}
    </p>
  )
}

function TalkItem({ talk }) {
  const { date, event, place, title, partners, links } = talk

  return (
    <li className="py-4 sm:flex sm:items-baseline sm:gap-6">
      <time
        dateTime={date}
        className="block w-14 shrink-0 text-sm tabular-nums text-gray-500 dark:text-gray-400"
      >
        {formatDay(date)}
      </time>
      <div className="min-w-0 flex-1 text-sm leading-6 text-gray-600 dark:text-gray-400">
        <h3 className="text-base font-semibold text-gray-900 dark:text-gray-100">{title}</h3>
        <p>
          {event}
          {place && ` · ${place}`}
        </p>
        {partners && <Partners partners={partners} />}
      </div>
      <div className="mt-1 flex shrink-0 gap-4 text-sm sm:mt-0">
        {links.map(({ label, url }) => (
          <Link key={label} href={url} className={linkStyle} aria-label={`${label}: ${title}`}>
            {label}
          </Link>
        ))}
      </div>
    </li>
  )
}

function TalksByYear({ items }) {
  return groupByYear(items).map(({ year, items: yearTalks }) => (
    <section key={year} className="py-6 md:flex md:gap-8">
      <h2 className="w-20 shrink-0 text-2xl font-bold leading-8 tracking-tight text-gray-900 dark:text-gray-100 md:pt-3">
        {year}
      </h2>
      <ul className="min-w-0 flex-1 divide-y divide-gray-100 dark:divide-gray-800">
        {yearTalks.map((talk) => (
          <TalkItem key={`${talk.date} ${talk.title}`} talk={talk} />
        ))}
      </ul>
    </section>
  ))
}

export default function Talks() {
  return (
    <PageLayout frontMatter={frontMatter}>
      <div className="not-prose -mt-8 divide-y divide-gray-200 dark:divide-gray-700">
        <TalksByYear items={recentTalks} />
        <details className="py-6">
          <summary className={`cursor-pointer ${linkStyle}`}>
            {earlierTalks.length} earlier talks, {yearOf(earlierTalks[earlierTalks.length - 1])} to{' '}
            {yearOf(earlierTalks[0])}
          </summary>
          <div className="mt-2 divide-y divide-gray-200 dark:divide-gray-700">
            <TalksByYear items={earlierTalks} />
          </div>
        </details>
      </div>
    </PageLayout>
  )
}
