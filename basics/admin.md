# The admin

After this page you know your way around the admin, the screens in the browser where editors list, write and publish
content. [Your first site](/start/first-site#write-articles-in-the-admin) takes you through them step by step.

Aquila CMS serves a browser admin screen, so you do not have to call the admin API by hand. It is built into the
`aquila-cms` dependency: there is nothing to install and no Node needed on your side.

## URL and login

Open `/cms/admin/` on your site (for a site on port 8080, `http://localhost:8080/cms/admin/`). Log in with the username
from `aquila.cms.admin.username` and the plain password you hashed for `aquila.cms.admin.password-hash` ([how to make a
new one](/start/configuration#the-admin-password); the hash itself is never typed in). Opening a deep link such as
`/cms/admin/types/blog-post/items/12` while logged out sends you to the login page and brings you back after logging in.
If your session expires while you are working, a login window opens; after you log in, the save you were making is sent
again and nothing you typed is lost. The screen loads only from your own site: no CDN, web font or other outside
request. With `aquila.cms.enabled=false` the CMS's page handlers are not loaded, so the screen is not served as
described above. Only Boot's default static-resource mapping is left, which serves nothing but the exact file
`/cms/admin/index.html` (and not even that if your site turned that mapping off): `/cms/admin/` does not give the page,
and deep links such as `/cms/admin/types/blog-post/items/12` are not found (404, or an error page if your own catch-all
error handler intercepts it). The page shows "The CMS is not enabled on this site." because its start-up call to the CMS
API answers 404. If your own security configuration
([`SecurityFilterChain`](/reference/spring#securityfilterchain-and-order), the rules that a request passes before it
reaches your code) guards `/cms/**`, that call is refused instead and the page shows an error rather than that message.

The screen is served by the CMS's own [resource handlers](/reference/spring#resource-handlers), Spring's way of
serving files, so it works even when your site sets `spring.web.resources.add-mappings=false` or a custom
`spring.mvc.static-path-pattern`.

## Screens

The sidebar has one entry per content type, using its plural label in alphabetical order, then Media, then the
[screens that modules add](/modules/admin-plugins). The Pages and Templates of the [pages module](/pages/overview) are
content types. There is no content-type builder: types are Java
[entities](/reference/spring#jpa-entity-entity), classes mapped to tables, that you write in code ([Content
types](/basics/content-types)), so a new type or field appears after a redeploy.

- **List** (`/cms/admin/types/{apiId}`): the items of one type in a table, 25 per page, with the paging, sorting,
  searching and filtering done in the database.
  - *Columns:* the title, then the `listed` fields in field order, then Status (for a `Publishable` type, with a
    "changes pending" badge) and Updated. A link column shows the target's title, a media column a small thumbnail, tags
    are joined. Click a column header to sort (a link column sorts by the target's title). Default sort is
    `@CmsType(defaultSort)`, else most recently updated first.
  - *Search box:* case-insensitive "contains" over the title and the `searchable` fields.
  - *Filters:* a status filter (All, then Draft and Published for a `Publishable` type and Trashed for a
    `SoftDeletable` one; a type with neither has none), plus a dropdown for each
    `filterable` field (enum constants, yes / no, or linked items).
  - *Bulk actions* on the ticked rows: **Publish** (each item on its own, so pending edits go live) and **Delete**. They
    ask for confirmation, run per item, and report each failure with its reason ("3 published, 1 failed: Plan 4 notes:
    title is required"). In the Trashed view the actions are **Restore** and **Delete permanently**.
  - "New" opens the editor.
- **Edit page** (`/cms/admin/types/{apiId}/items/{id}`, and `.../new`): a form generated from the type's fields in field
  order (text, long text, rich text, number, boolean, date, date and time, select, tags, one media file, a list of media
  files, a link and a list of links, which are searchable pickers, and lists of records, below). An extension's fields
  form their own section after the type's, headed by its label. The server is the only validator: errors it returns
  appear under the field they belong to. A side panel holds what the capabilities add: slug, status, published date and
  the Publish / Unpublish / Discard buttons (`Publishable`), Move to trash / Restore / Delete permanently
  (`SoftDeletable`), and the created and updated dates. Leaving the editor with unsaved changes (sidebar, back button,
  closing the tab) asks first, and Publish stays disabled until the changes are saved.
  - *A [list of records](/basics/records)* is a column of cards, one per record, each with a form of its own. The card's
    heading is the record's label and its first text, and clicking it opens or closes the card; a list of more than
    three starts closed. **Add** appends a record (in a mixed list it is a menu of the kinds). Move a record with the
    arrow buttons or by dragging its handle, and remove it with the cross. After a refused save the message is beside
    the field in its card, which opens. A record that the code can't read says why and can only be removed.
- **Media** (`/cms/admin/media`): upload JPEG, PNG, WebP, GIF, SVG or PDF files, edit alt text, and see what uses a
  file ("Used by": fields, rich text, lists of records and pending edits, each with its type, title and a link to the
  editor). A file that is in use cannot be deleted (Delete is disabled; the API answers 409). The same picker is used
  by media fields and by images in rich text.

## The trash

The rules behind what you see here are on [Drafts and trash](/basics/drafts-and-trash#drafts-trash-and-deleting).

For a `SoftDeletable` type, Delete moves an item to the trash: it is hidden from the list unless you choose the Trashed
filter, and it is not in the public API. In the Trashed view you can Restore it or Delete it
permanently. A permanent delete is refused with the reason ("Can't delete Hello world: 3 comments refer to it.") while
anything refers to the item. For a type without a trash, Delete is permanent straight away, with the same rule.

## Drafts of published items

The rules behind these buttons are on [Drafts and trash](/basics/drafts-and-trash#drafts-trash-and-deleting).

Editing a published item never changes the live site until you say so:

- **Save** stores your edits as a draft next to the live version, and the editor shows "Published, with unpublished
  changes".
- **Publish** makes the draft the live version.
- **Discard changes** throws the draft away and goes back to the live version (it asks you to confirm).
- **Unpublish** takes the item off the public API and keeps the latest edits as an ordinary draft.

For an item that was never published, Save just saves it, and Publish makes it public. Publishing is refused with
a message on the field if a value fails validation. A type that is not `Publishable` has just Save.

## The rich text editor

The editor only offers what the server keeps. Its toolbar and its paste handling are limited to the sanitiser's
allowlist ([allowed tags](/reference/api#behaviours-worth-knowing)): headings 2 to 4, bold, italic, underline,
strikethrough, links, bullet and numbered lists, quotes, code, horizontal rule and images from the media library. Other
formatting, including pasted styles and images from other websites, is dropped as you paste, so what you see is what is
saved. The server still cleans every save, so the API cannot be used to bypass the allowlist. A test fails if the
editor's list and the server's list drift apart.

Next: [Reading content](/basics/reading-content).
