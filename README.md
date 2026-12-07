# Outelier documentation

[Source](https://github.com/outelier/documentation) for the public Outelier documentation at <https://outelier.dev/>.

Write Markdown in `content/`. [Docus](https://docus.dev) renders the homepage, Getting Started, the four product sections, and `/references`. The site origin in `nuxt.config.ts` supplies the canonical URLs, `robots.txt`, and `sitemap.xml`.

## Local development

```bash
pnpm install --frozen-lockfile
pnpm dev
```

## Static build

Run `pnpm exec nuxt generate` to build the site into `.output/public`.

For contributor guidance, build sequencing, CI details, and release runbooks, use the maintainer documentation in [`outelier/core/docs`](https://github.com/outelier/core/tree/main/docs). That material does not belong in this public site.
