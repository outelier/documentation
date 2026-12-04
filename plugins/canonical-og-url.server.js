// Docus builds og:url from site.url + route.path and ignores app.baseURL.
// The canonical link already includes the configured base, so make og:url
// match it at render time instead of duplicating URL construction.
export default defineNuxtPlugin((nuxtApp) => {
  nuxtApp.hooks.hook('app:rendered', ({ ssrContext }) => {
    if (!ssrContext?.head) return
    ssrContext.head.use({
      key: 'outelier:canonical-og-url',
      hooks: {
        'tags:afterResolve'(ctx) {
          const canonical = ctx.tags.find((tag) => {
            if (tag.tag !== 'link' || !tag.props) return false
            return Array.isArray(tag.props.rel)
              ? tag.props.rel.includes('canonical')
              : tag.props.rel === 'canonical'
          })
          const href = canonical?.props?.href
          if (!href) return
          for (const tag of ctx.tags) {
            if (tag.tag === 'meta' && tag.props?.property === 'og:url') {
              tag.props.content = href
            }
          }
        },
      },
    })
  })
})
