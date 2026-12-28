---
# https://vitepress.dev/reference/default-theme-home-page
layout: home

hero:
  name: Aquila CMS
  text: A CMS for Java websites
  tagline: A headless content management system (it serves content through a JSON API) that a Java website, built with Spring Boot, adds as one dependency.
  actions:
    - theme: brand
      text: Your first site
      link: /start/first-site
    - theme: alt
      text: Install
      link: /start/installation

features:
  - title: Content types are Java classes
    details: You write each content type as a class in your site's own code.
  - title: An admin
    details: Content is edited at /cms/admin/, behind a login.
  - title: Drafts and media
    details: Items can be drafts until you publish them, and uploaded files go in a media library.
  - title: A JSON API
    details: A front end of your own reads the published content as JSON.
---

## Install

This installs `aquila`, the command-line tool that creates and runs sites. It needs a JDK, version 25 or newer; see also
the [systems it runs on](/start/installation#systems) and [what else it needs](/start/installation#what-you-need).

```sh
curl -fsSL https://github.com/Aquila-Dev-HQ/aquila-cli/releases/latest/download/install.sh | sh
```

Then create a site:

```sh
aquila new my-site
```
