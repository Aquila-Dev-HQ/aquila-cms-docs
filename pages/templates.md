# Templates

After this page you can write a template file, set up a template for it in the admin, and give pages fields of your own.

## The template file

**First the file**, `src/main/resources/templates/pages/content.html` (a site made with `--with page` has one already,
with more in it):

```html
<!DOCTYPE html>
<html lang="en" xmlns:th="http://www.thymeleaf.org">
<head><title th:text="${page.title}">Page title</title></head>
<body>
  <h1 th:text="${page.title}">Page title</h1>
  <main><aquila:slot name="content"/></main>
</body>
</html>
```

This is a Thymeleaf file: HTML that the server fills in, following the attributes that begin with `th:`
([Thymeleaf](/reference/spring#thymeleaf)). `<aquila:slot name="content"/>` is where the page's blocks go: the content
manager chooses them, and the module draws them in the tag's place. A file can have several, with different names.

- **Every file under `templates/pages/` is offered**, subfolders included, by its view name: `pages/content`. Your
  other views never are. It follows `spring.thymeleaf.prefix` and `suffix` if you set them.
- **A slot's name** holds lower-case letters, digits and hyphens. A tag with any other name draws nothing.
- **The tag only works in a page's template file.** In a view of your own controllers, or in a block's view, it is an
  error that says so. (A [controller](/reference/spring#controller-service-repository) is a class of yours that answers
  requests.)
- **An empty slot writes nothing**, so put no wrapper around the tag that looks odd when empty.
- **Escaping.** `th:text` escapes, so a value is shown as text and never read as HTML; `th:utext` does not, and writes
  the value as HTML.

## The template in the admin

**Then the template, in the admin:** Templates, New.

1. **Name**: what the content manager picks, such as "Content Page".
2. **File**: `pages/content`. A hint appears: *This file has a slot "content" with no slot set up here.*
3. **Controller**: leave it empty, or choose one of your [page controllers](/pages/loading-data).
4. **Slots**: press Add. **Key** is the name in the file's tag, `content`. **Label** is the heading the content manager
   sees; without one it is the key.
5. **Blocks allowed in this slot**: press Add and choose a [block](/pages/blocks). Give the row a **Name**, which is
   what the content manager sees ("Large banner"), and a **CSS class** for blocks added from it (`banner-lg`); both are
   optional. One block may have several rows, such as a large and a small banner. The order of the rows is the order of
   the content manager's "Add block" menu; drag them by the handle, or use Move up and Move down.
6. **Save.** A template has no draft: a change is live on all its pages at once.

- **The hints only warn.** They compare the keys you typed with the tags written in the file. Tags in a fragment that
  the file includes are not seen, so the hint for such a slot can be ignored.
- **Editing a row's name or class reaches the blocks already placed**, because a block remembers its row and not a
  copy of it. Removing a row and adding it again makes another row, which they don't know.
- **A template that a page uses can't be deleted**, not even when that page is in the trash:
  *Can't delete Content Page: 1 page refers to it.* Delete is permanent; there is no trash for templates.
- **Templates are not in the public API.**

## What the file gets

| Name | What it is |
|---|---|
| `page` | The page: `page.title` and the fields of your own class if you [replaced it](#replacing-the-page). It is always the live version, never an edit waiting to be published. |
| `pageUrls` | Page addresses. `th:href="@{${pageUrls.of(page)}}"` links to a page: `pageUrls.of` gives its path, and Thymeleaf's `@{...}` puts the context path (where the site is deployed) in front. `pageUrls.home()` is an `Optional` with the home page. |
| anything else | What the template's [page controller](/pages/loading-data) added. |

- **Always build a page's address with `pageUrls`**, never as `'/' + slug`. The home page's address is `/`, and when
  pages get nested addresses one day, `pageUrls` is the only place that changes.
- **A link to the site's root is just `th:href="@{/}"`**, which includes the context path. It costs no query, and the
  home page, if there is one, answers there.

## Replacing the page

To put your own columns on the page itself, write an entity that extends `AbstractPage`
([Replacing an entity](/further/replacing-an-entity) explains the rule). An entity is a class mapped to a table
([`@Entity`](/reference/spring#jpa-entity-entity)). It is still the content type `page`, at the same URLs:

```java
package com.example.mysite;

import dev.aquilacms.cms.content.CmsField;
import dev.aquilacms.page.AbstractPage;
import jakarta.persistence.Entity;
import jakarta.persistence.Table;

@Entity
@Table(name = "site_page")
public class SitePage extends AbstractPage {

    @CmsField
    private String heroColour;
    // getter and setter
}
```

Your table needs **every column of the base**, plus your own. It goes in a
[migration of yours](/basics/migrations#your-migrations):

```sql
create table site_page (
    id bigint generated by default as identity primary key,   -- Model
    created_at timestamp(6) with time zone not null,
    updated_at timestamp(6) with time zone not null,
    slug varchar(100),                                        -- Publication
    status varchar(16) not null,
    published_at timestamp(6) with time zone,
    deleted_at timestamp(6) with time zone,                   -- SoftDeletion
    title varchar(200) not null,                              -- AbstractPage
    template_id bigint not null,                              -- no foreign key, see below
    blocks varchar(1000000),
    home_page boolean not null default false,
    hero_colour varchar(255),                                 -- yours
    constraint uq_site_page_slug unique (slug)
);
```

- **`template_id` can't have a foreign key** to `aquila_page_template` here. On a new database your migrations run
  before the module's, so that table doesn't exist yet. The CMS itself refuses to delete a template that is in use;
  only SQL that you run by hand is not stopped.
- **In a view** the field is just `${page.heroColour}`. In a [`prepare`](/pages/loading-data), cast: `(SitePage) page`.
- **Labels** follow your class: `SitePage`, `SitePage.title`. For the module's own page the keys are `DefaultPage`,
  `DefaultPage.title`, `DefaultPage.homePage` ([Labels](/basics/content-types#labels-the-messages-file)).
- **The module's `aquila_page` table still exists**, empty. If you replace the page after you have pages, moving the
  rows is your migration ([Replacing an entity](/further/replacing-an-entity#switching-later)).

## Extending the page

To add fields and keep the module's page, use `@Extends(AbstractPage.class)`
([Extending a type](/further/extending-a-type#extending-a-replaceable-entity)). The `PageSeo` class and its `page_seo` table shown there work as they
are: its fields appear in the page form as a section of their own. Name the base, not `DefaultPage`, so that it survives
a replacement.

The extension is not part of `page` in the view. Fetch it in a [page controller](/pages/loading-data), which runs in a
transaction, as this needs. A transaction is a group of database changes that are saved together or not at all
([`@Transactional`](/reference/spring#transactional)). `EntityRegistry` (`dev.aquilacms.core`) is a bean, an object that
Spring creates and keeps, so ask for it in the constructor ([Bean, injection](/reference/spring#bean-injection)):

```java
package com.example.mysite;

import dev.aquilacms.core.EntityRegistry;
import dev.aquilacms.page.AbstractPage;
import dev.aquilacms.page.template.AquilaPageController;
import org.springframework.stereotype.Component;
import org.springframework.ui.Model;

@Component
public class PageSeoData extends AquilaPageController {

    private final EntityRegistry entityRegistry;

    public PageSeoData(EntityRegistry entityRegistry) {
        this.entityRegistry = entityRegistry;
    }

    @Override
    public void prepare(AbstractPage page, Model model) {
        model.addAttribute("seo", entityRegistry.extensionOf(page, PageSeo.class).orElse(null));
    }
}
```

`@Component` makes the controller itself a bean, and `Model` is Spring's: the named values that the view can use
([Model](/reference/spring#model)). `PageSeo` here is in the same package. The module's repository has a site that
replaces the page and one that extends it, in
[`src/test/java/com/example/pageapp/`](https://github.com/Aquila-Dev-HQ/aquila-page/tree/v0.1.0/src/test/java/com/example/pageapp)
(`replaced` and `extended`), with their tables in
[`V1__site_tables.sql`](https://github.com/Aquila-Dev-HQ/aquila-page/blob/v0.1.0/src/test/resources/db/migration/V1__site_tables.sql).

Next: [Blocks](/pages/blocks).
