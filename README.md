## Nolambda Blog

Based on this template: https://vercel.com/templates/next.js/tailwind-css-starter-blog

### Note to self

I rarely update this blog, so for reminder here are important file if you need to update soemthing

| File                     | Description       |
| ------------------------ | ----------------- |
| `data/posts`             | Blog post         |
| `data/authors`           | Author profile    |
| `data/headerNavLinks.js` | Header navigation |
| `data/siteMetadata.ts`   | Site metadata     |

### Development

```
pnpm install
pnpm dev

For more, read the `package.json`
```

### API and deploy

The site is a static export served by a Cloudflare Worker. The API routes live in `worker/`, headers and redirects in `public/_headers` and `public/_redirects`.

```
pnpm dev:api   # API routes, run next to pnpm dev
pnpm build && pnpm serve   # the whole site as it runs on Cloudflare
pnpm run deploy
```

`GEMINI_API_KEY` is read from `.env` locally, and from `wrangler secret put GEMINI_API_KEY` in production.
