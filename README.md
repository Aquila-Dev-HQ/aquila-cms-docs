# Aquila CMS documentation

This repository is the source of the documentation site of Aquila CMS, a headless content management system for Java
websites built with Spring Boot. The site is at <https://docs.aquila-cms.dev> and is made with
[VitePress](https://vitepress.dev/).

The other repositories:

- [`aquila-cms`](https://github.com/Aquila-Dev-HQ/aquila-cms): the platform, the CMS itself.
- [`aquila-page`](https://github.com/Aquila-Dev-HQ/aquila-page): the pages module.
- [`aquila-design`](https://github.com/Aquila-Dev-HQ/aquila-design): the design system module.
- [`aquila-components`](https://github.com/Aquila-Dev-HQ/aquila-components): the components module, ready-made blocks for pages.
- [`aquila-cli`](https://github.com/Aquila-Dev-HQ/aquila-cli): the `aquila` command-line tool, which creates and runs sites.
- [`aquila-demo`](https://github.com/Aquila-Dev-HQ/aquila-demo): a complete site using the platform and the pages module.

Licence: Apache License 2.0 (see [`LICENSE`](LICENSE)).

## Working on the site

You need [Node.js 24](https://nodejs.org/) (24.2 or newer). In this folder:

```
npm ci              # once: fetches VitePress
npm run docs:dev    # serves the site and reloads it as you edit
npm run docs:build  # builds the finished site into .vitepress/dist, then checks every link in it
npm test            # checks the pages against the sidebar, the text rules and the anchors
```

Every push to `main` builds the site and publishes it.
