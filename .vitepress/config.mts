import { defineConfig } from 'vitepress'
import sidebar from './sidebar.mts'

// https://vitepress.dev/reference/site-config
export default defineConfig({
  lang: 'en-GB',
  title: 'Aquila CMS',
  description: 'Documentation of Aquila CMS, a content management system for Java websites built with Spring Boot',
  cleanUrls: true,
  // These two are about the repository, not pages of the site.
  srcExclude: ['README.md', 'SECURITY.md'],
  markdown: {
    config(md) {
      // A heading may end with {#anchor}. The label of its permalink is made before that is taken off the heading,
      // so take it off the label too.
      md.core.ruler.push('anchor_out_of_permalink_label', (state) => {
        for (const token of state.tokens.flatMap((token) => token.children ?? [])) {
          const label = token.type === 'link_open' && token.attrGet('aria-label')
          if (label) token.attrSet('aria-label', label.replace(/\s*\{#[^}]*\}(?="$)/, ''))
        }
      })
    }
  },
  themeConfig: {
    // https://vitepress.dev/reference/default-theme-config
    search: { provider: 'local' },
    // "On this page" lists the ## and the ### headings.
    outline: [2, 3],

    nav: [
      { text: 'Docs', link: '/start/introduction' },
      // The version of Aquila CMS that these pages describe.
      { text: '0.1.0', link: 'https://github.com/Aquila-Dev-HQ/aquila-cms/releases/tag/v0.1.0' }
    ],

    sidebar,

    socialLinks: [
      { icon: 'github', link: 'https://github.com/Aquila-Dev-HQ' }
    ]
  }
})
