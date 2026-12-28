# Blocks

After this page you can write a block, a piece of a page that editors place in a slot, and you know what happens to
placed blocks when a template or the code changes.

## Writing a block

A block is a class and a view file. There is nothing to register:

```java
package com.example.mysite.blocks;                  // in or below the package of your @SpringBootApplication class

import dev.aquilacms.cms.content.CmsField;
import dev.aquilacms.cms.content.CmsFieldType;
import dev.aquilacms.cms.content.MediaRef;
import dev.aquilacms.page.block.AquilaPageBlock;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public class HeroBlock extends AquilaPageBlock {

    @CmsField @NotBlank @Size(max = 120)
    private String heading;

    @CmsField
    private MediaRef image;                          // an image from the media library

    @CmsField(type = CmsFieldType.RICH_TEXT) @Size(max = 20000)
    private String text;

    // public getters and setters
}
```

[`@SpringBootApplication`](/reference/spring#springbootapplication) is on the class that starts your site. `@NotBlank`
and `@Size` are rules for a value, checked on every save
([Bean Validation](/reference/spring#bean-validation-notblank-size-validator)).

```html
<!-- src/main/resources/templates/blocks/hero.html: a piece of HTML, not a document -->
<h2 th:text="${block.heading}">Heading</h2>
<img th:if="${block.image}" th:src="${block.image.url}" th:alt="${block.image.altText}">
<th:block th:utext="${block.text}">Text</th:block>
```

The view is a [Thymeleaf](/reference/spring#thymeleaf) file, which the server fills in.

"Hero" can now be chosen as a block when a slot is [set up](/pages/templates#the-template-in-the-admin). On a page it is
drawn inside an element that the module writes: `<div class="block block-hero banner-lg">`, with the CSS class of its
row at the end.

A block is **data, not a Spring bean and not an entity** (a bean is an object that Spring creates and keeps:
[Bean, injection](/reference/spring#bean-injection); an [entity](/reference/spring#jpa-entity-entity) is a class mapped
to a table): it has no table and no migration, and is stored as JSON inside its page. A block is one of the *records* of
[Lists of records](/basics/records#what-a-record-may-hold), which says which fields such a class can have.

- **A field that only holds something computed in [`prepare`](/pages/loading-data#data-for-one-block)** must be
  `transient`, Java's own keyword for "not stored". The view doesn't see that field; hand the value to it with
  `context.put`. The other rules for a block's fields are those of a
  [record class](/basics/records#a-plain-list).
- **The names come from the class.** `ImageGalleryBlock` is stored as `image-gallery`, labelled "Image gallery" and
  drawn by `blocks/image-gallery.html`. Another label goes in your messages file, where Spring looks up texts by their
  key ([`MessageSource`](/reference/spring#messagesource)): `ImageGalleryBlock=Gallery`, and
  `ImageGalleryBlock.images=Pictures` for a field.
- **Before you rename a class, [pin its stored name](/basics/records#a-mixed-list)**, or the pages that have such
  blocks [no longer know them](#blocks-on-a-page). The view file still follows the class: rename it too.
- **A block without a view file stops startup**, naming the file to create.
- **Two blocks can't have the same stored name**, wherever they are. Pinning gives one another name, but the view is
  found by the class's simple name, so two classes called `HeroBlock` would still share `blocks/hero.html`. Better
  rename one.
- **To change how a module's block looks**, make a file at the same path in your site: your
  `templates/blocks/rich-text.html` is used instead of the one in this module's jar.
- **With your own `spring.thymeleaf.prefix` or `suffix`**, block views are looked for there first, and then at
  `classpath:/templates/blocks/<name>.html`, where the module's are. That second look fails in one case: a site that has
  both a prefix of its own and a `StringTemplateResolver` without restrictions, which claims every view name.
- **A module that ships blocks** [lists their classes](/basics/records#a-mixed-list), as this one does for
  `RichTextBlock`.

## What a block's view gets {#what-a-blocks-view-gets}

| Name | What it is |
|---|---|
| `block` | The block's values, by field name, as a visitor may see them (below) |
| `page`, `pageUrls` | [As in a template file](/pages/templates#what-the-file-gets) |
| what the block's own `prepare` put | [Data for one block](/pages/loading-data#data-for-one-block). Other blocks don't see it |
| what the page controller added | The view sees the variables of the template file too |

- **`block` is a map in the shape of the public API**, not your Java object. An image is an object with `url`,
  `altText`, `width` and `height`; a link has `id`, `title` and `slug`; rich text is the cleaned HTML, so `th:utext`
  is right for it.
- **A link is null when its target is not published or in the trash.** To show something that visitors can't see through
  the public API, load it in [`prepare`](/pages/loading-data#data-for-one-block) from the id on the block object.
- **A link to a page gets its address from `pageUrls`**, which accepts the link itself. With a field
  `LinkRef<AbstractPage> link` and a text `label`:

```java
package com.example.mysite.blocks;

import dev.aquilacms.cms.content.CmsField;
import dev.aquilacms.cms.content.LinkRef;
import dev.aquilacms.page.AbstractPage;
import dev.aquilacms.page.block.AquilaPageBlock;

public class ButtonBlock extends AquilaPageBlock {

    @CmsField
    private LinkRef<AbstractPage> link;

    @CmsField
    private String label;

    // public getters and setters
}
```

```html
<!-- src/main/resources/templates/blocks/button.html -->
<a th:if="${block.link}" th:href="@{${pageUrls.of(block.link)}}" th:text="${block.label}">Read more</a>
```

  `pageUrls.of` returns null for a page that is not published.
- **A forgotten `put` can go unnoticed.** If a block's view uses `${posts}` and the block didn't put it, a variable
  `posts` of the page controller is shown instead. Give the variables of blocks names of their own.

## Blocks on a page

In the page form the content manager picks the template, and each of its slots appears with an "Add block" menu.
Choosing one opens a dialog with the block's fields. Blocks are reordered within their slot by dragging or with Move
up and Move down. They are part of the page: nothing is stored before the page is saved, nor live before it is
published.

A block remembers the key of its slot and the row it was added from. So this is what happens when something changes
later:

| Situation | Live page | Page form |
|---|---|---|
| Its row was removed from the slot | Drawn, without the row's CSS class | Marked "No longer offered in this slot"; can be edited and removed |
| Its row's name or class was changed | Follows the row | Follows the row |
| Its slot is not set up in the page's template (another template was chosen, or the slot was removed) | Not drawn | Listed under "Not shown by this template"; can be edited and removed; kept on save |
| Its class has gone from the code | Skipped | "Unknown type"; can only be removed |
| The file has the tag, but the template has no such slot | Nothing is drawn there | The slot isn't listed; the template's form has a hint |

- **Choosing another template loses nothing.** Blocks whose slot key exists in the new template stay in that slot; the
  others are back when the old template is chosen again.
- **A page in the trash** lists its blocks, but they can't be opened until the page is restored.
- **In the public API** a page has `blocks`, one list in order, each with its `_type`, `_id`, `slot`, `source` (the
  row's id) and fields. The template is left out, and so are the names and CSS classes of its rows.

Next: [Loading data](/pages/loading-data).
