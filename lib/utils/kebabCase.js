// The default import, so that Node can load it too. It is a CommonJS package.
import GithubSlugger from 'github-slugger'

const kebabCase = (str) => GithubSlugger.slug(str)

export default kebabCase
