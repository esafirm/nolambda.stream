import { Fragment } from 'react'
import Link from '@/components/Link'
import kebabCase from '@/lib/utils/kebabCase'

export default function TagLinks({ tags }) {
  return tags.map((tag, index) => (
    <Fragment key={tag}>
      {index > 0 && ', '}
      <Link
        href={`/tags/${kebabCase(tag)}`}
        className="transition-colors hover:text-primary-700 dark:hover:text-primary-400"
      >
        {tag}
      </Link>
    </Fragment>
  ))
}
