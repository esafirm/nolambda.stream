import fs from 'fs'
import matter from 'gray-matter'
import path from 'path'
import { getAllFilesFrontMatter, getFiles } from './mdx'
import kebabCase from './utils/kebabCase'

const root = process.cwd()

export async function getAllTags(type) {
  const files = await getFiles(type)

  let tagCount = {}
  // Iterate through each post, putting all found tags into `tags`
  files.forEach((file) => {
    const source = fs.readFileSync(path.join(root, 'data', type, file), 'utf8')
    const { data } = matter(source)
    if (data.tags && data.draft !== true) {
      data.tags.forEach((tag) => {
        const formattedTag = kebabCase(tag)
        if (formattedTag in tagCount) {
          tagCount[formattedTag] += 1
        } else {
          tagCount[formattedTag] = 1
        }
      })
    }
  })

  return tagCount
}

// Every tag with the name as written in the posts and the posts behind it, newest first.
export async function getTagIndex(type) {
  const posts = await getAllFilesFrontMatter(type)
  const index = {}

  posts.forEach(({ slug, title, date, tags }) => {
    ;(tags || []).forEach((name) => {
      const tagSlug = kebabCase(name)
      index[tagSlug] = index[tagSlug] || { slug: tagSlug, name, posts: [] }
      index[tagSlug].posts.push({ slug, title, year: date ? Number(date.slice(0, 4)) : null })
    })
  })

  return Object.values(index).sort(
    (a, b) => b.posts.length - a.posts.length || a.name.localeCompare(b.name)
  )
}
