# Overview and installing

After this page you know what the pages module gives you and the words it uses, and you can add it to a site.

`aquila-page` is the pages module of Aquila CMS: with it, pages are made in the admin and the site draws them on the
server.

A content manager creates a page in the admin, picks a template, fills the template's slots with blocks (a banner, some
text) and publishes it. Visitors see it at `/{slug}`, drawn on the server with Thymeleaf, a template engine that fills
HTML files with data on the server ([Thymeleaf](/reference/spring#thymeleaf)). You write the template files and the
blocks; the templates themselves are made in the admin. The demo site
([`aquila-demo`](https://github.com/Aquila-Dev-HQ/aquila-demo)) uses it: `templates/pages/content.html`, `HeroBlock`
and `LatestPostsData`.

| Word | What it is | Where it is made |
|---|---|---|
| Template file | An HTML file in `templates/pages/` with slot tags in it | in code |
| Block | A piece of a page: a class with fields, and a view file | in code |
| Page controller | Optional: a class that loads data for the pages of a template | in code |
| Template | A name, a template file, perhaps a page controller, and the blocks each slot allows | in the admin |
| Page | A title, a template, and the blocks in its slots | in the admin |

## Install it

Release 0.2.0 is on Maven Central, built for the platform's release 0.1.0.

### In a new site

Create the site with `aquila new my-site --with page`: see
[Create a site and run it](/start/installation#create-a-site-and-run-it). What `--with page` adds is listed on
[What a site contains](/start/site-layout#worth-knowing).

Until the tool's next release, `--with page` writes version `0.1.0` of the module. For 0.2.0, change this line under
`<properties>` in the site's `pom.xml`:

```xml
<!-- pom.xml -->
<aquila-page.version>0.2.0</aquila-page.version>
```

### In a site you already have

A site adds one dependency to its `pom.xml`:

```xml
<dependency>
  <groupId>dev.aquila-cms</groupId>
  <artifactId>aquila-page</artifactId>
  <version>0.2.0</version>
</dependency>
```

**That is all the wiring.** It brings `aquila-cms` and Thymeleaf with it, creates its own tables (`aquila_page` and
`aquila_page_template`), and adds "Pages" and "Templates" to the admin's sidebar. Spring Boot switches the module on by
itself because the library is there, which is called auto-configuration
([Starter + auto-configuration](/reference/spring#starter-auto-configuration)). A site that did not have Aquila CMS
before also needs what
[Adding Aquila to a site you already have](/start/installation#adding-aquila-to-a-site-you-already-have) lists.

### Then make a template

[Make a template](/pages/templates) in the admin. A page can't be saved without one, and the module ships none. It does
ship one block, "Rich text".

## From 0.1.0 {#from-010}

Change the module's version number to `0.2.0`. If your `pom.xml` has `<aquila-page.version>` under `<properties>`, as
a site made with `--with page` does, change it there; if not, in the `<version>` of the `aquila-page` dependency.
The platform stays at 0.1.0 and there is no new migration.

**Look for a method called `viewName()`, with no parameters, in your own blocks.** The module now has a method of that
name. A `protected` or `public String viewName()` of yours now chooses the block's view. With another return type, or
`static`, `private` or without an access word, the site no longer compiles. Rename your method, or, where you want the
usual view, have it return null (see [Another view for a block](/pages/blocks#another-view-for-a-block)). Without such
a method, your blocks look and behave as before.

New in 0.2.0, for the blocks that want them:

- **[Tabs in a block's dialog](/pages/blocks#tabs-in-a-blocks-dialog)**, to keep content and settings apart.
- **[Another view for a block](/pages/blocks#another-view-for-a-block)**, chosen for each placed block.

## Switching it off

- **To switch it off**, set `aquila.page.enabled=false`: no page type, no page URLs, no templates, and its migrations
  don't run (tables made earlier stay). It is also off when `aquila.cms.enabled=false`, and in an application that is
  not a servlet web application, the kind of web application that Spring MVC serves
  ([the conditions](/reference/spring#conditionalonproperty-conditionalonwebapplication)).
- **A site whose own classes build on the page can't switch it off that way.** With the module off, a site that
  [replaces the page](/pages/templates#replacing-the-page) or [extends it](/pages/templates#extending-the-page) no longer
  starts: its class still points at a part of the module that isn't there. Take those classes out as well.

## Also worth knowing

- **`@EntityScan`.** This annotation names the packages in which Spring looks for entities, the classes mapped to tables
  ([`@EntityScan`](/reference/spring#entityscan-enablejparepositories)). If your site declares one, it must include
  `dev.aquilacms.page` (and `dev.aquilacms.cms`).
- **Migrations.** The module runs its own, with a history table of its own: see
  [The order of migrations](/basics/migrations#the-order-of-migrations). The module's tests run its PostgreSQL migration
  against a real PostgreSQL 17 server, and the release workflow stops if they are skipped.
- **Admin API.** The module adds two addresses for the admin, one with the template files and their slots and one with
  the tabs of the blocks: see [the API reference](/reference/api#admin). Templates themselves are items of the type
  `page-template`.
- **Before you go live**, read what [a ticked home page](/pages/urls#the-home-page) replaces, and how page URLs meet
  [your security rules](/pages/urls#page-urls-and-what-wins-over-a-page).
- **How it is built.** [Writing a module](/modules/overview) explains the mechanisms this module is built from (its
  migrations, its editors in the admin, selects whose choices come from code, the home page rule).
- **Source and licence.** The module is in the repository
  [`aquila-page`](https://github.com/Aquila-Dev-HQ/aquila-page), under the Apache License 2.0.

Next: [Templates](/pages/templates).
