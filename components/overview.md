# Overview and installing

After this page you know what the components module gives you, and you can add it to a site, offer its blocks in a
template and place one on a page.

`aquila-components` is the components module of Aquila CMS: sixteen ready-made [blocks](/pages/blocks) for the pages
module, styled from the values of the design system module. You write no Java and no HTML to use them.

## What you get

- **[Sixteen blocks](/components/blocks)**: hero, call to action, card grid, feature list, code sample, image, button,
  promo panel, accordion, image gallery, quote, statistics, logo row, video, table and divider.
- **[Variants](/components/variants)**: an editor chooses how a block looks, such as a dark hero. Each variant is drawn
  by a template of its own. You can add variants, and replace the module's templates with yours.
- **[Styles](/components/styles)** in Sass, compiled by your site's own build. Every colour, space, radius, font and
  breakpoint in them comes from [your design values](/design/values), so a change to those changes the blocks.

The blocks use no JavaScript. The module adds no screen to the admin and no tables to your database.

## What it needs

Release 0.1.0 is on Maven Central, built for these releases:

| Piece | Version |
|---|---|
| The platform, `aquila-cms` | 0.1.0 |
| The [pages module](/pages/overview), `aquila-page` | **0.2.0** |
| The [design system module](/design/overview), `aquila-design` | 0.1.0 |

**Version 0.1.0 of the pages module is not enough**, and it is the one that `aquila new --with page` writes. Set the
version as shown [below](#the-dependency). With the old one the site does not start, and
[the message](/pages/errors#components-module) says what to change:

```text
aquila-components needs version 0.2.0 or later of aquila-page, and this site has an older one; set <aquila-page.version> in the site's pom.xml to 0.2.0
```

## Install it

Two steps add the module to a site that has the other two: a dependency and a line of Sass. If yours lacks one of them,
start with these:

1. **The pages module.** Create the site with `aquila new my-site --with page`, or
   [add the module](/pages/overview#in-a-site-you-already-have) to a site you have.
2. **The design system module.** Follow [its steps](/design/overview#install-it), up to the two Sass files: the
   dependency, the two build steps, `site.scss` and `_values.scss`. The build steps unpack the Sass of every module you
   add, this one's too, so there is no other build step to write.

### The dependency

In `pom.xml`, the lines under `<properties>` should say this. The first is there already in a site made with
`--with page`, with `0.1.0`:

```xml
<aquila-page.version>0.2.0</aquila-page.version>
<aquila-design.version>0.1.0</aquila-design.version>
<aquila-components.version>0.1.0</aquila-components.version>
```

Add the module to `<dependencies>`, after `aquila-design`:

```xml
<!-- Ready-made blocks for the pages, styled from the design values. -->
<dependency>
  <groupId>dev.aquila-cms</groupId>
  <artifactId>aquila-components</artifactId>
  <version>${aquila-components.version}</version>
</dependency>
```

There is nothing to register: Spring Boot switches the module on because the library is there
([Starter + auto-configuration](/reference/spring#starter-auto-configuration)).

### The line of Sass

Add the last line of these to `src/main/sass/site.scss`:

```scss
// src/main/sass/site.scss
@use 'values';
@use 'aquila/design';
@use 'aquila/components';
```

It has to come after `values`. To load the styles of some blocks only, see
[All of them or some](/components/styles#all-or-some).

### The page's template file {#template-file}

The file that `--with page` writes, `src/main/resources/templates/pages/content.html`, doesn't link the stylesheet, and
keeps the page in a narrow column. This one links it and lets the blocks have the whole width, so that a coloured
background reaches both edges of the window:

```html
<!DOCTYPE html>
<html lang="en" xmlns:th="http://www.thymeleaf.org">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title th:text="${page.title}">Page title</title>
  <link rel="stylesheet" href="/css/site.css">
</head>
<body>
  <main><aquila:slot name="content"/></main>
</body>
</html>
```

It differs from the original in three ways:

- **The `<link>`** is new. Without it the blocks have no styles.
- **The `<style>` block is gone.** Its `max-width` on `body` is the narrow column. The blocks work in one too: to keep
  it, see [Link the stylesheet](/design/overview#link-the-stylesheet). In a page of the full width, the pages module's
  "Rich text" needs [a rule of yours](/components/styles#rich-text), or it touches the edge of the window.
- **The `<h1>` with the page's title is gone**, because a hero writes an `<h1>` of its own. If your pages don't all
  begin with a hero, keep the `<h1>` here and have editors choose another "Heading level" in the hero, so that a page
  has one `<h1>`. In a page of the full width it touches the edge of the window, as rich text does: write it as
  `<h1 class="page-title" th:text="${page.title}">Page title</h1>`, and add `.page-title` to
  [the rule for rich text](/components/styles#rich-text).

### Run the site

```sh
aquila run
```

To check that both steps worked, open `http://localhost:8080/css/site.css`: it has rules for `.aq-hero`. In the admin,
the list of blocks for a slot has "Hero", as the next section shows.

## Place a block

The blocks can be used once a [template](/pages/templates#the-template-in-the-admin) offers them. In the admin:

1. **Templates**, New, or open the one you have. The name is yours to choose; the file is `pages/content`.
2. Under **Slots**, press Add and type the key `content`.
3. In that slot, under **Blocks allowed in this slot**, press Add and choose "Hero". Do the same for every other block
   that editors may use there: each is a row of its own, and none is offered without one.
4. **Save.**

Then **Pages**, New: type a title, choose the template, and in the slot choose "Hero" from the "Add block" menu. The
dialog has two tabs. "Content" has the block's texts and pictures; "Style" has its [variant](/components/variants) and
the level of its heading. Fill in the heading, press "Save block", save the page and publish it.

### With the API {#with-the-api}

A script can do the same through the [admin's API](/reference/api#admin), after the [login](/reference/api#login-flow).
Two requests create a template and a page. The first is `POST /cms/api/admin/types/page-template/items`:

```json
{"data": {"name": "Content page", "file": "pages/content",
  "slots": [{"key": "content", "blocks": [{"block": "aq-hero"}, {"block": "aq-card-grid"}]}]}}
```

The answer has the template's `id`, and an `_id` for each row in `data.slots[0].blocks`. The second is
`POST /cms/api/admin/types/page/items`, with that `id` as `template`, and the `_id` of a block's row as its `source`:

```json
{"data": {"title": "Hello", "template": 1, "blocks": [
  {"_type": "aq-hero", "slot": "content", "source": "<_id of the hero's row>", "heading": "Hello", "variant": "dark"},
  {"_type": "aq-card-grid", "slot": "content", "source": "<_id of the card grid's row>",
   "cards": [{"title": "First", "picture": 1}, {"title": "Second"}]}
]}}
```

The other fields have the [keys of the blocks](/components/blocks). A picture is the id of its file in the media library,
and "Button page" the id of a page. The page is a draft until you `POST` to
`/cms/api/admin/types/page/items/{id}/publish`.

## The names of the blocks {#names}

Every name that a developer meets begins with `Aq` or `aq-`, so that the module's blocks can't meet yours. For the hero:

| What | Name |
|---|---|
| The class | `AqHeroBlock` |
| The stored name, also used in the [configuration of variants](/components/variants#add-a-variant) | `aq-hero` |
| The template file of the standard look | `blocks/aq-hero.html` |
| The template file of a variant | `blocks/aq-hero--<key>.html`, such as `blocks/aq-hero--dark.html` |
| The CSS classes | `aq-hero`, `aq-hero__heading`, `aq-hero--dark` |
| The element that the pages module writes around it | `<div class="block block-aq-hero">` |
| What an editor sees | "Hero" |

The one name without the prefix is the block's Sass file, `aquila/components/hero`.

**A `HeroBlock` of your own lives beside the module's.** It is stored as `hero` and drawn by `blocks/hero.html`, and
both can be on one page. In a template's form, the list of blocks for a row then has "Hero" twice. Give each row a
**Name**, such as "Hero" and "Our own hero": the "Add block" menu shows those names. You can also give one of the
blocks another label, as below.

## Labels {#labels}

To change what an editor sees, put the class's name in your
[messages file](/basics/content-types#labels-the-messages-file), or the class and a field:

```properties
# src/main/resources/messages.properties
AqHeroBlock=Banner
AqHeroBlock.heading=Title
```

The labels of the variants are [set in the configuration](/components/variants#another-label).

**If your site has a `messageSource` bean of its own** (the object that looks up texts by their key:
[`MessageSource`](/reference/spring#messagesource)), the module adds its labels behind it, and your texts win. That
works for the classes that Spring brings, which can have a *parent*, a second source that is asked for what the first
lacks. A class of your own that implements only `MessageSource` can't. The site still works, but editors see "Aq hero"
in place of "Hero", and the log says once at startup:

```text
The message source C cannot have a parent, so the page blocks of aquila-components are listed by their class names; to change that, answer keys such as AqHeroBlock there.
```

`C` is the class of your source. Have it answer these keys, which are the names of the classes:

```properties
AqHeroBlock=Hero
AqCallToActionBlock=Call to action
AqCardGridBlock=Card grid
AqFeatureListBlock=Feature list
AqCodeSampleBlock=Code sample
AqImageBlock=Image
AqButtonBlock=Button
AqPromoPanelBlock=Promo panel
AqAccordionBlock=Accordion
AqImageGalleryBlock=Image gallery
AqQuoteBlock=Quote
AqStatisticsBlock=Statistics
AqLogoRowBlock=Logo row
AqVideoBlock=Video
AqTableBlock=Table
AqDividerBlock=Divider
# the items inside some of them
AqCard=Card
AqFeature=Feature
AqAccordionItem=Item
AqStatistic=Statistic
AqLogo=Logo
```

## Switching it off

Set `aquila.components.enabled` to `false` in `application.yml` to have none of the blocks. Blocks of the module that
are on a page already are then skipped, as when
[a block's class has gone from the code](/pages/blocks#blocks-on-a-page). The module is also off when the pages module
is. The properties are listed on [Properties](/reference/properties).

There is no property that chooses which blocks exist. The rows of your templates decide which ones editors can use.

## Limits {#limits}

- **No JavaScript**, so no carousel, no enlarged picture on a click and no coloured code. The accordion opens and closes
  by itself, because the browser does that.
- **An address that an editor types with a `/` in front**, such as `/about`, is written as it is: no
  context path (a path that a whole site runs under) is put in front. Aquila CMS
  [does not support one](/further/limits#context-paths) in 0.1.0 anyway. To link to a page of the site, better choose it
  under "Button page": the link then follows the page when its address changes.
- **A picture that is a link needs alternative text**, in the image and the logo row. It is set on the picture in the
  media library. Without it, the link has no name for a screen reader.
- **Videos are YouTube's only.** See [Video](/components/blocks#video), also for what a site with a
  `Content-Security-Policy` has to allow.
- **The accordion's formatted text is cleaned when it is saved**, as every
  [rich text](/reference/api#behaviours-worth-knowing) is, and not again when the page is drawn. HTML that reaches the
  database in another way, such as an SQL script, is sent to visitors as it is.
- **Wide tables and long lines of code scroll inside their box.** The box is not made reachable with the keyboard; that
  is left to the browser.
- **Linux**, like the platform (see [Systems](/start/installation#systems)).
- **Not tried:** PostgreSQL with this module, a browser other than Chromium, a real phone, a screen reader, and playing
  a video. The module's own tests use H2.

The module is in the repository [`aquila-components`](https://github.com/Aquila-Dev-HQ/aquila-components), under the
Apache License 2.0.

Next: [The blocks](/components/blocks).
