const favicon =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Crect width='32' height='32' rx='7' fill='%2310b981'/%3E%3Ctext x='16' y='23' text-anchor='middle' font-family='system-ui%2C sans-serif' font-size='20' font-weight='700' fill='white'%3EO%3C/text%3E%3C/svg%3E"

export default defineAppConfig({
  header: {
    title: 'Outelier',
    logo: {
      light: favicon,
      dark: favicon,
      alt: 'Outelier',
      favicon,
    },
  },
  seo: { titleTemplate: '%s - Outelier' },
  navigation: { sub: 'header' },
  search: { fts: true },
  github: {
    url: 'https://github.com/outelier/documentation',
    branch: 'main',
  },
  ui: {
    colors: {
      neutral: 'neutral'
    },
    input: {
      defaultVariants: {
        variant: 'subtle'
      }
    },
    select: {
      defaultVariants: {
        variant: 'subtle'
      }
    },
    textarea: {
      defaultVariants: {
        variant: 'subtle'
      }
    },
    selectMenu: {
      defaultVariants: {
        variant: 'subtle'
      }
    },
    inputMenu: {
      defaultVariants: {
        variant: 'subtle'
      }
    },
    inputNumber: {
      defaultVariants: {
        variant: 'subtle'
      }
    },
    inputTags: {
      defaultVariants: {
        variant: 'subtle'
      }
    },
    inputDate: {
      defaultVariants: {
        variant: 'subtle'
      }
    },
    inputTime: {
      defaultVariants: {
        variant: 'subtle'
      }
    },
    pinInput: {
      defaultVariants: {
        variant: 'subtle'
      }
    }
  }
})
