import fs from 'fs'
import generateRss from '@/lib/generate-rss'
import { MDXLayoutRenderer } from '@/components/MDXComponents'
import { formatSlug, getAllFilesFrontMatter, getFileBySlug } from '@/lib/mdx'

const DEFAULT_LAYOUT = 'PostLayout'
const NEARBY_POSTS = 5

// Drafts are left out, so they are never built and their URLs 404
export async function getStaticPaths() {
  const posts = await getAllFilesFrontMatter('posts')
  return {
    paths: posts.map((p) => ({
      params: {
        slug: p.slug.split('/'),
      },
    })),
    fallback: false,
  }
}

export async function getStaticProps({ params }) {
  const allPosts = await getAllFilesFrontMatter('posts')
  const postIndex = allPosts.findIndex((post) => formatSlug(post.slug) === params.slug.join('/'))
  // The post with its neighbours around it. Near either end of the list it is off-centre.
  const firstNearby = Math.min(
    Math.max(postIndex - 2, 0),
    Math.max(allPosts.length - NEARBY_POSTS, 0)
  )
  const nearby = allPosts
    .slice(firstNearby, firstNearby + NEARBY_POSTS)
    .map(({ slug, date, title }) => ({ slug, date, title }))
  const post = await getFileBySlug('posts', params.slug.join('/'))
  const authorList = post.frontMatter.authors || ['default']
  const authorPromise = authorList.map(async (author) => {
    const authorResults = await getFileBySlug('authors', [author])
    return authorResults.frontMatter
  })
  const authorDetails = await Promise.all(authorPromise)

  // rss
  if (allPosts.length > 0) {
    const rss = generateRss(allPosts)
    fs.writeFileSync('./public/feed.xml', rss)
  }

  return { props: { post, authorDetails, nearby, totalPosts: allPosts.length } }
}

export default function Blog({ post, authorDetails, nearby, totalPosts }) {
  const { mdxSource, frontMatter } = post

  return (
    <>
      <MDXLayoutRenderer
        layout={frontMatter.layout || DEFAULT_LAYOUT}
        mdxSource={mdxSource}
        frontMatter={frontMatter}
        authorDetails={authorDetails}
        nearby={nearby}
        totalPosts={totalPosts}
      />
    </>
  )
}
