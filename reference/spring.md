# Spring concepts used

Here you look up the ideas of Spring, and of the libraries that come with it, that the other pages name. You need to
know none of them before you start.

## Bean, injection {#bean-injection}

A bean is an object that Spring creates and keeps, usually one of each class. A bean names the other beans it needs as
constructor parameters, and Spring passes them in (injection). You declare a bean with `@Component` on the class, or
with a `@Bean` method, in a `@Configuration` class, that returns it. When several beans fit, Spring picks the one marked
`@Primary`.

## `@SpringBootApplication` {#springbootapplication}

Goes on the application's main class. It switches auto-configuration on, and makes Spring look for `@Component` and
`@Configuration` classes in that class's package and below.

## `@ComponentScan` {#componentscan}

Names the packages that Spring searches for classes marked `@Component` or `@Configuration`, to make beans of them.
`@SpringBootApplication` already does this for its own package and below, so a site seldom writes it. Adding Aquila
needs none.

## Starter + auto-configuration {#starter-auto-configuration}

A starter is a dependency that brings in what one feature needs, so that you add one entry to `pom.xml` instead of
several. Auto-configuration is setup that a library brings with it and that Spring Boot switches on because the library
is there. Adding the jar of Aquila CMS is enough: Boot reads the file `META-INF/spring/...AutoConfiguration.imports` in
it and loads `AquilaCmsAutoConfiguration`, the CMS's configuration, if its conditions hold.

## `@ConditionalOnProperty`, `@ConditionalOnWebApplication` {#conditionalonproperty-conditionalonwebapplication}

Conditions on a configuration class: Boot skips it when one doesn't hold. The CMS switches on only in a web app and
unless `aquila.cms.enabled=false`.

## `@ConditionalOnMissingBean` {#conditionalonmissingbean}

A condition too: the bean is made only if the application has none of that type. So a bean of your own takes the place
of the CMS's.

## `@Import` list in the auto-configuration {#import-list-in-the-auto-configuration}

`@Import` names classes, one by one, for Spring to make beans of. Aquila's auto-configuration lists every bean of the
CMS this way (no classpath scanning).

## `@AutoConfigurationPackage` {#autoconfigurationpackage}

Adds a package to those in which Spring Boot looks for entities and repositories. It adds to the application's own and
replaces nothing. Aquila CMS names its own package this way, and a module does the same
([The auto-configuration](/modules/overview#the-auto-configuration)).

## `@ConfigurationProperties` {#configurationproperties}

Marks a class that Spring fills with the settings under one prefix, so that your code reads them as typed values of a
Java object. In Aquila CMS, `AquilaCmsProperties` is such a class, for `aquila.cms.*`.

## Spring profile {#spring-profile}

A named set of settings that you switch on, for example with the property `spring.profiles.active`. The settings of a
profile `prod` can be in `application-prod.yml`, or in a part of `application.yml` marked with
`spring.config.activate.on-profile: prod`.

## Controller, Service, Repository {#controller-service-repository}

`@RestController` handles HTTP, services hold logic, repositories talk to the DB.

## Spring Data repository interface {#spring-data-repository-interface}

An interface; Spring generates the implementation (`findAll`, `save`, ...).

## `DataSource` {#datasource}

The object through which Java code gets connections to a database. Spring Boot makes one from the `spring.datasource.*`
properties; the CMS and your site share it.

## JPA entity (`@Entity`) {#jpa-entity-entity}

A class mapped to a table. Your content types are entities.

## Lazy loading and `open-in-view` {#lazy-loading-and-open-in-view}

A link from one entity to another can be lazy: the other row is read only when your code first uses it, which needs an
open database session. With `spring.jpa.open-in-view=true`, Spring Boot's default, the session stays open for the whole
request; with `false` it does not. Aquila CMS draws a page's views after the transaction that loaded its data
([Loading data](/pages/loading-data#lazy-relations)).

## `@EntityScan`, `@EnableJpaRepositories` {#entityscan-enablejparepositories}

Name the packages in which Spring looks for entities and for repositories, in place of the ones Boot would use. Most
sites need neither ([Limits](/further/limits#jpa-scanning)).

## `@MappedSuperclass`, `@Embeddable` / `@Embedded` {#mappedsuperclass-embeddable-embedded}

A mapped superclass has no table of its own: its fields are columns in the tables of the entities that extend it. An
embeddable is an object whose fields are columns in the table of the entity that embeds it. Aquila's `Model` is a mapped
superclass that gives an entity its `id` and timestamps; `Publication` and `SoftDeletion` are embeddables.

## `@Transactional` {#transactional}

A transaction is a group of database changes that are saved together or not at all. When other code calls a bean's
method marked `@Transactional`, Spring runs it inside a transaction. A call from another method of the same object
starts none, because Spring adds the transaction around the calls that reach the object from outside.

## JPA metamodel + annotations (`@CmsType`, `@CmsField`) {#jpa-metamodel-annotations-cmstype-cmsfield}

The metamodel is the list of what Hibernate mapped. At startup the CMS reads the entities in it and builds an immutable
descriptor per type.

## `BeanWrapper` {#beanwrapper}

Spring's reflection helper that sets fields through setters; the CMS fills entities with it.

## Bean Validation (`@NotBlank`, `@Size`) + `Validator` {#bean-validation-notblank-size-validator}

Rules on the field; the CMS runs them on every save and returns the violations as field errors.

## `Specification` (Spring Data JPA) {#specification-spring-data-jpa}

A reusable WHERE clause; `SoftDeletable.notTrashed()` is one. The CMS builds its list queries from them.

## Application events {#application-events}

An object that one part of an application publishes and that any bean may receive, in a method marked `@EventListener`.
The CMS publishes `ItemPublished` when an item goes live, and listeners run in the same transaction
([Events](/modules/events)). A method marked `@TransactionalEventListener` instead waits for the transaction to end, by
default until it has been committed.

## `DispatcherServlet` {#dispatcherservlet}

The servlet at the front of Spring MVC: it receives the requests and passes each to the controller that handles it.

## `HandlerMapping` {#handlermapping}

Spring MVC asks these beans in order "who handles this request?". `aquila-page` adds two: one for `/`, one for page
URLs, after the site's routes.

## `WebMvcConfigurer` {#webmvcconfigurer}

An interface with which a bean adds to the setup of Spring MVC, the part of Spring that answers web requests. With it you
register view controllers (`addViewControllers`: a path that only shows a view) and interceptors (code that runs around a
request). Aquila CMS's pages give way to your view controllers, and your interceptors run for pages too.

## `Model` {#model}

The object in which a controller puts named values for a template to use: Spring's `org.springframework.ui.Model`. It
has nothing to do with Aquila's `dev.aquilacms.core.Model`, the class that your entities extend to get an id and the
created and updated dates.

## Thymeleaf {#thymeleaf}

Draws HTML on the server from a template file ([Pages](/pages/overview)).

## `MessageSource` {#messagesource}

Looks up labels in `messages.properties` by key and locale.

## Resource handlers {#resource-handlers}

How Spring MVC serves files, such as scripts and pages: a handler answers the requests of a URL pattern with the files
of a folder or a jar. Boot adds handlers for folders of your site such as `static`;
`spring.web.resources.add-mappings=false` switches them off.

## `ManagedClassNameFilter` {#managedclassnamefilter}

Boot asks this filter "keep this entity class?" while it builds Hibernate's class list. Aquila's, `DefaultEntityFilter`,
drops replaced `@DefaultEntity` classes.

## `EntityManagerFactory` and `PersistenceManagedTypes` {#entitymanagerfactory-and-persistencemanagedtypes}

An `EntityManagerFactory` is JPA's object that starts Hibernate over one database; Spring Boot makes one, unless the
application defines its own. `PersistenceManagedTypes` is Spring's list of the classes that such a factory manages.
Aquila CMS supports the one that Boot makes ([what that leaves out](/further/limits#associations-typed-with-a-replaceable-base)).

## Hibernate's `MetadataSourcesContributor` {#hibernates-metadatasourcescontributor}

A hook that Hibernate calls while it still collects its mappings. Aquila's, `RetargetMetadataContributor`, uses it to
point associations typed with a replaceable base at the live class ([Replacing an
entity](/further/replacing-an-entity)).

## `SecurityFilterChain` and `@Order` {#securityfilterchain-and-order}

An ordered list of filters per URL pattern, which a request passes before it reaches a controller; the first chain whose
matcher fits wins. The CMS chain matches `/cms/**` and sits first; your site's has no matcher and comes later.

## `HttpFirewall` {#httpfirewall}

Spring Security's check of each request before any filter chain sees it; it refuses addresses that look like an attempt
to get round the rules. With Aquila CMS in a site it checks every address of the site
([Limits](/further/limits#the-request-firewall)).

## `ProblemDetail` {#problemdetail}

Standard JSON error body (RFC 9457).

## `@ExceptionHandler` {#exceptionhandler}

Marks a method that answers a request when the exception it names is thrown; what it returns is sent. In a controller it
serves that controller's methods. In a class marked `@ControllerAdvice` or `@RestControllerAdvice` it serves many.

## `@RestControllerAdvice` {#restcontrolleradvice}

A class with this annotation handles the errors of many controllers in one place. The CMS limits its own to the CMS
controllers, with `basePackages=...`, so your site's own errors are untouched.

## Spring Data REST {#spring-data-rest}

A library that serves an application's repositories as REST addresses. Aquila CMS does not use it; a site that adds it
has to keep the CMS's repositories out ([Limits](/further/limits#spring-data-rest)).

## Flyway {#flyway}

Versioned SQL migrations run at startup.

## `@SpringBootTest` + failsafe (`*IT`) {#springboottest-failsafe-it}

Starts the whole app for a test; ITs run in `mvn verify`.

## `@DataJpaTest` {#datajpatest}

A test that starts only the JPA part of an application. It does not load Aquila CMS
([Limits](/further/limits#associations-typed-with-a-replaceable-base)).
