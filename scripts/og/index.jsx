import fs from 'fs'
import path from 'path'
import globby from 'globby'
import matter from 'gray-matter'
import { ImageResponse } from 'next/og.js'
import siteMetadata from '@/data/siteMetadata'
import talks from '@/data/talks'
import { averageOf } from '@/lib/average'
import { monthlyAmount } from '@/lib/expense-amount'
import { fireTarget } from '@/lib/fire'
import { formatIDR, formatNumber } from '@/lib/format'
import { getAllFilesFrontMatter } from '@/lib/mdx'
import { ogImagePath } from '@/lib/og-image'
import { getTagIndex } from '@/lib/tags'
import { getWanderlist } from '@/lib/wanderlist'
import {
  AboutCard,
  HEIGHT,
  HomeCard,
  PostCard,
  PostYearsCard,
  TagsCard,
  TalksCard,
  ToolCard,
  WanderlistCard,
  WIDTH,
} from './cards'

const fontFile = (family, weight) =>
  fs.readFileSync(
    `node_modules/@fontsource/ibm-plex-${family}/files/ibm-plex-${family}-latin-${weight}-normal.woff`
  )

const fonts = [
  ...[400, 500, 700].map((weight) => ({
    name: 'Plex Sans',
    weight,
    data: fontFile('sans', weight),
  })),
  { name: 'Plex Mono', weight: 600, data: fontFile('mono', 600) },
]

// The code blocks of a post, or its text when it has none
function codeOf(slug) {
  const file = ['mdx', 'md'].map((type) => `data/posts/${slug}.${type}`).find(fs.existsSync)
  const { content } = matter(fs.readFileSync(file, 'utf8'))
  const blocks = Array.from(content.matchAll(/^```.*\n([\s\S]*?)^```/gm), ([, code]) => code)
  return blocks.join('\n').trim() || content
}

function toolCards() {
  // The same numbers the tools page starts with
  const [age, retire, expense] = [30, 55, 5000000]
  const [held, bought] = [
    { lots: 10, price: 5000 },
    { lots: 10, price: 4000 },
  ]
  const coffee = '25rb * 22'

  return {
    '/tools': (
      <ToolCard
        title="Tools"
        sentence="Small tools I made for [retiring early], [buying stocks], [counting coffee] and [planning trips]."
      />
    ),
    '/tools/fire-calculator': (
      <ToolCard
        title="FIRE Calculator"
        sentence={`I’m [${age}] and spend Rp [${formatNumber(
          expense
        )}] a month. To stop working at [${retire}] I need`}
        answer={formatIDR(fireTarget(expense, retire - age))}
      />
    ),
    '/tools/saham-dca': (
      <ToolCard
        title="Saham DCA Calculator"
        sentence={`I have [${held.lots}] lots at Rp [${formatNumber(held.price)}]. If I buy [${
          bought.lots
        }] more at Rp [${formatNumber(bought.price)}] my average becomes`}
        answer={formatIDR(averageOf(held, bought), 2)}
      />
    ),
    '/tools/monthly-expense': (
      <ToolCard
        title="Monthly Expense Calculator"
        sentence={`I spend [${coffee}] on coffee. That is`}
        answer={`${formatIDR(monthlyAmount(coffee))} a month`}
      />
    ),
  }
}

async function allCards() {
  const posts = await getAllFilesFrontMatter('posts')
  const tags = await getTagIndex('posts')
  const { data: author } = matter(fs.readFileSync('data/authors/default.md', 'utf8'))
  const avatar = fs.readFileSync(path.join('public', author.avatar)).toString('base64')

  const cards = {
    '/': <HomeCard />,
    '/404': <HomeCard />,
    '/about': <AboutCard name={author.name} avatar={`data:image/jpeg;base64,${avatar}`} />,
    '/posts': <PostYearsCard title="All Posts" posts={posts} />,
    '/tags': <TagsCard tags={tags} />,
    '/talks': <TalksCard title="Talks & Workshops" talks={talks} />,
    '/wanderlist': <WanderlistCard {...getWanderlist()} />,
    ...toolCards(),
  }
  for (const post of posts) {
    cards[`/posts/${post.slug}`] = <PostCard {...post} code={codeOf(post.slug)} />
  }
  for (const { slug, name, posts: tagged } of tags) {
    const slugs = new Set(tagged.map((post) => post.slug))
    cards[`/tags/${slug}`] = (
      <PostYearsCard title={name} posts={posts} isOn={(post) => slugs.has(post.slug)} />
    )
  }
  return cards
}

// A page without a card would be shared with a broken image, and nobody would notice
async function checkPages() {
  const missing = []
  for (const page of await globby('out/**/*.html')) {
    const image = fs.readFileSync(page, 'utf8').match(/property="og:image" content="([^"]+)"/)?.[1]
    const file = image?.replace(siteMetadata.siteUrl, 'public')
    if (file?.startsWith('public/') && !fs.existsSync(file)) missing.push(`${page} needs ${file}`)
  }
  if (missing.length) {
    throw new Error(`Add a card for these pages in scripts/og/index.jsx:\n${missing.join('\n')}`)
  }
}

const cards = Object.entries(await allCards())
for (const [page, card] of cards) {
  const file = path.join('public', ogImagePath(page))
  const image = new ImageResponse(card, { width: WIDTH, height: HEIGHT, fonts })
  fs.mkdirSync(path.dirname(file), { recursive: true })
  fs.writeFileSync(file, Buffer.from(await image.arrayBuffer()))
}
console.log(`Made ${cards.length} OG images`)
await checkPages()
