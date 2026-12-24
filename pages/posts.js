import { getAllFilesFrontMatter } from '@/lib/mdx'
import siteMetadata from '@/data/siteMetadata'
import PostProgram from '@/components/PostProgram'
import { PageSEO } from '@/components/SEO'

export async function getStaticProps() {
  const posts = await getAllFilesFrontMatter('posts')

  return {
    props: {
      posts: posts.map(({ slug, date, title, tags = [], summary = '' }) => ({
        slug,
        date,
        title,
        tags,
        summary,
      })),
    },
  }
}

export default function Blog({ posts }) {
  return (
    <>
      <PageSEO title={`Blog - ${siteMetadata.author}`} description={siteMetadata.description} />
      <div className="space-y-2 pb-8 pt-6 md:space-y-5">
        <h1 className="text-3xl font-extrabold leading-9 tracking-tight text-gray-900 dark:text-gray-100 sm:text-4xl sm:leading-10 md:text-6xl md:leading-14">
          All Posts
        </h1>
        <p className="text-lg leading-7 text-gray-600 dark:text-gray-400">
          Type in the code or pick a year to filter them.
        </p>
      </div>
      <PostProgram posts={posts} />
    </>
  )
}
