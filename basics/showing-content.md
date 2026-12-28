# Showing content

After this page your own Vue front end shows the content of your site: a list, one item, pictures, text and what to
do when something is not there. It reads the same public API as [Reading content](/basics/reading-content), through a
small TypeScript library, `@aquila-cms/client`, so that you write no `fetch` calls yourself.

You need Node 22.12 or newer and a site with published content. The examples read the two articles that
[Your first site](/start/first-site#read-them-from-the-api) publishes. A front end is one way to show content; a page
drawn by the site itself is the other, and [Pages](/pages/overview) is about that.

## A front end beside your site

The front end is a project of its own, with its own folder. If you have none yet, Vite's own command makes one. In the
folder of your site:

```sh
npm create vite@latest frontend -- --template vue-ts
```

If it asks whether to add Vite DevTools, and whether to install and start now, answer No to both: the second would
start a server before the front end is set up. Then:

```sh
cd frontend
npm install
```

Then add the library:

```sh
npm install @aquila-cms/client
```

The package needs Vue 3.5 or newer, which your front end provides. It is written in TypeScript and brings its own types.

**Send the CMS's addresses to your site.** The library asks for `/cms/api` on the server the page came from. While you
develop, the page comes from Vite's own server, which knows nothing of the CMS, so tell Vite to pass those addresses
on. In `frontend/vite.config.ts`:

```ts
import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

export default defineConfig({
  plugins: [vue()],
  server: {
    proxy: {
      '/cms': 'http://localhost:8080',
    },
  },
})
```

`/cms` covers both the API, at `/cms/api`, and the pictures, at `/cms/media`. If your site runs on [another
port](/start/installation#another-port), put that port in place of 8080.

**Show the articles.** Make `frontend/src/components/ArticleList.vue`:

```vue
<script setup lang="ts">
import { useEntries } from '@aquila-cms/client'

interface Article {
  title: string | null
  body: string | null
}

const { data: articles, total, loading, error } = useEntries<Article>('article', { sort: 'title' })
</script>

<template>
  <p v-if="error">The articles could not be loaded.</p>
  <p v-else-if="loading && !articles">Loading</p>
  <template v-else-if="articles">
    <p>{{ total }} articles</p>
    <article v-for="article in articles" :key="article.id">
      <h2>{{ article.data.title }}</h2>
      <div v-if="article.data.body" v-html="article.data.body" />
    </article>
  </template>
</template>
```

`'article'` is the type's `apiId`, and the second argument takes the same [`limit` and
`offset`](/basics/reading-content#page-size) and the same [`sort`](/basics/reading-content#sort) as the API. Each item
has `id`, `slug`, `publishedAt`, `updatedAt` and, in `data`, the fields of your type. The body is rich text: HTML that
the server has already sanitised, so it can be rendered with `v-html`.

Put the component on the page. Replace everything in `frontend/src/App.vue` with:

```vue
<script setup lang="ts">
import ArticleList from './components/ArticleList.vue'
</script>

<template>
  <ArticleList />
</template>
```

Start your site if it is not running, and in `frontend` start Vite:

```sh
npm run dev
```

**Check.** Vite prints an address, `http://localhost:5173/` unless that port is taken. Open it: the page says
"2 articles" and shows New opening hours, then We are open, each with its text. In a second terminal, this shows that
the articles come through Vite:

```sh
curl -s "http://localhost:5173/cms/api/content/article?sort=title"
```

## `useEntries` and `useEntry` {#useentries-and-useentry}

`useEntries` reads a list and `useEntry` one item, by its slug. (A type that is not `Publishable` has no slugs: its
items have `null` in `slug` and `publishedAt`, and `useEntry` takes the id, as a string.) This component shows the
article whose slug it is given. Make `frontend/src/components/ArticleDetail.vue`:

```vue
<script setup lang="ts">
import { useEntry } from '@aquila-cms/client'

interface Article {
  title: string | null
  body: string | null
}

const props = defineProps<{ slug: string }>()
const { data: article, loading, error } = useEntry<Article>('article', () => props.slug)
</script>

<template>
  <p v-if="error?.status === 404">There is no such article.</p>
  <p v-else-if="error">The article could not be loaded.</p>
  <p v-else-if="loading && !article">Loading</p>
  <article v-else-if="article">
    <h2>{{ article.data.title }}</h2>
    <div v-if="article.data.body" v-html="article.data.body" />
  </article>
</template>
```

Use it as `<ArticleDetail slug="we-are-open" />`, or give it the slug from your router.

Both accept a plain value, a ref or a getter, such as `() => props.slug` above. A paged list is a getter too. These
lines belong in a component whose template uses the three names; the project that Vite made refuses to build with a
name that nothing uses:

```ts
import { ref } from 'vue'
import { useEntries } from '@aquila-cms/client'

const page = ref(1)
const { data: articles, total, refresh } = useEntries('article', () => ({
  limit: 10, offset: (page.value - 1) * 10, sort: '-publishedAt',
}))
```

They fetch immediately, then whenever the arguments' values change (compared by content, so a getter returning a new but
equal object does not refetch). A blank slug makes no request and leaves `data` null.

- While a request is in flight the previous `data` stays, so a paged list does not flash empty.
- On success `data` is set and `error` cleared. On error `error` is set and `data` and `total` become `null`, so a 404 on
  a new slug never shows the old article.
- A newer request aborts the older one, and only the latest request writes state. Requests in flight are aborted when
  the component unmounts.
- `refresh()` refetches with the current arguments and resolves when this request finishes or is superseded by a newer
  one.

## Typing `data` {#typing-data}

The interface you give, `Article` above, describes `data`:

```ts
import type { CmsMedia } from '@aquila-cms/client'

interface Post {
  title: string | null
  body: string | null
  cover: CmsMedia | null
}
```

Every field of `data` may be `null`: an empty field is. Declare each field as `T | null` and handle it. A plain
`interface` with no index signature works. What each kind of field holds in the API is in the last column of the table
of [field types](/basics/fields#field-types-validation-and-the-capability-columns).

## Media and rich text

A media field holds a `CmsMedia` (`id`, `url`, `altText`, `width`, `height`, `mimeType`). In the templates from here
on, `post` is one item with the `Post` above as its `data`: what `useEntry<Post>` gives you, or a prop of the type
`PublicEntry<Post>`, which the library exports too:

```vue
<img v-if="post.data.cover" :src="post.data.cover.url" :alt="post.data.cover.altText ?? ''"
     :width="post.data.cover.width ?? undefined" :height="post.data.cover.height ?? undefined" />
```

`url` starts at the root of the CMS, such as `/cms/media/1/cover.png`. That is why the proxy above passes on all of
`/cms`.

Rich text is HTML the server has already sanitised, so it can be rendered with `v-html`:

```vue
<div v-if="post.data.body" v-html="post.data.body" />
```

## Links to other items

A `link` field holds the item it points at as a `CmsLink` (`id`, `title`, `slug`), and a `links` field holds an array of
them. `slug` is `null` when the target type is not publishable. A link to an item that is not published, or is in the
trash, comes out as `null`, and a `links` array leaves such items out, so handle `null`:

```ts
import type { CmsLink } from '@aquila-cms/client'

interface Post {
  title: string | null
  author: CmsLink | null
  related: CmsLink[] | null
}
```

## Lists of records {#lists-of-records}

A [list of records](/basics/records) is a `repeater` field. It holds an array of records, in the order the editor put
them. Each record has `_type` (the name of its class), `_id` (stays the same across saves, so it works as a `:key`) and
its own fields, with media, links and rich text in the same shapes as above. `CmsRecord` adds the two underscore keys to
your own field types:

```ts
import type { CmsMedia, CmsRecord } from '@aquila-cms/client'

type Text = CmsRecord<{ _type: 'text'; heading: string | null }>
type Gallery = CmsRecord<{ _type: 'gallery'; images: CmsMedia[] | null }>

interface Post {
  title: string | null
  sections: (Text | Gallery)[] | null
}
```

```vue
<template v-for="section in post.data.sections ?? []" :key="section._id">
  <h2 v-if="section._type === 'text'">{{ section.heading }}</h2>
  <template v-else>
    <img v-for="image in section.images ?? []" :key="image.id" :src="image.url" :alt="image.altText ?? ''" />
  </template>
</template>
```

A record can hold a list of records of its own. The public API leaves out a record whose class no longer exists or whose
stored values no longer fit it, and, as for the item's own fields, a link field whose target type is not public.

## Not found and errors

Any answer that is not a success throws a `CmsError` with `status`, `detail` and, for a 400, `errors` (field key to
message). A network failure is a `CmsError` with `status: 0`. In `useEntries` and `useEntry` it appears in `error`:

```vue
<p v-if="error?.status === 404">There is no such article.</p>
<p v-else-if="error">The article could not be loaded.</p>
```

`useEntry` on an unknown slug gives `data = null` and `error.status === 404`; `useEntries` on an unknown type gives
`error.status === 404`.

## Plain functions

For code outside components, such as route guards and stores, the requests are plain functions: `listEntries`,
`getEntry` and, for the description of a type, `getType`. For example, in `frontend/src/articles.ts`:

```ts
import { CmsError, getEntry, getType, listEntries } from '@aquila-cms/client'

interface Article {
  title: string | null
  body: string | null
}

export async function latestArticles() {
  const { items } = await listEntries<Article>('article', { limit: 5 })
  return items
}

/** The article with this slug, or null if no published article has it. */
export async function findArticle(slug: string, signal?: AbortSignal) {
  try {
    return await getEntry<Article>('article', slug, { signal })
  } catch (e) {
    if (e instanceof CmsError && e.status === 404) return null
    throw e
  }
}

export async function articleFields() {
  const type = await getType('article')
  return type.fields
}
```

Path segments are URL-encoded. A request aborted through its `signal` rethrows the `AbortError`, not a `CmsError`.

`getType` describes a type: its `fields`, each with `key`, `label`, `type`, `required` and `options`. The `type` of a
field is one of the names in the table of [field
types](/basics/fields#field-types-validation-and-the-capability-columns); a link's `options.target` is the target type's
`apiId`. The record classes of a type are in `records`, by name (`type.records['gallery'].fields`), and the `options` of
a list of records are `{ records: string[], mixed: boolean }`: the names it may hold, and whether they can be of several
classes.

## Filters

```ts
useEntries('article', { filters: { title: 'We are open' } })
```

Filters become query parameters, matched by equality. Which fields can be filtered, and what a value looks like, is on
[Reading content](/basics/reading-content#filter); an unknown key or a value that does not fit is a 400, with the
reason in `error.errors`. A `select` takes the enum constant's name (`{ category: 'NEWS' }`) and a `link` the target
item's id (`{ author: 3 }`).

## Where the front end runs {#where-the-front-end-runs}

The library asks for `/cms/api` on the server the page came from, so nothing is configured when both come from one
place. There are three arrangements.

**While you develop.** Vite's server with the proxy, as above.

**Inside your site.** Files in the site's `src/main/resources/static` are served by the site
([What a site contains](/start/site-layout)), so a front end built into that folder comes from the same place as the
CMS. In `frontend/vite.config.ts`, beside `server`:

```ts
  build: {
    outDir: '../src/main/resources/static',
    emptyOutDir: true,
  },
```

`npm run build` then writes the front end there, in place of the welcome page that `aquila new` made, and after a
restart of the site it is at `/`. Three things to know:

- **The build empties that folder first.** Keep nothing else in `static`; files that belong to the front end go in
  `frontend/public`, which Vite copies along.
- **A page ticked as the home page takes `/` from it:** [What wins at `/`](/pages/urls#what-wins-at).
- **The site knows only the files.** An address that the front end's own router makes up, such as `/some/route`, answers
  404 when it is asked of the site directly.

**On another server.** Tell the library where the CMS is, once, for example in `frontend/src/main.ts`:

```ts
import { configureCms } from '@aquila-cms/client'

configureCms({ baseUrl: 'https://example.com/cms/api' })
```

A trailing slash on `baseUrl` is ignored. Two more things are needed then:

- **The site must allow the other server to read it.** A browser refuses an answer from another origin (scheme, host
  and port together) unless that server allows the origin. Set
  [`aquila.cms.cors.allowed-origins`](/reference/properties) in the site's `application.yml` to the origin the front
  end is served from, under the `aquila:` and `cms:` that the file already has ([where a setting
  goes](/start/configuration#where-a-setting-goes-in-the-file)):

  ```yaml
  aquila:
    cms:
      cors:
        allowed-origins: https://www.example.com
  ```

  A request that names any other origin is then refused with 403.
- **A picture's address has no server in it.** `url` is `/cms/media/...`, and so is the address of a picture inside
  rich text. Set [`aquila.cms.public-base-url`](/reference/properties) to the CMS's origin, `https://example.com`
  here, in the same way: the API then gives both with the full address.

Outside a browser, in Node or in a test, there is no server the page came from: call `configureCms` with a full address
there too. `createCmsClient({ baseUrl })` returns an independent `{ listEntries, getEntry, getType }` for a second CMS;
`useEntries` and `useEntry` always use the one that `configureCms` sets.

Next: [Overview and installing](/pages/overview).
