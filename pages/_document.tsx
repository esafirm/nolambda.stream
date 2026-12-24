import Document, { Html, Head, Main, NextScript } from 'next/document'

// With `scrollRestoration` in next.config.ts nobody restores the scroll position on a reload. This runs
// before the first paint, so the page does not jump.
const keepScrollOnReload = `(function () {
  var key = "reload-scroll"
  addEventListener("pagehide", function () {
    try { sessionStorage.setItem(key, JSON.stringify([location.pathname, scrollY])) } catch (e) {}
  })
  try {
    var saved = JSON.parse(sessionStorage.getItem(key))
    var type = performance.getEntriesByType("navigation")[0].type
    if (type !== "navigate" && saved[0] === location.pathname) scrollTo({ top: saved[1], behavior: "instant" })
  } catch (e) {}
})()`

class MyDocument extends Document {
  render() {
    return (
      <Html
        lang="en"
        className="scroll-smooth"
        data-scroll-behavior="smooth"
        suppressHydrationWarning
      >
        <Head>
          <link
            rel="apple-touch-icon"
            sizes="180x180"
            href="/static/favicons/apple-icon-180x180.png"
          />
          <link
            rel="icon"
            type="image/png"
            sizes="32x32"
            href="/static/favicons/favicon-32x32.png"
          />
          <link
            rel="icon"
            type="image/png"
            sizes="16x16"
            href="/static/favicons/favicon-16x16.png"
          />
          <link rel="manifest" href="/static/favicons/manifest.json" />
          <meta name="msapplication-TileColor" content="#000000" />
          <meta name="theme-color" media="(prefers-color-scheme: light)" content="#fff" />
          <meta name="theme-color" media="(prefers-color-scheme: dark)" content="#000" />
          <link rel="alternate" type="application/rss+xml" href="/feed.xml" />
        </Head>
        <body className="bg-white text-black antialiased dark:bg-gray-900 dark:text-white">
          <Main />
          <script dangerouslySetInnerHTML={{ __html: keepScrollOnReload }} />
          <NextScript />
        </body>
      </Html>
    )
  }
}

export default MyDocument
