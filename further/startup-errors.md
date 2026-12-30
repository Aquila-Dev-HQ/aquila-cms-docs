# Startup errors

After this page you can read the message that stops your site from starting and put it right. Search the page for a part
of the message.

Every check fails startup before the first request. Those of your classes do so with an `AquilaStartupException` naming
the class (and field): they are Java mistakes caught early, like a compile error would be. Those of
[the password and the database](#the-password-and-the-database) do so with an `IllegalStateException`. The errors of the
pages module about templates, page controllers and block views are on [Errors](/pages/errors), and so are
[those of the components module](/pages/errors#components-module). Those of a module's migrations and admin screens
belong to the pages on a module's [migrations](/modules/migrations) and [admin screens](/modules/admin-plugins).

## Content types and fields

Some messages are about beans. A bean is an object that Spring creates and keeps; `@Component` on a class or `@Bean` on
a method declares one, and `@Primary` marks the one to pick when there are several
([Bean, injection](/reference/spring#bean-injection)).

| Message (shortened) | Meaning and fix |
|---|---|
| `X is a @CmsType but does not extend dev.aquilacms.core.Model` | An entity with `@CmsType` must extend `Model`. (A `@CmsType` class that is not an `@Entity` is ignored, with the startup warning below.) |
| `X: apiId 'Y' must be lower-case words joined by single hyphens` | Use `blog-post`, not `BlogPost` or `blog_post`. |
| `Two content types share the apiId 'Y': A and B` | Make the `apiId`s unique. |
| `X needs exactly one @CmsField(title = true), found N` | Mark one field as the title. |
| `X.f: the title field must be a String` | Use a `String` field for the title. |
| `X.f: a @CmsField needs a public getter and setter` | Add both, public. |
| `X.f: the CMS cannot map a field of type T` | Use a type from the table on [Fields](/basics/fields#field-types-validation-and-the-capability-columns). |
| `X.f: a @CmsField association must be @ManyToOne or @ManyToMany, not @OneToOne or @OneToMany` | Use the owning side. |
| `X.f: a List<MediaAsset> needs @OrderColumn to keep its order` | Add `@OrderColumn`. |
| `X.f: an @ElementCollection field must be a List<String> (tags)` | Only lists of strings are tags. |
| `X.f: a collection field must be declared as List<X> with a concrete X` | Declare `List<Author>`, not `List` or `Collection<?>`. |
| `X.f: type = T is only valid on a String field` | `type` only picks between `TEXT`, `LONG_TEXT` and `RICH_TEXT`. |
| `X.f: searchable is only for String fields` | Remove it, or use a `String` field. |
| `X.f: filterable is only for enum, options, boolean and link fields` | Remove it; the API filters anyway ([Reading content](/basics/reading-content#filter)). |
| `X.f: a field with options = P must be a String` | `options` is for a `String` field; for an enum the choices are its constants ([a select whose choices come from code](/modules/admin-plugins#a-select-whose-choices-come-from-code-cmsfield-options)). |
| `X.f: options makes the field a select, so remove type = T` | Remove `type`. |
| `X.f: options names P, but there is no bean of that class; declare it with @Component or a @Bean method` | As it says. If P belongs to a module, the module may be switched off (`aquila.page.enabled=false` for `aquila-page`). |
| `X.f: options names P, but there are N beans of that class (a, b) and Spring can't choose between them; keep one, or mark one @Primary` | P is declared twice, often as a `@Component` and in a `@Bean` method as well. Remove one. |
| `X.f: links to Y, which is not a @CmsType` | Give the target `@CmsType` (and the right `Model`), or drop the link. |
| `X.f: the name 'status' is reserved for list queries (q, status, sort, offset, limit), so it could not be filtered on; rename the Java field` | Rename the field ([reserved names](/basics/fields#cmsfield-on-a-field)). On an extension too. |
| `X implements Publishable but has no persistent field 'publication' of type Publication` (or `SoftDeletable` and `'softDeletion' of type SoftDeletion`) | Name the embedded field exactly so, and don't make it `transient` or `@Transient` ([what each adds](/basics/fields#what-each-building-block-adds-to-the-table)). |
| `X: @CmsType(defaultSort = "S") cannot sort by 'k'` | Use a key that lists [can be sorted by](/basics/reading-content#sort), or drop `defaultSort`. |

## Lists of records

`R` is a [record class](/basics/records). A [block](/pages/blocks) of the pages module is one, so these apply to the
fields of a block too.

| Message (shortened) | Meaning and fix |
|---|---|
| `X.f: add @CmsRecords to store this list of R as records in one column` (and `make R extend dev.aquilacms.cms.content.RecordModel`) | A `List` of a class of your own is a list of records, which needs the annotation ([Lists of records](/basics/records#a-plain-list)). |
| `X.f: @CmsRecords needs a list of records; declare the field as List<X>, with X a record class or a @CmsRecordBase` | It is on something else than a `List<X>`, or X is a wildcard or type variable. |
| `X.f: the CMS must know how long the column of a list of records is; add @Column(length = N) and make the column varchar(N)` | As it says. `@Lob`, `@JdbcTypeCode` and `columnDefinition` hide the length, so remove them. |
| `X.f: R is abstract, so the CMS can't tell which classes the list may hold; add @CmsRecordBase to it` (or `is an interface`) | Add it, or name a concrete class. |
| `X.f: no record class extends B, so the list could never hold anything` | The `@CmsRecordBase` has no concrete subclass in the scanned packages. Write one there, or list yours in a `CmsRecordClasses` bean. |
| `X.f: R is used as a record class but does not extend dev.aquilacms.cms.content.RecordModel` | Extend it. For a class listed in a bean, the message starts with `CmsRecordClasses` in place of `X.f`; the same goes for the next two. |
| `X.f: R is abstract, but a record class must be concrete` | List its subclasses in the `CmsRecordClasses` bean instead. |
| `X.f: R needs a public constructor without arguments` | Add one. A nested class must be `static`, too. |
| `R: @CmsRecord(name = ...) must not be blank` | Fill it in, or remove the annotation. |
| `R.f: @A has no meaning here, because a record is not an entity` | Remove the JPA annotation. Use `MediaRef` for a media file, `LinkRef<X>` for a link. |
| `R.f: a record is data in a column, so it can't hold the entity E, only its id; declare the field as LinkRef<E>` (or `MediaRef`, or a `List` of either) | As it says ([What a record may hold](/basics/records#what-a-record-may-hold)). |
| `R.f: a link must say what it links to; declare it as LinkRef<X> with X a @CmsType` | The `LinkRef` is raw, or has a wildcard. |
| `R.f: names starting with '_' are reserved for the CMS's own keys in a stored record` | Rename the Java field. |
| `X.f: listed is not available on a list of records` (or `inside a record`; or `title`, `searchable`, `filterable`) | Remove the attribute. |

Two more messages about record classes, `Two record classes have the name …` and
`… this field of a record class would not be stored`, are in the table [At startup](/pages/errors#at-startup) of the
pages module, and hold with or without pages. Two things to add to what that table says: record class names are unique
across the whole site, and a class can be given another stored name with `@CmsRecord(name = ...)`; and a field that
would not be stored is also reported in a base class, with R then the base.

## Extensions

[Extending a type](/further/extending-a-type) explains extensions. An entity-scanned package is one that Spring searches
for entities ([`@EntityScan`](/reference/spring#entityscan-enablejparepositories)).

| Message (shortened) | Meaning and fix |
|---|---|
| `Y is an @Extends class and must not carry @CmsType` | Extensions belong to their target; remove `@CmsType`. |
| `Y.f clashes with a field of the same name on X or another extension` | Rename it: [field names are shared](/further/extending-a-type#an-extension). |
| `Y.f: the title field must be on X itself, not on an extension` | Move the title. |
| `@Extends class Y must extend dev.aquilacms.core.Model` | Extend `Model`. |
| `Y extends X, which is itself an extension` | Extend the entity X extends instead. |
| `Y extends X, which is neither a managed entity nor the base of a @DefaultEntity` | Check the target is an `@Entity` in an entity-scanned package. |
| `Y needs exactly one @OneToOne @MapsId field of type X (found N)`, or `... of type X or B (found N)` when `@Extends` names a base `B` | Add [the one field](/further/extending-a-type#an-extension). Type it with the base, or with the live class X. A `targetEntity` that names something else does not count. |
| `Y extends D, which has been replaced by R. Extend the base B or the replacement instead` | Name the base or the replacement. |

## Replaceable entities

[Replacing an entity](/further/replacing-an-entity) explains the words here. A
[`ManagedClassNameFilter`](/reference/spring#managedclassnamefilter) is what Spring Boot asks which entity classes to
keep; `PersistenceManagedTypes` is a list of the classes that JPA manages, and an `EntityManagerFactory` is what starts
Hibernate ([both](/reference/spring#entitymanagerfactory-and-persistencemanagedtypes)). An `@Embeddable` is an object
whose fields are columns of the entity that embeds it
([`@Embeddable`](/reference/spring#mappedsuperclass-embeddable-embedded)).

| Message (shortened) | Meaning and fix |
|---|---|
| `@DefaultEntity D must be a concrete @Entity whose direct superclass is an abstract @MappedSuperclass` | Fix the module's [class shape](/further/replacing-an-entity#a-replaceable-entity). |
| `Two @DefaultEntity classes share the base B: A and C` | Only one default per base. |
| `Entities [...] replace the same default D: only one may extend B` | Only one site entity may replace a default. |
| `The application's ManagedClassNameFilter keeps several entities for the replaceable base B: [...]. Have it keep exactly one of them, or remove it to use Aquila's (see DefaultEntityFilter)` | Your own filter lets through both the default and a replacement, or two replacements. [Make it drop all but one](/further/replacing-an-entity#the-rule). |
| `X.f is typed with B. The application's ManagedClassNameFilter keeps no entity for the replaceable base B (it drops [...]). Have it keep exactly one of them, or remove it to use Aquila's (see DefaultEntityFilter)` (or `X.f names B`, or `Y extends B`; B may also be one of the dropped entities) | Your own filter drops every entity under B, which is allowed, but X.f or the extension Y is kept and still points at B. Let one entity through, or [drop X or Y as well](/further/replacing-an-entity#the-rule). |
| `X.f is typed with B. The application's PersistenceManagedTypes keeps no entity for the replaceable base B (it leaves out [...]). Have it list exactly one of them, or leave their package out of the entity scan` (same variants) | The same rule for your own list of classes: it leaves out the entity that is live for B, while X or Y, which it lists, still points at B. List that entity, or leave X or Y out too. If your list names the default while a replacement is in the entity scan, list the replacement instead, or take it out of the scan. |
| `D is a @DefaultEntity that a site entity replaces, but it is still managed. An EntityManagerFactory or list of managed types defined by the application lists it; have it leave the class out` | Hibernate was given D as well as its replacement. Look for an `EntityManagerFactory` or `PersistenceManagedTypes` bean of your own that lists D, and leave D out. (A filter that keeps both gets the "keeps several entities" error above.) |
| `C is still managed, although the application's ManagedClassNameFilter leaves it out. An EntityManagerFactory or list of managed types defined by the application bypasses that filter; have it leave the class out too` | The same, for a class that is not a `@DefaultEntity`: your filter chose another class over C, but your own JPA setup still lists C. |
| `X.f names D, which has been replaced by R. Use the base B or the replacement instead` | A `targetEntity` names a replaced default. Type the field with the base and drop the `targetEntity`. |
| `X.f is typed with D, which has been replaced by R. Use the base B or the replacement instead` | The same, for a field (or a collection's element) whose Java type is the replaced default. Type it with the base. |
| `X.f is typed with D, which has been replaced by R. Use the replacement instead (an @Embeddable can't hold an association to the base yet)` (or `X.f names D`) | The same, for a field of an `@Embeddable`, even one that no entity uses. Type it with R, or move the association to the entity and type it with the base. |
| `X.f names B in targetEntity. Aquila points a field typed with a replaceable base at the active class, but can't change a targetEntity. Remove the targetEntity and type the field with B` | A `targetEntity` names a replaceable base. Do as it says; the field then follows the live class. |
| `X.f is typed with T, an abstract @MappedSuperclass; it must be typed with an entity, or with the base of a @DefaultEntity` (or `X.f names T` when a `targetEntity` does) | T has no table, and no `@DefaultEntity` directly under it, so there is nothing to point at. |
| `X.f: Map-valued associations to a replaceable base are not supported yet; use a List or Set instead` | As it says. |
| `X.f: associations to a replaceable base inside an @Embeddable are not supported yet; move the association to the entity` | As it says. |
| `X.f: Aquila can't read the collection's element type; use a concrete element type (such as List<Page>) or set targetEntity` | The collection is raw, or its element is a wildcard or type variable (`List<? extends AbstractPage>`, `List<T>`). `List<AbstractPage>` is fine. |
| `X.f sets @ManyToOne(a), which Aquila doesn't know how to keep when it retargets the field; remove it, or type the field with a concrete entity` | The annotation (whichever of the four it is) has an attribute `a` that is not in Jakarta Persistence 3.2, from a newer JPA version. Aquila stops rather than risk losing it. |
| `Associations typed with a replaceable base need hibernate.xml_mapping_enabled left on, because Aquila points them at the active class through a generated orm.xml, but this application sets it to false. Remove that setting, or type these fields with a concrete entity: X.f, ...` | As it says ([Limits](/further/limits#associations-typed-with-a-replaceable-base)). |
| `X.f is in aquila.core.association-targets but is not an association; leave that setting to Aquila` (or `but the class has no such field`) | That Hibernate setting is how Aquila passes its list; remove yours. |
| `Hibernate did not retarget X.f to R; on entity E it points at T. Either the application sets up JPA itself, or Hibernate V treats Aquila's generated orm.xml differently. Type the field with a concrete entity or set targetEntity, and see 'Limits' in docs/using-aquila-cms.md` (or `it is not mapped` instead of `it points at T`) | A safety check once Hibernate has started, which you should not normally see. It can appear after an upgrade to a Hibernate version that reads the XML differently, or when your own JPA setup starts but maps the field otherwise ([Limits](/further/limits#associations-typed-with-a-replaceable-base)). |

## The password and the database

| Message (shortened) | Meaning and fix |
|---|---|
| `aquila.cms.admin.password-hash must be set` / `must be an encoded hash like {bcrypt}...` | See [The admin password](/start/configuration#the-admin-password). |
| `Aquila CMS supports PostgreSQL and H2; detected V` | See [Databases](/further/databases). |

## Errors from Hibernate

Hibernate's own `ddl-auto: validate` errors (missing column, wrong type) are the other kind you will meet: they mean the
migration and the entity disagree ([Migrations](/basics/migrations)). One more of Hibernate's own points at an
unsupported JPA setup:
`org.hibernate.AnnotationException: Association 'X.f' targets the type 'T' which is not an '@Entity' type`, with a
replaceable base as T ([Limits](/further/limits#associations-typed-with-a-replaceable-base)).

## Warnings

Two checks only **warn** and let the application start. The first logs a WARN once at startup for each concrete class
carrying `@CmsType` (directly or inherited) that Hibernate did not map:
`X is marked @CmsType but is not a JPA entity, so the CMS ignores it. Add @Entity to make it a content type.` (or "Add
@Entity and extend dev.aquilacms.core.Model" when the class does not extend `Model` yet). It looks in the packages Boot
scans for entities (your application's packages, or your
[`@EntityScan`](/reference/spring#entityscan-enablejparepositories)). Abstract classes and `@MappedSuperclass` bases are
left alone, since they are legitimate `@CmsType` bases, and so is a class that already has `@Entity` but was left out on
purpose, such as a replaced `@DefaultEntity` ([Replacing an entity](/further/replacing-an-entity)). The second,
`X: default sort key 'k' is left out of public lists because the field is not in the public API`, means a public type's
`defaultSort` names a field the public API does not show; public lists sort without it
([Sort](/basics/reading-content#sort)).

Next: [Databases](/further/databases).
