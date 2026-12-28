# Drafts and trash

After this page you know what saving, publishing and deleting do to an item, and how to leave trashed items out of your
own queries. `BlogPost` is the example on [Content types](/basics/content-types#a-first-type).

## Drafts, trash and deleting

- **Publishable types.** A *draft* item (never published, or unpublished) is edited directly on its row. Saving a
  **published** item never changes the live row: the edit is validated exactly like a direct save, then stored as the
  item's **pending revision** (table `cms_revision`, at most one per item, as JSON), and the editor shows
  "Published, with unpublished changes". **Publish** applies it and validates again; **Discard** drops it; **Unpublish**
  applies it first, then goes back to draft. The public API never reads revisions. A revision can outlive a code change:
  on publish a key that is no longer a field is dropped silently, a field added since the edit was saved keeps its live
  value, and a value that no longer fits its field is a 400 on that field.
- **The trash (`SoftDeletable`).** *Delete* moves the item to the trash. It keeps its status (a restored published
  item is public again), its slug stays taken, and it is never blocked. *Delete permanently* is available only from
  the trash.
- **Trash and restore don't validate.** They write `deleted_at` and `updated_at` with a direct `UPDATE` instead of
  changing the loaded entity. So they never look at the item's content (a broken legacy row can still be trashed), and
  **the entity's own `@PreUpdate` callbacks do not run** for them. (An [entity](/reference/spring#jpa-entity-entity) is
  a class mapped to a table; JPA calls a `@PreUpdate` method before it updates the entity.)
- **Permanent delete is blocked while anything refers to the item**, with the reason: "Can't delete Hello world: 3
  comments and 1 menu item refer to it." The CMS finds the references through [JPA's
  metamodel](/reference/spring#jpa-metamodel-annotations-cmstype-cmsfield), the list of what Hibernate mapped: every
  attribute of any entity of the site that is a `@ManyToOne`, `@OneToOne`, `@ManyToMany` or element collection pointing
  at this class (the inverse, `mappedBy` side of a `@OneToOne` holds no key and does not count; see the next point),
  plus links named in another item's pending revision ("1 pending edit") and links inside a [list of
  records](/basics/records), which the CMS notes itself at each save. A reference held by an extension counts as its
  item's ("1 blog post"). A reference that your own mapping already removes (`cascade = REMOVE`, `orphanRemoval`,
  `@OnDelete`) does not block, nor does the CMS's own note (of rich text, a pending edit or a list of records) of an
  item that no longer exists (deleted through your own repository, say). A database foreign-key error the scan could not
  see is turned into a 409 "still in use". A type without `SoftDeletable` is deleted for good at once, under the same
  rule.
- **Two-way one-to-ones are tidied in memory.** When another entity holds the inverse side (`@OneToOne(mappedBy = ...)`)
  of a one-to-one whose key is on the deleted item's row, and that entity is loaded (an `EAGER` one-to-one, JPA's
  default, loads it together with the item), the CMS sets its inverse field to `null` before deleting. JPA expects your
  code to keep both sides of a two-way relation in step, and Hibernate refuses to flush a loaded entity that still
  points at a deleted one. Only the in-memory copy changes: the inverse side has no column, so nothing is written for
  it, the other row stays, and nothing else is deleted. Finding those entities costs one `SELECT` per such relation.
- **[Extension](/further/extending-a-type) rows are part of the item**: they are deleted with it and never block.
- **The soft-deletion embeddable can be `null`.** An embeddable is an object whose fields are columns of the item's
  table ([`@Embedded`](/reference/spring#mappedsuperclass-embeddable-embedded)). Hibernate loads an embedded object
  whose columns are all `NULL` as `null`, whatever the field initialiser says, so on a live row `getSoftDeletion()` can
  be `null`. Always ask **`isTrashed()`**, which handles it.
- **The CMS never filters your own queries.** Your repositories see trashed rows unless you exclude them. Use the
  ready-made [`Specification`](/reference/spring#specification-spring-data-jpa) (Spring Data's reusable WHERE clause) or
  a derived query (one that Spring Data builds from the method's name). A repository is the interface through which your
  code reads a table; Spring makes the class ([Spring Data
  repository](/reference/spring#spring-data-repository-interface)):

```java
package com.example.mysite;

import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;

public interface BlogPostRepository extends JpaRepository<BlogPost, Long>, JpaSpecificationExecutor<BlogPost> {
    List<BlogPost> findBySoftDeletionDeletedAtIsNull();      // derived query: softDeletion.deletedAt is null
}
```

  (`findBy` + the embedded attribute `SoftDeletion` + its column `DeletedAt` + `IsNull`. This is why the field must be
  called `softDeletion`.) To list only live, published items yourself, add
  `publication.status = PUBLISHED`.

The `Specification` does the same filtering in a call on that repository:

```java
import dev.aquilacms.cms.content.SoftDeletable;

repository.findAll(SoftDeletable.notTrashed());              // the same filter as a Specification
```

Next: [Lists of records](/basics/records).
