# Reading content

After this page you can read your content over HTTP: list it, filter it, sort it, take it page by page and get one
item. No login is needed, and every address and parameter is in the [API reference](/reference/api).

The examples read the two articles that [Your first site](/start/first-site#read-them-from-the-api) publishes. Each
answer is one long line, laid out here; your dates are different.

## List

A list is at the type's `apiId`. Without a `sort`, the articles come newest published first:

```sh
curl -s "http://localhost:8080/cms/api/content/article"
```

The answer has the items of one page in `items`, and in `total` how many there are on all pages. Here the lines of each
item but its title are left out:

```json
{
  "items": [
    { ..., "data": { "title": "New opening hours", ... } },
    { ..., "data": { "title": "We are open", ... } }
  ],
  "total": 2
}
```

## Filter

The admin list and the public list share one query builder that runs in the database.

Name a field and the value it must have. A space in an address is written `%20`:

```sh
curl -s "http://localhost:8080/cms/api/content/article?title=We%20are%20open"
```

```json
{
  "items": [
    {
      "id": 1,
      "slug": "we-are-open",
      "publishedAt": "2026-12-28T12:22:18.936766Z",
      "updatedAt": "2026-12-28T12:22:18.937280Z",
      "data": {
        "title": "We are open",
        "body": "<p>Come in and say hello.</p>"
      }
    }
  ],
  "total": 1
}
```

A query parameter with no meaning of its own filters on the field of that name, by equality: `?category=NEWS`,
`?featured=true`, `?author=3` (a link filters by the target's id), `?tags=news` (the item has that tag). A filter works
on **any simple, tags or link field** (text, long text, number, boolean, date, date-time, enum, link and tags);
`@CmsField(filterable = true)` only adds the admin dropdown. Rich text, media, `links` and `repeater` fields cannot be
filtered, and in the public API neither can a link to a type the public API does not serve ([it is not a public
field](/basics/fields#field-types-validation-and-the-capability-columns)). The parameters with a meaning of their own
are `limit`, `offset`, `sort` in the public API and `q`, `status`, `sort`, `offset`, `limit` in the admin list; [no
field may have one of those names](/basics/fields#cmsfield-on-a-field).

## Sort

Name a field to sort by. `sort=title` puts the articles in the order of their titles:

```sh
curl -s "http://localhost:8080/cms/api/content/article?sort=title"
```

The order is New opening hours, then We are open. With a minus, the order is the other way round:

```sh
curl -s "http://localhost:8080/cms/api/content/article?sort=-title"
```

The answer is the same two items, here with the lines of each but its title left out:

```json
{
  "items": [
    { ..., "data": { "title": "We are open", ... } },
    { ..., "data": { "title": "New opening hours", ... } }
  ],
  "total": 2
}
```

Several keys may be comma-separated. Sortable keys are the type's simple
fields (text, long text, number, boolean, date, date-time, enum), **link fields** (sorted by the target's title), the
fields of its extensions, and `createdAt`, `updatedAt` and, for a `Publishable` type, `slug` and `publishedAt`. Rich
text, media, tags, `links` and `repeater` fields cannot be sorted on, and a public request cannot sort on a link to a
type the public API does not serve. [`@CmsType(defaultSort)`](/basics/content-types#cmstype-on-the-class) must be one of
these keys. Admin lists use the whole default; **public lists leave out a default key that names a field the public API
does not show** (such a link), so the public order reveals nothing about it, and use the remaining keys, or the usual
order (newest published first for a `Publishable` type, else most recently updated) when none is left. Startup logs a
WARN naming the type and the key. Ties are broken by id, newest first, so paging never repeats a row.

Where a value is `NULL`, H2 sorts it first when ascending and PostgreSQL last, so the order of items
with an empty value differs between the two databases.

The errors that stop a site at startup, a wrong `defaultSort` among them, are on
[Startup errors](/further/startup-errors).

## Page size

`limit` says how many items one answer has, and `offset` how many to skip first. This asks for the second page of one
item each:

```sh
curl -s "http://localhost:8080/cms/api/content/article?limit=1&offset=1"
```

```json
{
  "items": [
    {
      "id": 1,
      "slug": "we-are-open",
      "publishedAt": "2026-12-28T12:22:18.936766Z",
      "updatedAt": "2026-12-28T12:22:18.937280Z",
      "data": {
        "title": "We are open",
        "body": "<p>Come in and say hello.</p>"
      }
    }
  ],
  "total": 2
}
```

`limit` defaults to **20** in the public API and **25** in the admin list, and both are capped at
**100** (a larger value is quietly lowered). `limit` below 1 or `offset` below 0 is a 400.

## One item

One item is at its slug, the name in addresses that an item of a `Publishable` type has:

```sh
curl -s "http://localhost:8080/cms/api/content/article/we-are-open"
```

```json
{
  "id": 1,
  "slug": "we-are-open",
  "publishedAt": "2026-12-28T12:22:18.936766Z",
  "updatedAt": "2026-12-28T12:22:18.937280Z",
  "data": {
    "title": "We are open",
    "body": "<p>Come in and say hello.</p>"
  }
}
```

An address of an item that is not there, or not published, is a 404. `-w` makes `curl` print the status after the
answer:

```sh
curl -s -w '\n%{http_code}\n' http://localhost:8080/cms/api/content/article/nothing-here
```

```text
{"detail":"No published article nothing-here","status":404,"title":"Not Found"}
404
```

## Bad values

A bad value in a query is a 400, never a 500: `?count=abc` on a number field, `?publishedAt=x`, an unknown filter key, a
sort on a rich text field. The body has an `errors` entry for the key.

The text of an article is rich text, so sorting on it is refused:

```sh
curl -s -w '\n%{http_code}\n' "http://localhost:8080/cms/api/content/article?sort=body"
```

```text
{"detail":"Validation failed","status":400,"title":"Validation failed","errors":{"sort":"cannot sort by 'body'"}}
400
```

## Lazy relations on list pages

`link`, `links`, `tags`, `media` and `mediaList` fields are lazy relations: Hibernate, the library that maps your
[entities](/reference/spring#jpa-entity-entity) to tables, loads each one when the response reads it, so a page of 25
items with an author link costs one query for the page and then one more per row (the "N+1" problem). Set
`spring.jpa.properties.hibernate.default_batch_fetch_size: 50` in your `application.yml` and Hibernate loads a relation
for up to 50 rows in one `IN (...)` query instead. It applies to your own queries too, and changes no results.

Next: [Showing content](/basics/showing-content).
