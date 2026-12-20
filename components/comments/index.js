import siteMetadata from '@/data/siteMetadata'
import dynamic from 'next/dynamic'

const DisqusComponent = dynamic(
  () => {
    return import('@/components/comments/Disqus')
  },
  { ssr: false }
)

const Comments = ({ frontMatter }) => {
  if (siteMetadata.comment?.provider !== 'disqus') return <></>
  return (
    <div id="comment">
      <DisqusComponent frontMatter={frontMatter} />
    </div>
  )
}

export default Comments
