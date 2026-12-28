# Lists of records

After this page you can give a content type a list of small things, such as an author's links or the sections of a post,
that editors fill in without a content type of their own.

Some content is a short list of small things that belong to one item: an author's links, the sections of a post. Such a
list doesn't need a content type of its own. Declare it as a **repeater** field: an ordered list of *records*, stored as
JSON in one column of the item's own row. The admin edits it, the server validates it, and drafts, publishing, the
public API and "in use" cover it, with nothing more to write.

## A plain list

The first class below is one link of an author. The second is the `example-site`'s author, which holds a list of them.
The author is a [JPA entity](/reference/spring#jpa-entity-entity), a class that is mapped to a table.

```java
package com.example.mysite;

import dev.aquilacms.cms.content.CmsField;
import dev.aquilacms.cms.content.RecordModel;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public class AuthorLink extends RecordModel {          // a record class: no @Entity, no table
    @CmsField @NotBlank @Size(max = 80)
    private String label;

    @CmsField @NotBlank @Size(max = 500)
    private String url;

    // public getters and setters
}
```

```java
package com.example.mysite;

import dev.aquilacms.cms.content.CmsField;
import dev.aquilacms.cms.content.CmsRecords;
import dev.aquilacms.cms.content.CmsType;
import dev.aquilacms.cms.content.SoftDeletable;
import dev.aquilacms.cms.content.SoftDeletion;
import dev.aquilacms.core.Model;
import jakarta.persistence.Column;
import jakarta.persistence.Embedded;
import jakarta.persistence.Entity;
import jakarta.persistence.Table;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "author")
@CmsType(apiId = "author", publicApi = true)
public class Author extends Model implements SoftDeletable {   // the content type: an entity
    @CmsField(title = true)
    private String name;

    @CmsField
    @CmsRecords                                        // "this column holds records"
    @Column(length = 20000)
    private List<AuthorLink> links = new ArrayList<>();

    @Embedded
    private SoftDeletion softDeletion = new SoftDeletion();

    @Override
    public SoftDeletion getSoftDeletion() { return softDeletion; }

    // the other fields, getters and setters
}
```

The list's column goes in a new migration, such as `V3__author_links.sql`:

```sql
alter table author add column links varchar(20000);
```

The `author` table itself is on [Migrations](/basics/migrations#your-migrations). `SoftDeletable` gives authors a
[trash](/basics/drafts-and-trash); `@Embedded` means that the fields of that object are columns of the author's own
table ([`@Embedded`](/reference/spring#mappedsuperclass-embeddable-embedded)).

- **A record class extends `RecordModel`**, as an entity extends `Model`. It is a plain class: not an entity, not a
  Spring bean (an object that Spring creates and keeps: [Bean, injection](/reference/spring#bean-injection)). It needs a
  public constructor without arguments (Java supplies one if you write none) and a public getter and setter for each
  `@CmsField`.
- **Every field of a record class is a `@CmsField`, or `transient`.** Any other field would lose its value at the next
  save, as a record has no columns of its own, so it stops startup. Mark a field `transient` (Java's own keyword) if it
  is not meant to be stored, such as a computed value. `static` fields are left alone.
- **Setters must accept `null`.** A cleared input arrives as `null`. A setter that throws on it makes the save fail with
  "has the wrong type", or, for a value that is already stored, makes the record unreadable (see below).
- **[Bean Validation](/reference/spring#bean-validation-notblank-size-validator) works inside a record** as on an
  entity. An error is keyed by its place, counted from 0: `links[1].label`. The admin shows it beside that field.
- **`@Column(length = N)` is required**, with a `varchar(N)` in the migration. N counts the characters of the JSON for
  the whole list: the keys, the ids and the CMS's own notes (`_refs`, below) as well as the texts. Take it generously. A
  list that doesn't fit is a field error, "is too long: 20001 of at most 20000 characters". `@Lob` and
  `columnDefinition` are refused, because the CMS could not know the length then.
- **`title`, `listed`, `searchable` and `filterable`** are refused on a repeater and on the fields inside a record.
- Any entity can have such a list, also an [extension](/further/extending-a-type).

## A mixed list

A mixed list holds records of several classes, each with its own fields. Mark their common base, an abstract class or an
interface, with `@CmsRecordBase`:

```java
package com.example.mysite;

import dev.aquilacms.cms.content.CmsField;
import dev.aquilacms.cms.content.CmsRecordBase;
import dev.aquilacms.cms.content.RecordModel;

@CmsRecordBase(suffix = "Section")
public abstract class Section extends RecordModel {
    @CmsField private String anchor;                   // a field of every section
    // getter and setter
}
```

```java
package com.example.mysite;

import dev.aquilacms.cms.content.CmsField;
import dev.aquilacms.cms.content.CmsFieldType;

public class TextSection extends Section {             // stored as "text"
    @CmsField private String heading;
    @CmsField(type = CmsFieldType.RICH_TEXT) private String body;
    // getters and setters
}
```

```java
package com.example.mysite;

import dev.aquilacms.cms.content.CmsField;
import dev.aquilacms.cms.content.LinkRef;
import dev.aquilacms.cms.content.MediaRef;
import java.util.ArrayList;
import java.util.List;

public class ImageGallerySection extends Section {     // stored as "image-gallery"
    @CmsField private List<MediaRef> images = new ArrayList<>();
    @CmsField private LinkRef<Author> photographer;
    @CmsField private List<AuthorLink> links = new ArrayList<>();      // a list inside a record
    // getters and setters
}
```

The field in the post:

```java
import dev.aquilacms.cms.content.CmsField;
import dev.aquilacms.cms.content.CmsRecords;
import jakarta.persistence.Column;
import java.util.ArrayList;
import java.util.List;

// in the post
@CmsField @CmsRecords @Column(length = 1000000)
private List<Section> sections = new ArrayList<>();
```

Its column goes in a new migration too, such as `V4__blog_post_sections.sql`:

```sql
alter table blog_post add column sections varchar(1000000);
```

- **The element type decides.** With a concrete class every record is of exactly that class. With a `@CmsRecordBase` a
  record may be of any concrete subclass, and Add in the admin is a menu of them.
- **The subclasses are found by themselves** in the packages Spring Boot scans: that of your
  [`@SpringBootApplication`](/reference/spring#springbootapplication) class, the one that starts the site, and below.
  List classes from elsewhere in a bean, which is also how a module ships its own. A `@Bean` method, in a
  `@Configuration` class, makes the object it returns a bean ([Bean, injection](/reference/spring#bean-injection)).
  Here `PriceSection` and `OfferSection` stand for record classes of your own:

```java
import dev.aquilacms.cms.content.CmsRecordClasses;
import org.springframework.context.annotation.Bean;

@Bean
CmsRecordClasses shopRecordClasses() { return CmsRecordClasses.of(PriceSection.class, OfferSection.class); }
```

- **A record type has a name**, which is stored with each record: the class name without the base's `suffix`, in
  lower-case words joined by hyphens. `AuthorLink` is `author-link`. Names are unique across the whole site.
- **Before you rename a class, pin its name** with `@CmsRecord(name = "text")`. Without it the new class name gives a
  new record type name, and the stored records no longer have a class.
- **[Labels](/basics/content-types#labels-the-messages-file)** work as for a content type, with the record class as the
  key: `ImageGallerySection=Gallery` for the record, `ImageGallerySection.images` and `ImageGallerySection.images.help`
  for a field, `ImageGallerySection.anchor` for one it inherits. Without a key the record's label is its readable name
  without the suffix: "Image gallery".

## What a record may hold

The Java type alone decides, as there are no JPA annotations in a record:

| In the record class | CMS type |
|---|---|
| `String`, numbers, `boolean`, `LocalDate`, `Instant`, an `enum`, `String` with `options` | as on an [entity](/basics/fields#field-types-validation-and-the-capability-columns) |
| `List<String>` | `tags`, without `@ElementCollection` |
| `MediaRef`, `List<MediaRef>` | `media`, `mediaList` (in order) |
| `LinkRef<T>`, `List<LinkRef<T>>` | `link`, `links`; `T` is a `@CmsType` entity or a [replaceable base](/further/replacing-an-entity) |
| `List<R>`, with `R` a record class or a `@CmsRecordBase` | `repeater`, to any depth, without `@CmsRecords` or `@Column`; a class may contain itself |

- **A record holds ids, not entities.** `MediaRef` and `LinkRef<T>` are small values with an `id()`, because data in a
  column can't be a JPA relation. Code that needs the entity loads it:
  `authors.findById(section.getPhotographer().id())`.
- **A text inside a record has no maximum length unless it has `@Size(max)`**, since it has no column of its own.
- **Field names that start with `_` are refused.** The CMS uses such names itself: `_type`, `_id` and `_refs` in what it
  stores, and `_unknown` and `_reason` in what it sends to the admin. (`status`, `sort` and the other [reserved
  names](/basics/fields#cmsfield-on-a-field) are free here.)

## What is stored

One JSON array per list; an empty list is `NULL` in the database and an empty list in Java:

```json
[
  {"_type": "text", "_id": "k3f9x2ab41qz", "anchor": null, "heading": "Welcome", "body": "<p>Hello</p>"},
  {"_type": "image-gallery", "_id": "p0d41mzz7c2e", "anchor": "photos", "images": [12, 15], "photographer": 3, "links": [],
   "_refs": {"media": [12, 15], "items": [["author", 3]]}}
]
```

- `_type` is the record type name. `_id` identifies the record within its item and never changes; in Java it is
  `getRecordId()`, and a record made with `new` has one from the start. In a Vue `v-for` it is the `:key`.
- `_refs` notes the media and items the record refers to, for the day its class is gone. It is left out when there are
  none, and neither the admin nor the public API ever shows it.
- **The public API** gives the same list with media and links as objects, as at the [top
  level](/basics/fields#field-types-validation-and-the-capability-columns), and without `_refs`. See [Showing
  content](/basics/showing-content#lists-of-records) for the TypeScript side.

## When the class no longer fits the data

Code changes, and stored records stay behind:

| What changed | What happens to a stored record |
|---|---|
| A field was added | It gets the Java class's default for that field. |
| A field was removed (or renamed) | Its stored value is dropped the next time the list is written. |
| The class was deleted, or renamed without `@CmsRecord(name)` | The record is **unread**: the admin shows "Unknown type `x`". |
| A stored value doesn't fit its field any more: an enum constant is gone, a `String` became a number | The record is **unread**: the admin shows "Can't be read:" with the field and the reason. The log has one warning per field. |

An unread record is not lost, and the item still loads:

- **It is kept exactly as stored** by every save, in the admin or in code. The admin's own editor can only remove it.
- **Your code and the public API don't see it.** `getLinks()` returns the others.
- **What it refers to stays protected**, through its `_refs`: an image that only such a record uses can't be deleted.
- **It comes back by itself** when the class fits the data again.
- **It keeps its position, not its neighbours.** The second record of the stored list is the second one again after code
  has moved the others, or the last one if the list has become shorter.
- A *new* record of an unknown type is refused: "unknown record type 'x'".

## Working with the list in code

Change the list you got, inside a transaction, and Hibernate writes it at the end of the
transaction; it compares the content, so it notices a setter called on one record too. A transaction is a group of
database changes that are saved together or not at all; Spring runs a method marked `@Transactional` in one
([`@Transactional`](/reference/spring#transactional)).

```java
import java.util.Comparator;

// byLabel is used below
Comparator<AuthorLink> byLabel = Comparator.comparing(AuthorLink::getLabel);

AuthorLink link = new AuthorLink();
link.setLabel("Website");
link.setUrl("https://example.org");
author.getLinks().add(link);                           // good: the same list
author.getLinks().removeIf(l -> l.getUrl().isBlank()); // good
author.setLinks(author.getLinks().stream().sorted(byLabel).toList());   // drops the unread records
```

- **Replacing the list with a fresh one drops the records the code can't read**, because only the original list carries
  them. Collecting a stream does that too. Use `add`, `removeIf` and `sort` on the list itself.
- **On an entity, the CMS reads the Java field, not the getter**, for the admin and the public API alike. So a getter
  that filters or sorts has no effect there. It writes through the setter, and then puts its own list straight into the
  field if there are unread records in it, so a setter that copies the list can't lose them.
- **In a record class, let the getter and setter of a list use the list itself**, not a copy (`List.copyOf(links)`). The
  CMS does go through them there. If a copy would lose an unread record inside, the whole surrounding record becomes
  unread, with a reason that names the field, until the class stops copying.
- **Put only records of the list's own classes in it.** Java lets you add a subclass of `AuthorLink` to a
  `List<AuthorLink>`, but saving it fails, with "... is not one of the site's record classes" or "... can't be stored in
  this list of records".
- **Saving through your own repository skips the CMS's work.** The rules inside the records are not checked, their rich
  text is not cleaned, and neither the "in use" records nor `_refs` are updated until the item is next saved through the
  CMS. Until then an image that your code put in a record can be deleted. The same goes for records that a migration
  inserts.
- **Give inserted records an `_id`**, any text that is unique in the item. One without gets a new id each time it is
  loaded, so saving a published item without changing it makes the editor show "Published, with unpublished changes",
  and the list "changes pending", until it is published once.
- **Not too early at startup.** The record classes are looked up while the application starts. Code that loads such
  items at startup belongs in an `ApplicationRunner` (a [bean](/reference/spring#bean-injection) that Spring Boot runs
  once the application has started); earlier it fails with "was read or written before the CMS had looked up the site's
  record classes". The same error appears when the CMS is switched off (`aquila.cms.enabled=false`).

## Publishing and unpublishing

A draft holds the whole list, so Discard brings every record back. Publish checks all rules inside the records again.
Unpublish also refuses a record that breaks a Bean Validation rule, as it does for the item's own fields, but lets a
select through whose value has left its [`options`](/modules/admin-plugins#a-select-whose-choices-come-from-code-cmsfield-options) list.

The editor in the admin is described in [The admin](/basics/admin), how a module replaces it in
[Admin screens and field editors](/modules/admin-plugins), and the limits of lists of records in
[Limits](/further/limits#lists-of-records). The startup errors are in [Startup errors](/further/startup-errors#lists-of-records).

Next: [The admin](/basics/admin).
