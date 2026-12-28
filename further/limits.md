# Limits

This page lists what Aquila CMS 0.1.0 does not do, and what adding it changes in your site, so that you can check before
you build on it. In what follows, the host is your site and the module is `aquila-cms`. The limits of uploads and media
addresses are on [Uploads](/further/uploads).

Sent here by a startup error about an association? See
[Associations typed with a replaceable base](#associations-typed-with-a-replaceable-base).

## The firewall and security {#the-firewall-and-security}

### The request firewall {#the-request-firewall}

Once the module is present, Spring Security's `StrictHttpFirewall`, which refuses requests that look suspicious, checks
**all** host URLs, not just `/cms/**`: it answers 400 to `;` path parameters (`;jsessionid`), encoded slashes and
unusual HTTP methods. Hosts needing WebDAV or custom methods must configure their own
[`HttpFirewall`](/reference/spring#httpfirewall) bean, an object that Spring creates and keeps
([Bean, injection](/reference/spring#bean-injection)).

### The "Using generated security password" log line {#the-using-generated-security-password-log-line}

In a host with no security config of its own, Boot logs this at
startup. It is Boot's normal behaviour when spring-security is on the classpath; the CMS never uses that user, and
the host's pages stay open.

### Host security {#host-security}

Define your own [`SecurityFilterChain`](/reference/spring#securityfilterchain-and-order) freely, with default order and no
conflict. It is the set of rules that a request passes before it reaches your code. The CMS chain claims only `/cms/**`
and has the highest precedence there, so host credentials never open the CMS and CMS login never opens host pages. Do not
add `securityMatcher("/cms/**")` yourself.

### `aquila.cms.enabled=false` and host security {#aquila-cms-enabled-false-and-host-security}

The module's security chain is what stops Spring Boot's default security (every URL needs a login, HTTP Basic with a
generated password) from being created. With the module switched off that default comes back as soon as spring-security
is on the classpath, and **every host URL answers 401**. A test of the project pins this. When you disable the module,
define your own `SecurityFilterChain` bean, or exclude Boot's servlet web security auto-configuration
(`org.springframework.boot.security.autoconfigure.web.servlet.ServletWebSecurityAutoConfiguration`). Auto-configuration
is setup that Boot switches on because a library is there
([Starter + auto-configuration](/reference/spring#starter-auto-configuration)).

### Logout and sessions {#logout-and-sessions}

CMS logout removes only the CMS login from the HTTP session (and gives it a new id); it does
not invalidate the session, so the host's own session data and login survive.

### Page URLs follow your security rules {#page-urls-follow-your-security-rules}

A site that asks for a login everywhere has to open the page URLs itself:
[Page URLs, and what wins over a page](/pages/urls#page-urls-and-what-wins-over-a-page) shows how.

## Addresses and the context path {#addresses-and-the-context-path}

### Context paths {#context-paths}

`server.servlet.context-path` is not supported in 0.1.0 (the CSRF cookie path is `/cms`).

### Ticking a home page replaces your welcome page {#ticking-a-home-page-replaces-your-welcome-page}

With the [pages module](/pages/overview), a published page with "Home page?" ticked is served at `/` instead of
`static/index.html`. What wins at `/` in each case is in
[What wins at `/`](/pages/urls#what-wins-at).

## Entities and scanning {#entities-and-scanning}

### JPA scanning {#jpa-scanning}

Hosts must not declare [`@EnableJpaRepositories` or `@EntityScan`](/reference/spring#entityscan-enablejparepositories),
which name the packages that Spring searches for repositories and entities, without including the `dev.aquilacms.cms`
packages; doing so stops the CMS's entities and repositories from registering. One
[DataSource](/reference/spring#datasource) and one
[EntityManagerFactory](/reference/spring#entitymanagerfactory-and-persistencemanagedtypes) are assumed. Your
content-type entities are found in your own packages the same way (the packages Boot scans, or your `@EntityScan`), and
so are replaced defaults ([Replacing an entity](/further/replacing-an-entity)). The pages module needs
[one package more](/pages/overview#also-worth-knowing).

### Bean and entity names {#bean-and-entity-names}

The module's [Spring Data repositories](/reference/spring#spring-data-repository-interface) are
`CmsMediaAssetRepository`, `CmsRevisionRepository` and `CmsReferenceRepository`, and its JPA entities are named
`CmsMediaAsset`, `CmsRevision` and `CmsReference` (tables `cms_*`), so a host's own `Revision` or `Reference` entity
does not clash. Module `@Bean` methods use an `aquilaCms` prefix (`aquilaCore` in `aquila-core`, `aquilaPage` in
`aquila-page`, whose entity is named `AquilaPage`). Your content-type entities keep their own names: the CMS finds them
through [JPA's metamodel](/reference/spring#jpa-metamodel-annotations-cmstype-cmsfield) and builds its own internal
repositories for them, so you write none. `aquila-core` adds a
[`ManagedClassNameFilter`](/reference/spring#managedclassnamefilter) bean (`DefaultEntityFilter`) that leaves replaced
`@DefaultEntity` classes out of Hibernate. A host that defines its **own** `ManagedClassNameFilter` takes over (Aquila's
backs off), and it must then keep at most one entity per replaceable base, and exactly one for a base that something it
keeps points at, or startup fails (see [Replacing an entity](/further/replacing-an-entity#the-rule) and
[Startup errors](/further/startup-errors#replaceable-entities)).

### `aquila.cms.enabled=false` and `MediaAsset` {#aquila-cms-enabled-false-and-mediaasset}

`MediaAsset` (entity `CmsMediaAsset`) is registered for scanning by the CMS's
[auto-configuration](/reference/spring#starter-auto-configuration). With the CMS switched off it is not scanned, so a
host entity that references it (a `cover` field, say) fails Hibernate's startup. Keep the CMS on, or remove those
references.

### Associations typed with a replaceable base {#associations-typed-with-a-replaceable-base}

Associations typed with a [replaceable base](/further/replacing-an-entity#linking-to-a-replaceable-entity) have these
limits. An association typed with a concrete entity meets only the ones that say so: your own `orm.xml`, and a field
typed with a replaced default.

- **Hosts that set up JPA themselves are not supported**: your own `EntityManagerFactory`,
  `LocalContainerEntityManagerFactoryBean` or
  [`PersistenceManagedTypes`](/reference/spring#entitymanagerfactory-and-persistencemanagedtypes) bean, several
  persistence units, or Hibernate started by hand (`Configuration`, `MetadataSources`). Aquila passes its list through
  the Hibernate settings that Spring Boot prepares. What happens depends on whether your setup uses them:
  - **It doesn't**: Hibernate started by hand, or a factory made without Boot's `EntityManagerFactoryBuilder`. The
    list never arrives, so Hibernate refuses the field at startup: `org.hibernate.AnnotationException: Association
    'X.f' targets the type 'T' which is not an '@Entity' type`, where T is the base. (With Java assertions on,
    `-ea`, as in Maven tests, an `AssertionError` without a message comes first.) If it is for another database,
    with no such associations, Aquila changes nothing there.
  - **It does, with your own `PersistenceManagedTypes` bean.** Aquila treats an entity your list leaves out as one your
    filter dropped ([Replacing an entity](/further/replacing-an-entity#the-rule)): it stays unmapped, and your list must
    keep exactly one entity for each base that something it lists points at. A list that keeps none of a base's entities
    is fine when nothing listed uses the base, as with a list made for a second database. An entity that you list but
    the entity scan does not see is not pointed at the live class, so its base-typed fields fail with the error above.
    If there is exactly one `PersistenceManagedTypes` bean, Aquila takes it as the main factory's list, even when you
    made it for a second database. With several, it reads the [`@Primary`](/reference/spring#bean-injection) one, or
    else the one named `persistenceManagedTypes`, as Boot does; if neither exists it reads none.
  - **It does, with a factory made with Boot's `EntityManagerFactoryBuilder`.** The list arrives, but it was made
    from the entity scan and not from the classes you gave the factory. Where the two differ, startup may fail (the
    same error can then name the live class as T), or Hibernate may map an entity you left out, without an error.
    The same goes for a second factory made with the builder for another database: it receives the list too, so it
    may map the first database's entities, or fail.
- **`hibernate.xml_mapping_enabled` must stay on** (it is by default), because the real targets reach Hibernate as XML.
- **Not supported yet, each with its own [startup error](/further/startup-errors#replaceable-entities)**: `Map`-valued
  associations to a base (`Map<String, AbstractPage>`), and associations to a base inside an `@Embeddable`.
- **Generic fields are left to Hibernate.** A single `@ManyToOne T ref` on a generic mapped superclass, where a
  subclass binds `T` to a base, is not pointed at the live class and fails with the Hibernate error above. Declare the
  field with the base type itself.
- **Annotate the field, not the getter.** Aquila reads association annotations on fields only, so a base-typed
  association annotated on its getter is not pointed at the live class and is not supported.
- **Static metamodel classes** (`PageSeo_`, if you generate them) are made at compile time from the Java type, so
  they type the attribute with the base, not with the live class.
- **Put every cascade in the JPA annotation.** If a base-typed field has both a non-empty JPA `cascade`
  (`@ManyToOne(cascade = ...)`) and Hibernate's deprecated `@Cascade`, the `@Cascade` value is lost, without an
  error: the generated XML carries the JPA cascades, and Hibernate writes those over `@Cascade`.
- **Your own `orm.xml` is not read by Aquila's checks.** If it already sets `target-entity` for a field typed with an
  abstract `@MappedSuperclass` that is not a replaceable base, startup now fails with the "is typed with T, an abstract
  @MappedSuperclass" error ([Startup errors](/further/startup-errors#replaceable-entities)). The same goes for a field
  typed with a replaced default: it fails with the "which has been replaced by" error, whatever your `orm.xml` points it
  at. Set `targetEntity` in the annotation instead.
- **A field typed with a replaced default stops startup wherever it is**, in an entity, a mapped superclass or an
  [`@Embeddable`](/reference/spring#mappedsuperclass-embeddable-embedded), even an `@Embeddable` that no entity uses
  ([Startup errors](/further/startup-errors#replaceable-entities)).
- **[`@DataJpaTest`](/reference/spring#datajpatest) does not load Aquila.** It starts only Spring's own JPA setup, so an
  entity with a base-typed field makes the test fail with the Hibernate error above (under Maven, the `AssertionError`
  without a message). Add `@ImportAutoConfiguration(AquilaCoreAutoConfiguration.class)`, which switches on one
  auto-configuration by name, to the test class. The imports are
  `org.springframework.boot.autoconfigure.ImportAutoConfiguration` and
  `dev.aquilacms.core.config.AquilaCoreAutoConfiguration`.

## Lists of records {#lists-of-records}

[Lists of records](/basics/records) (`@CmsRecords`) have these limits.

- **No filtering, sorting or searching** by what is inside a record. Use a content type of its own for things you want
  to look up.
- **No setting for how many records** a list may hold.
  [Bean Validation](/reference/spring#bean-validation-notblank-size-validator)'s `@Size(max = 10)` on the field counts
  the records, and the server checks it on every save, but the form doesn't show the limit.
- **Each media file or link inside a record costs a query of its own** when the item is read. A list page of 20 posts
  with five images each in their records makes 100 of them, less the files that occur twice.
- **A new record in the admin starts with empty values**, not with the defaults of the Java class:
  `private boolean visible = true` shows as unticked, and is saved so. The top-level fields of a new item do the same.
- **An unread record can't be repaired in the admin's own editor**, only removed. Make the class fit the data again. (A
  [module's editor](/modules/admin-plugins#an-editor-for-one-field) could repair one whose class still exists.)
- **The draft is of the whole item.** A single record has no draft or history.

## The rest {#the-rest}

### Flyway {#flyway}

The CMS runs its own Flyway after yours and before Hibernate, with a history table of its own: see
[The order of migrations](/basics/migrations#the-order-of-migrations).

### Docker {#docker}

The project's [PostgreSQL tests](/further/databases#what-the-projects-tests-do-on-postgresql) need Docker
(Testcontainers) and are skipped without it.

### Host error handling and JSON {#host-error-handling-and-json}

CMS error handling runs first for CMS controllers only, so a host's catch-all `@ExceptionHandler(Exception.class)`
advice (a method that handles errors, in a [class for many controllers](/reference/spring#restcontrolleradvice)) does
not see CMS errors (it still handles the host's). The CMS JSON field names are fixed (`@JsonProperty`), so a host's
global Jackson naming strategy (for example snake_case) does not rename them.

### Spring Data REST {#spring-data-rest}

If the host adds [Spring Data REST](/reference/spring#spring-data-rest), which serves repositories over HTTP, it would
export the CMS repositories as REST endpoints too. Set `spring.data.rest.detection-strategy=annotated` (only
repositories carrying `@RepositoryRestResource` are exported) or an equivalent exclusion.

### Open-in-view {#open-in-view}

The CMS builds every response (admin and public) inside its own read-only
[transaction](/reference/spring#transactional), so it does not depend on
[`spring.jpa.open-in-view`](/reference/spring#lazy-loading-and-open-in-view), and a host may turn it off. (That setting
keeps Hibernate's session open for the whole request, which lazy relations such as a `link` field would otherwise need;
the CMS does not lean on it. Your own controllers that touch lazy relations still do.)

### `spring.messages.use-code-as-default-message` {#spring-messages-use-code-as-default-message}

With `spring.messages.use-code-as-default-message=true`, a missing messages key returns the key itself, so the admin
shows keys such as `BlogPost.title`. Why, and what to do, is in
[Labels: the messages file](/basics/content-types#labels-the-messages-file).

### Slugs and races {#slugs-and-races}

The CMS checks slug uniqueness itself, but two simultaneous saves can race. See
[Slugs: add a unique constraint](/basics/migrations#your-migrations).

### Trash and restore {#trash-and-restore}

Trash and restore write `deleted_at` and `updated_at` with a direct update, which does not validate the item or run your
`@PreUpdate` callbacks (methods that JPA calls before an update). See
[Drafts and trash](/basics/drafts-and-trash#drafts-trash-and-deleting).

### A select's stored value can leave the list {#a-selects-stored-value-can-leave-the-list}

What happens to an item whose stored value is no longer among the choices is in
[A select whose choices come from code](/modules/admin-plugins#a-select-whose-choices-come-from-code-cmsfield-options).
For a template of the pages module this happens when its file or its controller is removed from the code
([Errors](/pages/errors#while-running)).

### Sidebar icons {#sidebar-icons}

The sidebar icons are blank, those of modules' screens and the admin's own alike, and so are most in the rich text
toolbar. This is a known fault; the labels, links and buttons are there.

Next: [Running in production](/further/production).
