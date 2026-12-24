import { useState } from 'react'
import PhotoGallery from '@/components/PhotoGallery'
import { PageSEO } from '@/components/SEO'
import { Answer, Heading, Sentence } from '@/components/Sentence'
import ToolHeader from '@/components/ToolHeader'
import siteMetadata from '@/data/siteMetadata'
import { listOf } from '@/lib/format'
import { getWanderlist, type Member, type Place } from '@/lib/wanderlist'

interface WanderlistProps {
  nations: Place[]
  provinces: Place[]
  members: Member[]
}

export async function getStaticProps() {
  return { props: getWanderlist() }
}

// Each province as a square, roughly where it is. [column, row], from Aceh to Papua.
const PROVINCE_MAP: Record<string, [number, number]> = {
  AC: [1, 1],
  SU: [2, 2],
  RI: [3, 2],
  KR: [5, 2],
  SB: [2, 3],
  JA: [4, 3],
  BB: [5, 3],
  BE: [3, 4],
  SS: [4, 4],
  LA: [4, 5],
  BT: [5, 6],
  JK: [6, 6],
  JB: [7, 6],
  JT: [8, 6],
  JI: [9, 6],
  YO: [8, 7],
  BA: [10, 7],
  NB: [11, 7],
  NT: [12, 7],
  KU: [9, 1],
  KB: [7, 2],
  KI: [9, 2],
  KT: [8, 3],
  KS: [9, 3],
  SA: [13, 2],
  GO: [12, 2],
  ST: [11, 3],
  SR: [11, 4],
  SG: [12, 4],
  SN: [11, 5],
  MU: [15, 2],
  MA: [14, 4],
  PD: [16, 3],
  PB: [17, 3],
  PA: [19, 3],
  PG: [18, 4],
  PE: [19, 4],
  PS: [19, 5],
}

type Area = 'world' | 'indonesia'
type Status = 'been' | 'next' | 'notYet'

const STATUS_LABEL: Record<Status, string> = { been: 'Been there', next: 'Next', notYet: 'Not yet' }

const TILE: Record<Status, string> = {
  been: 'bg-primary-700 text-white dark:bg-primary-500 dark:text-gray-900',
  next: 'text-primary-800 ring-2 ring-inset ring-primary-600 dark:text-primary-300 dark:ring-primary-500',
  notYet: 'bg-gray-100 text-gray-500 dark:bg-gray-800 dark:text-gray-400',
}

const flagOf = (code: string) =>
  String.fromCodePoint(...Array.from(code.toUpperCase(), (char) => 127397 + char.charCodeAt(0)))

const hasBeen = (member: Member, area: Area, code: string) => member.visited[area].includes(code)

function statusOf(members: Member[], area: Area, code: string): Status {
  if (members.some((member) => hasBeen(member, area, code))) return 'been'
  return members.some((member) => member.planned?.[area]?.includes(code)) ? 'next' : 'notYet'
}

const Avatar = ({ member, className }: { member: Member; className: string }) => (
  <img src={member.avatar} alt="" className={`rounded-full object-cover ${className}`} />
)

function ProvinceMap({ provinces, members }: { provinces: Place[]; members: Member[] }) {
  return (
    <>
      <div
        role="img"
        aria-label="Map of the provinces in Indonesia. The same places are listed below."
        className="mt-6 grid gap-0.5 sm:gap-1"
        style={{ gridTemplateColumns: 'repeat(19, minmax(0, 1fr))' }}
      >
        {provinces
          .filter(({ code }) => PROVINCE_MAP[code])
          .map(({ code, name }) => {
            const [column, row] = PROVINCE_MAP[code]
            const status = statusOf(members, 'indonesia', code)
            return (
              <span
                key={code}
                title={`${name}: ${STATUS_LABEL[status].toLowerCase()}`}
                className={`flex aspect-square items-center justify-center rounded-sm text-sm font-medium transition-colors xl:text-base ${TILE[status]}`}
                style={{ gridColumn: column, gridRow: row }}
              >
                <span className="hidden md:inline">{code}</span>
              </span>
            )
          })}
      </div>
      <ul className="mt-5 flex flex-wrap gap-x-6 gap-y-1 text-gray-600 dark:text-gray-400">
        {(Object.keys(STATUS_LABEL) as Status[]).map((status) => (
          <li key={status} className="flex items-center gap-2">
            <span aria-hidden="true" className={`h-4 w-4 rounded-sm ${TILE[status]}`} />
            {STATUS_LABEL[status]}
          </li>
        ))}
      </ul>
    </>
  )
}

interface PlacesProps {
  places: Place[]
  members: Member[]
  area: Area
}

function Places({ places, members, area }: PlacesProps) {
  const byStatus = (status: Status) =>
    places.filter(({ code }) => statusOf(members, area, code) === status)

  return (
    <dl className="mt-4 divide-y divide-gray-100 dark:divide-gray-800">
      {(Object.keys(STATUS_LABEL) as Status[]).map((status) => {
        const found = byStatus(status)
        if (!found.length) return null
        return (
          <div key={status} className="py-4 sm:grid sm:grid-cols-[8rem_minmax(0,1fr)] sm:gap-6">
            <dt className="font-semibold leading-7 text-gray-900 dark:text-gray-100">
              {STATUS_LABEL[status]}
              <span className="ml-2 font-normal tabular-nums text-gray-500 dark:text-gray-400">
                {found.length}
              </span>
            </dt>
            <dd>
              <ul
                className={`flex flex-wrap gap-y-1 leading-7 ${
                  status === 'notYet'
                    ? 'gap-x-4 text-gray-500 dark:text-gray-400'
                    : 'gap-x-6 text-lg text-gray-900 dark:text-gray-100'
                }`}
              >
                {found.map(({ code, name }) => (
                  <li key={code} className="flex items-center gap-2">
                    {area === 'world' && status !== 'notYet' && (
                      <span aria-hidden="true">{flagOf(code)}</span>
                    )}
                    {name}
                    {/* Who has been there, once there is more than one person to tell apart */}
                    {status === 'been' && members.length > 1 && (
                      <span className="flex -space-x-1.5">
                        {members
                          .filter((member) => hasBeen(member, area, code))
                          .map((member) => (
                            <span key={member.name} title={member.name}>
                              <Avatar member={member} className="h-5 w-5" />
                              <span className="sr-only">{member.name}</span>
                            </span>
                          ))}
                      </span>
                    )}
                  </li>
                ))}
              </ul>
            </dd>
          </div>
        )
      })}
    </dl>
  )
}

export default function Wanderlist({ nations, provinces, members }: WanderlistProps) {
  const [picked, setPicked] = useState([members[0].name])
  const selected = members.filter(({ name }) => picked.includes(name))

  // At least one person stays picked
  const toggle = (name: string) =>
    setPicked((current) => {
      const others = current.filter((other) => other !== name)
      if (others.length === current.length) return [...current, name]
      return others.length ? others : current
    })

  const countBeen = (area: Area) => new Set(selected.flatMap((member) => member.visited[area])).size
  const countries = countBeen('world')

  const photos = members
    .flatMap((member) => member.photos ?? [])
    .filter((photo, index, all) => index === all.findIndex(({ url }) => url === photo.url))

  return (
    <>
      <PageSEO
        title={`Wanderlist - ${siteMetadata.author}`}
        description="The countries and Indonesian provinces we have been to, and where we want to go next."
      />
      <div className="divide-y divide-gray-200 dark:divide-gray-700">
        <ToolHeader title="Wanderlist" description="Where we have been, and where we go next." />

        <section className="py-8">
          <div role="group" aria-label="Travellers" className="flex flex-wrap gap-x-6 gap-y-3">
            {members.map((member) => {
              const isPicked = picked.includes(member.name)
              return (
                <button
                  key={member.name}
                  type="button"
                  aria-pressed={isPicked}
                  onClick={() => toggle(member.name)}
                  className={`flex items-center gap-3 rounded-full pr-3 text-lg transition-colors ${
                    isPicked
                      ? 'font-semibold text-gray-900 dark:text-gray-100'
                      : 'text-gray-500 hover:text-gray-900 dark:text-gray-400 dark:hover:text-gray-100'
                  }`}
                >
                  <Avatar
                    member={member}
                    className={`h-12 w-12 ring-2 ring-offset-2 transition dark:ring-offset-gray-900 ${
                      isPicked
                        ? 'ring-primary-600 dark:ring-primary-500'
                        : 'opacity-60 ring-transparent grayscale'
                    }`}
                  />
                  {member.name}
                </button>
              )
            })}
          </div>
          <div className="mt-6">
            <Sentence>
              {listOf(selected.map(({ name }) => name))} {selected.length > 1 ? 'have' : 'has'} been
              to{' '}
              <Answer>
                {countries} {countries === 1 ? 'country' : 'countries'}
              </Answer>{' '}
              and{' '}
              <Answer>
                {countBeen('indonesia')} of the {provinces.length} provinces
              </Answer>{' '}
              in Indonesia.
            </Sentence>
          </div>
        </section>

        <section className="py-8">
          <Heading>Indonesia</Heading>
          <ProvinceMap provinces={provinces} members={selected} />
          <div className="mt-6">
            <Places places={provinces} members={selected} area="indonesia" />
          </div>
        </section>

        <section className="py-8">
          <Heading>The world</Heading>
          <Places places={nations} members={selected} area="world" />
        </section>

        {photos.length > 0 && (
          <section className="py-8">
            <Heading>Photos</Heading>
            <div className="mt-6">
              <PhotoGallery photos={photos} />
            </div>
          </section>
        )}
      </div>
    </>
  )
}
