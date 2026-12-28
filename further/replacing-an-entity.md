# Replacing an entity

After this page you can ship an entity that a site may replace with its own, replace one, and move the data when you
switch.

## A replaceable entity

This is for **module authors** and for sites that adopt a module. A module ships a ready-to-use entity; a site that
wants its own columns replaces it instead of forking the module. An entity is a class mapped to a table
([`@Entity`](/reference/spring#jpa-entity-entity)). A `@MappedSuperclass` has no table of its own: its fields are
columns of the entities that extend it ([`@MappedSuperclass`](/reference/spring#mappedsuperclass-embeddable-embedded)).

The samples have the shape of the [pages module](/pages/overview)'s page, cut down. In the module, the base:

```java
package dev.aquilacms.page;

import dev.aquilacms.cms.content.CmsType;
import dev.aquilacms.cms.content.Publishable;
import dev.aquilacms.core.Model;
import jakarta.persistence.MappedSuperclass;

@MappedSuperclass @CmsType(apiId = "page")             // @CmsType is @Inherited
public abstract class AbstractPage extends Model implements Publishable { /* annotated fields */ }
```

and the entity that is used unless the site replaces it:

```java
package dev.aquilacms.page;

import dev.aquilacms.core.DefaultEntity;
import jakarta.persistence.Entity;
import jakarta.persistence.Table;

@Entity(name = "AquilaPage") @Table(name = "aquila_page")
@DefaultEntity                                         // "use me unless the site replaces me"
public class DefaultPage extends AbstractPage {}
```

In a site that wants its own:

```java
package com.example.mysite;

import dev.aquilacms.cms.content.CmsField;
import dev.aquilacms.page.AbstractPage;
import jakarta.persistence.Entity;
import jakarta.persistence.Table;

@Entity @Table(name = "page")
public class Page extends AbstractPage { @CmsField private String heroColour; }
```

(The replacement's table needs every column of the base:
[Replacing the page](/pages/templates#replacing-the-page) shows one.)

## The rule

- **Which class is used.** A `@DefaultEntity` is used unless **another concrete `@Entity` has the same direct
  superclass**, the base. The comparison is on the *direct* superclass only. If one exists, the default is left out of
  JPA entirely before Hibernate starts: Hibernate never sees it and `ddl-auto: validate` does not look for its table.
  The replacement becomes the active class, and the CMS keeps the base's `apiId`, so URLs, revisions and the public API
  carry on unchanged. If there is none, the default stays and the base is its own answer.
- **What does not count as a replacement.** A class that extends the default class itself (`class MyPage extends
  DefaultPage`) has `DefaultPage` as its direct superclass, not the base, so it is **not** a replacement: it is just
  another entity under a kept default (and Hibernate would then see an inheritance hierarchy you did not plan). Abstract
  classes, `@MappedSuperclass`es and another `@DefaultEntity` under the same base do not count either. Replace by
  extending the **base**.
- **For module authors: never name the default class.** Code in a module works with the base type, and asks the
  registry which class is live. The lines below are from a method of the module's, where `entityRegistry` is the
  `EntityRegistry` bean, an object that Spring creates and keeps
  ([Bean, injection](/reference/spring#bean-injection)):

```java
import dev.aquilacms.core.EntityRegistry;
import dev.aquilacms.core.Model;
import dev.aquilacms.page.AbstractPage;

Class<? extends Model> live = entityRegistry.activeClass(AbstractPage.class);   // DefaultPage, or the site's Page
Model page = live.getDeclaredConstructor().newInstance();                       // to create one
```

  `activeClass(base)` also works for an ordinary entity (it returns itself) and throws `IllegalArgumentException` for a
  class that is neither. `extensionsOf(...)` accepts the base too.
- **Extending a replaceable entity.** Name the base in `@Extends` and type the link field with it
  ([Extending a replaceable entity](/further/extending-a-type#extending-a-replaceable-entity)). Naming a
  replaced default in `@Extends` is a startup error.
- **Tables.** The default's migration still runs, so its table exists, empty, when the default is replaced.
- **A site that defines its own [`ManagedClassNameFilter`](/reference/spring#managedclassnamefilter) bean** takes over
  from Aquila's filter (which is declared [`@ConditionalOnMissingBean`](/reference/spring#conditionalonmissingbean),
  that is, made only if you have none; a subclass of `DefaultEntityFilter` counts as your own too). Your filter then
  decides which class is live: for each base, the **one** concrete entity directly under it that the filter lets
  through. That may be the default even though a replacement exists, or one of two replacements. If it keeps several,
  startup stops with an error that says so ([Startup errors](/further/startup-errors#replaceable-entities)). It may keep
  none, to do without a module's entities altogether: the base then has no live class, and startup stops only if
  something you kept still points at it, by an association, an `@Extends`, or a field typed with one of the dropped
  entities. The error names that field or class. An entity that your own
  [`PersistenceManagedTypes`](/reference/spring#entitymanagerfactory-and-persistencemanagedtypes) bean, a list of the
  classes that JPA manages, leaves out counts as dropped in the same way
  ([Associations typed with a replaceable base](/further/limits#associations-typed-with-a-replaceable-base)).

## Linking to a replaceable entity

Any JPA association may be typed with the base, in a module or in a site:
`@ManyToOne`, `@OneToOne`, `@OneToMany` and `@ManyToMany`, on an entity or on a `@MappedSuperclass`, the base itself
included. (A `@CmsField` still has to be `@ManyToOne` or `@ManyToMany`, see
[Fields](/basics/fields#field-types-validation-and-the-capability-columns).)

The base itself may hold such an association. Suppose the module's page had a parent, "a page, whichever class that is".
The `parent` field is invented for this example: the page of 0.1.0 has no parent.

```java
package dev.aquilacms.page;

import dev.aquilacms.cms.content.CmsField;
import dev.aquilacms.cms.content.CmsType;
import dev.aquilacms.cms.content.Publishable;
import dev.aquilacms.core.Model;
import jakarta.persistence.FetchType;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.MappedSuperclass;

@MappedSuperclass @CmsType(apiId = "page")
public abstract class AbstractPage extends Model implements Publishable {
    @CmsField @ManyToOne(fetch = FetchType.LAZY)
    private AbstractPage parent;
    // the other fields, getters and setters
}
```

A menu, in a site (or in a module), links to pages the same way:

```java
package com.example.mysite;

import dev.aquilacms.cms.content.CmsField;
import dev.aquilacms.cms.content.CmsType;
import dev.aquilacms.core.Model;
import dev.aquilacms.page.AbstractPage;
import jakarta.persistence.Entity;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.JoinTable;
import jakarta.persistence.ManyToMany;
import jakarta.persistence.OrderColumn;
import jakarta.persistence.Table;
import jakarta.validation.constraints.NotBlank;
import java.util.ArrayList;
import java.util.List;

@Entity @Table(name = "menu") @CmsType(apiId = "menu")
public class Menu extends Model {
    @CmsField(title = true) @NotBlank
    private String title;

    @CmsField @ManyToMany
    @JoinTable(name = "menu_items",
            joinColumns = @JoinColumn(name = "menu_id"),
            inverseJoinColumns = @JoinColumn(name = "page_id"))
    @OrderColumn(name = "position")
    private List<AbstractPage> items = new ArrayList<>();
    // getters and setters
}
```

```sql
create table menu_items (
    menu_id bigint not null references menu (id),  -- the module's own table: a foreign key is fine
    page_id bigint not null,                       -- a page of whichever class is live: no foreign key
    position int not null,
    primary key (menu_id, position)
);
```

- **Why it needs help.** An association becomes a foreign key and a join, so its target must have a table, and a
  `@MappedSuperclass` has none. Plain Hibernate refuses such a field. Aquila works out the live class before Hibernate
  starts and tells it the real target, so the result is what `targetEntity = Page.class` would give, decided at startup.
  It can't be decided any later, when the association is used, because JPA reads the target only once, while starting.
- **You write nothing extra**, and your other settings stay as they are: `fetch`, `cascade`, `mappedBy`, `@JoinColumn`,
  `@JoinTable`, `@OrderColumn` and so on. Lazy loading, JPQL joins and everything the CMS does with links and extensions
  work as for a concrete type.
- **No foreign key to a table you don't own.** A module's column, join table or extension table that points at a
  replaceable base gets no foreign key in the migration, for the reason given under
  [Extending a replaceable entity](/further/extending-a-type#extending-a-replaceable-entity). The CMS still blocks a
  permanent delete of an item that something links to
  ([Drafts and trash](/basics/drafts-and-trash#drafts-trash-and-deleting)), because it finds references through
  [JPA's metamodel](/reference/spring#jpa-metamodel-annotations-cmstype-cmsfield), the list of what Hibernate mapped,
  not through database constraints.
- **Naming a concrete class still works** (`private Page parent`, or a `targetEntity`) and is left alone. Naming a
  default that has been replaced in `targetEntity` is a startup error. So is naming the base there: Hibernate keeps a
  `targetEntity` as written, so Aquila cannot point it at the live class. Type the field with the base and drop the
  `targetEntity`. What is not supported is under
  [Associations typed with a replaceable base](/further/limits#associations-typed-with-a-replaceable-base).
- **A base-typed field on a `@MappedSuperclass` outside your entity scan** (one from a shared library, say) is pointed
  at the live class too, for every entity of yours below it.

`aquila-page` ships a replaceable page for real: [Replacing the page](/pages/templates#replacing-the-page) has the
columns that a replacement's table needs.

## Switching later

The Java side follows by itself, but the rows do not. If a site switches between the default and its own class *after*
it has data, moving the rows is a migration the site writes, and it must cover **every table that holds the pages'
ids**, not only the page table:

- extension tables (`page_seo.id`), including those of modules;
- foreign key columns (`parent_id`, if the page had the invented `parent` of the example above);
- join tables (`menu_items.page_id`);
- columns with [lists of records](/basics/records) that hold a `LinkRef` to a page, whose ids are inside the JSON;
- the CMS's own `cms_revision` and `cms_reference`, which record items by type and id (a pending edit's JSON holds the
  ids of linked items too).

Those rows keep the old ids. If the new table numbers its rows afresh, they point at whichever new page happens to have
the same number, and nothing reports it: Aquila does not check this at startup. The simple way out is to **copy the rows
with their ids** and then move the new table's identity counter past the highest one, so that every reference stays
right. It also keeps your migration away from the CMS's tables.
[Your Flyway runs before the CMS's](/basics/migrations#the-order-of-migrations), so on a fresh database `cms_revision`
and `cms_reference` do not exist yet, and a migration of yours that updates them would fail there. A foreign key the
site itself declared to the old table has to be dropped and pointed at the new one.

## How it works

For the curious. Spring Boot scans the entity packages and builds the list of managed classes that Hibernate gets,
asking one [`ManagedClassNameFilter`](/reference/spring#managedclassnamefilter) bean "keep this class?" for each.
`aquila-core`'s `DefaultEntityFilter` is that bean; to answer, it scans the same packages once itself. From that scan
Aquila also lists every association typed with a replaceable base, and hands the list to Hibernate as a setting. A small
hook inside Hibernate's startup
([`MetadataSourcesContributor`](/reference/spring#hibernate-s-metadatasourcescontributor)) turns it into an in-memory
`orm.xml` (JPA's XML alternative to annotations) that names the real targets, before Hibernate works out any table.
`EntityRegistry` is built afterwards from what Hibernate actually mapped, and checks that every such association really
points at the live class. A site gets `aquila-core` through `aquila-cms` without declaring it.

Next: [Startup errors](/further/startup-errors).
