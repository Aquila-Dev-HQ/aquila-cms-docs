# Extending a type

After this page you can add fields to a type without changing its class, and you know the rules an extension follows.

## An extension

Fields can be added to an entity without changing its class, which is how a site adds columns to a module's entity. An
entity is a class mapped to a table ([`@Entity`](/reference/spring#jpa-entity-entity)). Write a small entity that
**shares the target's id**. This one adds a meta description to `BlogPost`, the example on
[Content types](/basics/content-types#a-first-type):

```java
package com.example.mysite;

import dev.aquilacms.cms.content.CmsField;
import dev.aquilacms.core.Extends;
import dev.aquilacms.core.Model;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.MapsId;
import jakarta.persistence.OneToOne;
import jakarta.persistence.Table;
import jakarta.validation.constraints.Size;

@Entity
@Table(name = "blog_post_seo")
@Extends(BlogPost.class)
public class BlogPostSeo extends Model {

    @OneToOne(fetch = FetchType.LAZY)
    @MapsId
    @JoinColumn(name = "id")
    private BlogPost target;                       // same id as the post

    @CmsField @Size(max = 160)
    private String metaDescription;
    // getters and setters
}
```

Its table goes in a [migration of yours](/basics/migrations#your-migrations):

```sql
create table blog_post_seo (
    id bigint primary key references blog_post (id),   -- the post's id is this row's id
    created_at timestamp(6) with time zone not null,
    updated_at timestamp(6) with time zone not null,
    meta_description varchar(160)
);
```

Each post has at most one such row, and the row's primary key is the post's own id.

- **`@OneToOne @MapsId` needs `@JoinColumn(name = "id")`.** `@MapsId` says "my primary key is the target's key".
  `Model`'s own column is called `id`, and under `@MapsId` the key and the association are the same column. Without the
  `@JoinColumn`, Hibernate invents the name `<owner>_id` (`blog_post_id`) for the shared column, and
  [`ddl-auto: validate`](/basics/migrations#ddl-auto-results) then fails because your table has `id`.
- **Rules (checked at startup).** The extension extends `Model`; its target is an entity (or the base of a
  `@DefaultEntity`, see [Replacing an entity](/further/replacing-an-entity)) and is not itself an extension; it has
  **exactly one** `@OneToOne @MapsId` field pointing at the target, declared on the extension or inherited from a
  `@MappedSuperclass` ([what that is](/reference/spring#mappedsuperclass-embeddable-embedded)); it never carries
  `@CmsType`; and it declares no title field.
- **Several extensions** of one target are allowed, in `@Extends(order = ...)` order, then class name.
- **In the CMS**, the extension's `@CmsField`s form a section after the target's own in the edit form (headed by the
  extension's label), and appear merged into the item's `data` and the public type schema as if they were the target's
  own. They may be `listed`, `searchable` and `filterable`, and sorted on. Because they share one `data` object, **field
  names must not clash** with the target's or with another extension's: a clash fails startup.
- **A missing row reads as "all fields empty"**; the row is created by the first save that sets a value. Saving writes
  the target and its extensions in one transaction, and a pending revision holds the extension values too.
- **Your own code** reads one directly through the registry: `entityRegistry.extensionOf(post, BlogPostSeo.class)`
  returns an `Optional` (call it inside a transaction).
- **Foreign key:** the extension table may reference the target's table only when it is your own table (the rule in
  [Your migrations](/basics/migrations#your-migrations)).

The `entityRegistry` in that list is the `EntityRegistry` (`dev.aquilacms.core`), a bean: an object that
Spring creates and keeps, which your class gets as a constructor parameter
([Bean, injection](/reference/spring#bean-injection)). A transaction is a group of database changes that are saved
together or not at all ([`@Transactional`](/reference/spring#transactional)).
[Extending the page](/pages/templates#extending-the-page) has a whole class that reads an extension this way.

## Extending a replaceable entity

A module's entity can be [replaceable](/further/replacing-an-entity): a site may put a class of its own in its place.
Name the base in both places, `@Extends` and the link field. This is the
recommended form, and the only one a module can ship, because a module cannot know which class a site will make live.

The example extends `AbstractPage`, the base of the [pages module](/pages/overview)'s page. A module can ship such a
class. The same class works in a site, and it is shown here in the package of a site, where the page controller on
[Extending the page](/pages/templates#extending-the-page) finds it:

```java
package com.example.mysite;

import dev.aquilacms.cms.content.CmsField;
import dev.aquilacms.core.Extends;
import dev.aquilacms.core.Model;
import dev.aquilacms.page.AbstractPage;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.MapsId;
import jakarta.persistence.OneToOne;
import jakarta.persistence.Table;
import jakarta.validation.constraints.Size;

@Entity
@Table(name = "page_seo")
@Extends(AbstractPage.class)
public class PageSeo extends Model {

    @OneToOne(fetch = FetchType.LAZY)
    @MapsId
    @JoinColumn(name = "id")
    private AbstractPage target;                   // DefaultPage, or the site's Page: decided at startup

    @CmsField @Size(max = 160)
    private String metaDescription;
    // getters and setters
}
```

```sql
create table page_seo (
    id bigint primary key,                         -- the page's id; no foreign key, see below
    created_at timestamp(6) with time zone not null,
    updated_at timestamp(6) with time zone not null,
    meta_description varchar(160)
);
```

- **It survives a switch.** The class needs no edit when a site replaces the default, or stops replacing it: at the next
  startup the link points at the other class. The *rows* are another matter
  ([Switching later](/further/replacing-an-entity#switching-later)).
- **No foreign key in the module's migration.** The migration is written before anyone knows which page table a site
  uses. A key to `aquila_page` would reject every row once a site replaces the default.
- **Two other forms work too**, and suit a site that knows its own class: a field typed with the concrete live class
  (`private Page target`), or typed with the base and carrying `@OneToOne(targetEntity = Page.class)`. Both name one
  class, so they have to be edited after a switch, or startup fails. When there is a `targetEntity`, it is what counts
  as the link's type, as in JPA: one that names an unrelated entity is refused even if the field's Java type fits.

Next: [Replacing an entity](/further/replacing-an-entity).
