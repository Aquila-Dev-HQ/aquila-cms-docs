# API reference

Here you find every address of the HTTP API of Aquila CMS: what it takes, what it answers and who may call it. For a
first try of the public part, see [Reading content](/basics/reading-content).

Admin = needs a logged-in admin session (cookie `JSESSIONID`) **and**, for POST/PUT/DELETE, the CSRF header (below).
Errors from CMS endpoints are RFC 9457 `application/problem+json` (Spring's class for this form of error is
[`ProblemDetail`](/reference/spring#problemdetail)); validation failures are 400 with an `errors` map keyed by field
key. This includes framework errors such as a non-numeric id (400) and unexpected failures (500 with a generic message;
the cause is logged). The exceptions are 405 and 415 (for example a wrong HTTP method on a URL no CMS controller serves)
raised before any handler is chosen; they keep Spring Boot's default error JSON. A handler is the code that answers a
request, usually a method of a controller, and Spring finds it by asking each
[`HandlerMapping`](/reference/spring#handlermapping) in turn.

## Login flow

1. `GET /cms/api/admin/config` sets the cookie `CMS-XSRF-TOKEN`.
2. `POST /cms/api/admin/login` with JSON `{"username","password"}`, the cookie, and the header `X-CMS-XSRF-TOKEN` set to
   the cookie's value. Success is 200 and sets `JSESSIONID`.
3. Login **rotates** the CSRF token: the login response sets a new `CMS-XSRF-TOKEN`; use that value for every later
   mutating call.

## Public (no login)

| Method | Path | Auth | Purpose |
|---|---|---|---|
| GET | `/cms/api/content/{apiId}` | public | Items of a type: `{items, total}`. A `Publishable` type returns published items that are not in the trash; any other type is served only with `@CmsType(publicApi = true)` and answers 404 otherwise. Each item is `{id, slug, publishedAt, updatedAt, data}` (`slug` and `publishedAt` are `null` for a type that is not `Publishable`). Query: `limit` (default 20, at most 100), `offset`, `sort` (`-` for descending; default `-publishedAt` for a `Publishable` type, else `-updatedAt`), and every other parameter as an equality filter on a field. See [Reading content](/basics/reading-content) for which fields filter and sort. A bad `limit`, `offset`, filter value or key, or sort key is a 400 with an `errors` entry. |
| GET | `/cms/api/content/{apiId}/{key}` | public | One item. `{key}` is the **slug** for a `Publishable` type and the **id** for any other public type. A draft, a trashed item or anything else not visible is a 404. |
| GET | `/cms/api/types/{apiId}` | public | A public type's schema: `{apiId, name, description, titleFieldKey, fields: [{key, label, type, required, options}], records}`. `key` is the Java field name; `type` is one of `text`, `longText`, `richText`, `number`, `boolean`, `date`, `dateTime`, `select`, `tags`, `media`, `mediaList`, `link`, `links`, `repeater`; `options` carries a select's choices with their labels (an enum's constants, or what the [bean](/reference/spring#bean-injection) of `@CmsField(options = ...)`, an object that Spring creates and keeps, lists for [a select whose choices come from code](/modules/admin-plugins#a-select-whose-choices-come-from-code-cmsfield-options)) and, for a link, `target`: the target type's `apiId`. For a repeater `options` is `{records: [names], mixed}`, and the type's `records` describes each record class by name, nested ones too: `{"author-link": {name, label, fields}}` ([Lists of records](/basics/records)). Extension fields are listed as if they were the type's own. A link to a type the public API does not serve is [not listed](/basics/fields#field-types-validation-and-the-capability-columns). |
| GET | `/cms/media/{id}/{filename}` | public | A media file (long cache; SVGs are sandboxed). |
| GET | `/cms/api/admin/config` | public | `{"siteName": ..., "plugins": [...]}`; `plugins` lists the scripts and stylesheets of modules' [admin screens](/modules/admin-plugins). Also hands out the CSRF cookie. |

`data` holds **only the `@CmsField` fields**, keyed by field name, with the values of the table on
[Fields](/basics/fields#field-types-validation-and-the-capability-columns), which also says what a `link` or `links`
field shows in the public API.

## Admin

`{apiId}` is a content type's `@CmsType(apiId)`. An unknown one is a 404.

| Method | Path | Auth | Purpose |
|---|---|---|---|
| POST | `/cms/api/admin/login` | public | Log in (no session needed; CSRF header needed). |
| POST | `/cms/api/admin/logout` | admin session | Log out and rotate the CSRF token. |
| GET | `/cms/api/admin/me` | admin session | Current user, or 401. |
| GET | `/cms/api/admin/types` | admin session | The content types, read-only: per type `apiId`, `name`, `plural`, `description`, `titleFieldKey`, `publishable`, `softDeletable`, `publicApi`, `defaultSort`, `fields` (`key`, `label`, `help`, `type`, `required`, `listed`, `searchable`, `filterable`, `options`), `sections` (the form's groups: the type's own, then one per extension) and `records` (the record classes of its repeater fields, by name). This is what the admin app builds its lists and forms from. |
| GET | `/cms/api/admin/types/{apiId}` | admin session | One type, same shape. |
| GET | `/cms/api/admin/types/{apiId}/items` | admin session | List items. Query: `q` (case-insensitive search over the title and `searchable` fields), `status` (`ANY` (default, everything not in the trash), `DRAFT`, `PUBLISHED`, `TRASHED`), `sort`, `offset`, `limit` (default 25, at most 100), and every other parameter as an [equality filter](/basics/reading-content#filter). `DRAFT` / `PUBLISHED` need a `Publishable` type and `TRASHED` a `SoftDeletable` one, otherwise a 400. Response `{items, total}`; a row carries the live data and `hasPendingRevision`. |
| POST | `/cms/api/admin/types/{apiId}/items` | admin session | Create (201): `{slug?, data:{...}}`. A blank slug is generated from the title. 400 with `errors` keyed by field name on invalid data, or by the place inside a list of records (`links[1].url`). |
| GET | `/cms/api/admin/types/{apiId}/items/{id}` | admin session | One item as the editor sees it: the live data with any pending revision laid over it. `{id, typeApiId, title, data, publication:{slug,status,publishedAt}, hasPendingRevision, trashed, createdAt, updatedAt}` (`publication` is `null` for a type that is not `Publishable`). |
| PUT | `/cms/api/admin/types/{apiId}/items/{id}` | admin session | Update. On a published item this stores a pending revision and leaves the live row alone. |
| DELETE | `/cms/api/admin/types/{apiId}/items/{id}` | admin session | Delete (204). A `SoftDeletable` item goes to the trash; with `?permanent=true` it is deleted for good (only from the trash, otherwise 409). A type with no trash is deleted for good. A permanent delete is refused with 409 and a reason while something refers to the item. |
| POST | `/cms/api/admin/types/{apiId}/items/{id}/publish` | admin session | Publish (applies the pending revision). |
| POST | `/cms/api/admin/types/{apiId}/items/{id}/unpublish` | admin session | Back to draft (applies the pending revision first). |
| POST | `/cms/api/admin/types/{apiId}/items/{id}/discard` | admin session | Drop the pending revision (409 if there is none). |
| POST | `/cms/api/admin/types/{apiId}/items/{id}/restore` | admin session | Take an item out of the trash. |
| POST | `/cms/api/admin/types/{apiId}/bulk` | admin session | `{action, ids}` with `action` one of `publish`, `delete`, `restore`, `deletePermanently`. Each id is its own transaction, so one failure never stops the rest: `{succeeded: [ids], failed: [{id, title, error}]}`. A missing id or an id of another type is a failure entry, not an error. |
| GET | `/cms/api/admin/types/{apiId}/options` | admin session | Link-picker options: `[{id, title}]`. Query: `q` (title search), `limit` (default 20). |
| GET | `/cms/api/admin/media` | admin session | List media. |
| POST | `/cms/api/admin/media` | admin session | Upload (multipart, field `file`, optional `altText`). jpeg, png, webp, gif, svg, pdf only (sniffed from content). |
| PUT | `/cms/api/admin/media/{id}` | admin session | Change alt text. |
| GET | `/cms/api/admin/media/{id}/usage` | admin session | What uses this file: `[{typeApiId, itemId, title, via}]` (media fields, rich text, lists of records and pending edits). |
| DELETE | `/cms/api/admin/media/{id}` | admin session | Delete (refused while used). |
| GET | `/cms/api/admin/page/template-files` | admin session | Only with `aquila-page`: the template files with the slot tags in each, `[{view, slots}]`, ordered by view name (see [Pages](/pages/overview)). |
| GET | `/cms/api/admin/page/block-tabs` | admin session | Only with `aquila-page`: the tabs of each block that has more than one, `{block: [{name, label, keys}]}`, where `block` is the block's stored name and `keys` are the names of the fields on the tab (see [Blocks](/pages/blocks#tabs-in-a-blocks-dialog)). |

Anything else under `/cms/**` needs an admin session (401 otherwise, 403 for a missing CSRF token).

## Behaviours worth knowing

- **Pending edits.** Editing a published item stores the edit as a pending revision; the public API keeps serving the
  live row until Publish ([Drafts and trash](/basics/drafts-and-trash#drafts-trash-and-deleting), and
  [the admin screen](/basics/admin#drafts-of-published-items)).
- **Rich text.** Allowed tags: `p h2 h3 h4 strong em u s a ul ol li blockquote code pre br hr img`. Links may be
  `http`, `https`, `mailto` or root-relative (`/path`); links get `rel="nofollow noopener"`. Images are allowed only
  from the media library (the id is checked; the `src` is rebuilt by the server). Scripts, event handlers and
  `javascript:` links are stripped on save. Content that is empty after cleaning (`<p></p>`) counts as empty.
- **Public query parameters.** `limit`, `offset` and `sort` are reserved (and, with the admin's `q` and `status`, are
  not allowed as field names: [Fields](/basics/fields#cmsfield-on-a-field)). For their use, see
  [Reading content](/basics/reading-content).
- **Slugs.** Titles become readable ASCII slugs (`Café déjà vu` becomes `cafe-deja-vu`; nothing usable becomes `entry`);
  duplicates get `-2`, `-3`. An explicit slug that collides, even with a trashed item, is a 400 on `slug`. Add a unique
  constraint on `slug` in your [migration](/basics/migrations#your-migrations).

Next: [Spring concepts used](/reference/spring).
