# Content types

After this page you can write a content type, the Java class whose objects editors write in the admin, and choose the
names that the admin shows for it and its fields.

A content type is an ordinary JPA entity in your site's own code. You write the class, you write the SQL migration for
its table, and a few annotations tell the CMS what to show. There is no type builder in the admin: a new field means a
code change and a migration. In exchange the data is typed Java, your own code can query it with plain Spring Data (its
[repository interfaces](/reference/spring#spring-data-repository-interface), of which Spring makes the class), and
the table is yours.

A site made with `aquila new` starts with no content type. [Your first site](/start/first-site) adds one step by step;
this page explains the parts.

`@Entity` is JPA's annotation for a class that is mapped to a table: each object is a row, each field a column. JPA is
Java's standard for this, and Hibernate is the library that does the work
([JPA entity](/reference/spring#jpa-entity-entity)). `@CmsType` puts the entity in the CMS, and
`@CmsField` does the same for one field: **a field without `@CmsField` is invisible to the CMS** (no form input, no
column, never in the public API). Validation is plain Bean Validation, Java's standard annotations for rules on a field
(`@NotBlank`, `@Size`...;
[Bean Validation](/reference/spring#bean-validation-notblank-size-validator)).

## A first type

The `example-site`, a site in the repository of Aquila CMS, has a complete, throwaway blog in
[`example-site/src/main/java/dev/aquilacms/example/blog/`](https://github.com/Aquila-Dev-HQ/aquila-cms/tree/v0.1.0/example-site/src/main/java/dev/aquilacms/example/blog)
with its migration `example-site/src/main/resources/db/migration/V2__blog.sql`. Here is the heart of it, with the
package of a site made with `aquila new my-site`:

```java
package com.example.mysite;

import dev.aquilacms.cms.content.CmsField;
import dev.aquilacms.cms.content.CmsFieldType;
import dev.aquilacms.cms.content.CmsType;
import dev.aquilacms.cms.content.Publication;
import dev.aquilacms.cms.content.Publishable;
import dev.aquilacms.cms.content.SoftDeletable;
import dev.aquilacms.cms.content.SoftDeletion;
import dev.aquilacms.cms.model.MediaAsset;
import dev.aquilacms.core.Model;
import jakarta.persistence.CollectionTable;
import jakarta.persistence.ElementCollection;
import jakarta.persistence.Embedded;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.FetchType;
import jakarta.persistence.Lob;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.OrderColumn;
import jakarta.persistence.Table;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "blog_post")
@CmsType(apiId = "blog-post")                      // name and plural come from the messages file, see Labels
public class BlogPost extends Model implements Publishable, SoftDeletable {

    @CmsField(title = true, listed = true, searchable = true)
    @NotBlank @Size(max = 200)
    private String title;

    @CmsField(type = CmsFieldType.LONG_TEXT)
    @Size(max = 500)
    private String summary;

    @CmsField(type = CmsFieldType.RICH_TEXT)
    @Lob
    private String body;

    @CmsField(listed = true, filterable = true)
    @Enumerated(EnumType.STRING)
    private Category category;

    @CmsField(listed = true)
    @ManyToOne(fetch = FetchType.LAZY)
    private Author author;                          // another @CmsType: a searchable dropdown

    @CmsField
    @ManyToOne(fetch = FetchType.LAZY)
    private MediaAsset cover;                       // a media-library file

    @CmsField
    @ElementCollection
    @CollectionTable(name = "blog_post_tags")
    @OrderColumn(name = "position")
    private List<String> tags = new ArrayList<>();

    @Embedded private Publication publication = new Publication();
    @Embedded private SoftDeletion softDeletion = new SoftDeletion();

    // and a public getter and setter for every field (the CMS reads and writes through them)

    @Override
    public Publication getPublication() { return publication; }

    @Override
    public SoftDeletion getSoftDeletion() { return softDeletion; }
}
```

`Category` is a plain enum beside it:

```java
package com.example.mysite;

public enum Category {
    NEWS,
    DEV
}
```

`Author` is the example's second content type. It has a list of links, so it is shown on
[Lists of records](/basics/records#a-plain-list). The tables of both types are on
[Migrations](/basics/migrations#your-migrations); `author` also needs the `links` column from
[Lists of records](/basics/records#a-plain-list).

The rules in short:

- Extend `dev.aquilacms.core.Model` ([Fields](/basics/fields#what-each-building-block-adds-to-the-table)) and put
  `@Entity` and `@CmsType` on the class.
- Exactly one field has `@CmsField(title = true)`, and it is a `String`. It names the item in lists, link pickers and
  "can't delete" messages.
- Every `@CmsField` needs a **public getter and a public setter**. The CMS reads and writes through them (Spring's
  [`BeanWrapper`](/reference/spring#beanwrapper), which gets and sets a property by its name), not through the private
  field, and startup fails without them.
- Capabilities (`Publishable`, `SoftDeletable`) are interfaces you implement plus an embedded object that holds the
  columns ([Fields](/basics/fields#what-each-building-block-adds-to-the-table)). `@Embedded` means that the fields of
  that object are columns of your own table ([`@Embedded`](/reference/spring#mappedsuperclass-embeddable-embedded)). Add
  either, both or neither.
- Write the table yourself in a [migration](/basics/migrations). Hibernate does not create it.
- An entity without `@CmsType` (like the example's `Note`) is an ordinary entity of your site. The CMS ignores it.
- A concrete `@CmsType` class that is **not** an `@Entity` is ignored too (only entities can be content types), but
  startup logs a warning for it, because the usual cause is a forgotten `@Entity` ([Startup
  errors](/further/startup-errors)).

The CMS finds your types by itself: after Hibernate has built its list of mapped entities, it takes every one carrying
`@CmsType`. Nothing to register, no `@ComponentScan`
(Spring's annotation that names packages to search for beans, the objects that Spring creates and keeps:
[Bean, injection](/reference/spring#bean-injection)).

## `@CmsType` (on the class) {#cmstype-on-the-class}

| Attribute | Default | Meaning |
|---|---|---|
| `apiId` | required | The id used in URLs, for example `blog-post` in `/cms/api/content/blog-post`. Lower-case words joined by single hyphens; unique across types. Keep it stable: pending edits are stored under it. |
| `publicApi` | `false` | Serve this type from the public read API. A `Publishable` type is public regardless. Any other type answers 404 publicly unless you set this. |
| `name` | none | Singular display name, used only when the messages file has none ([Labels](#labels-the-messages-file)). |
| `plural` | none | Plural display name, same fallback rule. |
| `defaultSort` | none | The sort of lists when the request gives none, in the [`sort` syntax of the API](/basics/reading-content#sort) (for example `-publishedAt` or `title`). Without it: newest published first in the public API for a `Publishable` type, otherwise most recently updated first. Checked at startup with the same rules as a request's `sort`: a key that cannot be sorted on stops startup with an error naming the type and the key. Public lists skip a key naming a field the public API does not show. |

`@CmsType` is `@Inherited`, so a module can put it on a base class ([Extending a type](/further/extending-a-type)).

## Labels: the messages file

Every label (type names, field labels, help, enum options, the extension section headings) is looked up through Spring's
[`MessageSource`](/reference/spring#messagesource), which Boot backs with your `src/main/resources/messages.properties`:
one text per line, found by its key. The example's file:

```properties
BlogPost=Blog post
BlogPost.plural=Blog posts
BlogPost.title.help=Shown on the blog list
Category.NEWS=News
Category.DEV=Development
```

Keys use the entity's **simple class name**. For each label the first hit wins:

| Label | 1. messages key | 2. annotation | 3. last resort |
|---|---|---|---|
| Type name | `BlogPost` | `@CmsType(name)` | readable class name: "Blog post" |
| Type plural | `BlogPost.plural` | `@CmsType(plural)` | the name plus "s": "Blog posts" |
| Type description (public schema) | `BlogPost.description` | none | `null` |
| Field label | `BlogPost.title` | `@CmsField(label)` | the field name made readable: `publishedAt` is "Published at" |
| Field help | `BlogPost.title.help` | `@CmsField(help)` | none |
| Enum option | `Category.NEWS` | none | readable constant: "News" |
| Extension section heading | `BlogPostSeo` | none | readable class name |
| Record class ([Lists of records](/basics/records)) | `AuthorLink` | none | readable class name, without its base's `suffix`: "Author link" |
| Slug, status, published date, trashed date | `Publication.slug`, `Publication.status`, `Publication.publishedAt`, `SoftDeletion.deletedAt` | none | "Slug", "Status", "Published at", "Trashed at" |

- An **extension's field** is keyed by the extension class that declares it (`BlogPostSeo.metaDescription`), not by the
  entity it extends. A **record's field** is keyed by the record class (`AuthorLink.url`).
- The lookup uses the request's locale (add `messages_fr.properties` and so on); the plain `messages.properties` is the
  fallback.
- **The CMS ships no `messages.properties`**: Java loads the first file of a given name on the classpath, so a shipped
  one would hide yours or be hidden by it. A module that wants default wording ships a file with its own name and tells
  sites to add it to `spring.messages.basename` after theirs, so the site's keys win.
- A missing key never errors. **Except** with `spring.messages.use-code-as-default-message=true`: then Spring returns
  the key itself for a missing one, which counts as a hit and beats the `@CmsField(label)` and readable-name fallbacks,
  so the admin would show "BlogPost.title". Leave that property off (its default) if you rely on those fallbacks, or
  give every key.

Next: [Fields](/basics/fields).
