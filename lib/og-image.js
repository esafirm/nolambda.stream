// Where scripts/og puts the image of a page, for example /static/og/posts/new-blog.png
export const ogImagePath = (page) => `/static/og${page === '/' ? '/index' : page}.png`
