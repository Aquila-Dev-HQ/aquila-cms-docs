# Migrations

After this page your module can ship its own SQL files, which make its tables in every site that adds it.

## Shipping migrations: `ModuleMigrations` {#shipping-migrations-modulemigrations}

A migration is a versioned SQL file that Flyway runs once on each database, at startup
([Flyway](/reference/spring#flyway)). Declare a `dev.aquilacms.core.migrate.ModuleMigrations` bean, an object that
Spring creates and keeps ([Bean, injection](/reference/spring#bean-injection)), in your
[auto-configuration](/modules/overview#the-auto-configuration), the class that Spring Boot loads from your jar to
declare the module's beans ([Starter + auto-configuration](/reference/spring#starter-auto-configuration)), and put the
files here, one folder per database:

```
src/main/resources/db/my-module/h2/V1__things.sql
src/main/resources/db/my-module/postgresql/V1__things.sql
```

- **The name** is lower-case letters, digits and hyphens, and not `cms`, which is reserved. It names the
  folder and the history table, where Flyway notes what it has run: `my-module` has `my_module_flyway_history` (upper
  case on H2). Every module has its own history, so each starts at V1. Don't change the name after a release: every
  migration would run again.
- **The order at startup:** the modules' migrations run in order of their names, after [the site's and the
  CMS's](/basics/migrations#the-order-of-migrations) and before Hibernate, the library that maps
  [entities](/reference/spring#jpa-entity-entity) (classes mapped to tables) and may check that the tables are there. So
  a module's migration may refer to the CMS's `cms_*` tables. Don't give it a foreign key to the table of a [replaceable
  entity](/further/replacing-an-entity).
- **Prefer a `static` `@Bean` method**, a method whose returned object Spring keeps as a bean ([Bean,
  injection](/reference/spring#bean-injection)). The bean is needed before Hibernate, and Spring can call a static
  method without first creating the configuration class around it, the class that declares the method. A non-static
  method works too, unless that class itself needs Hibernate (it takes an
  [`EntityManagerFactory`](/reference/spring#entitymanagerfactory-and-persistencemanagedtypes), JPA's object that starts
  Hibernate, or a [repository](/reference/spring#spring-data-repository-interface), an object that reads and writes
  entities): Hibernate would wait for the migrations, and the migrations for that class. Startup stops and says so.
- **A site without such a module is untouched**: nothing extra runs and the startup order stays as it was.

## Startup errors

| Startup error (shortened) | Meaning and fix |
|---|---|
| `ModuleMigrations has the name "N"; use only lower-case letters, digits and hyphens` | Rename it. |
| `ModuleMigrations has the name "cms", which is reserved` | Its history table would be the CMS's own. Choose another. |
| `Two ModuleMigrations beans have the name "N", so they would share a folder and a history table` | Give each module its own name, or remove the second bean. |
| `A ModuleMigrations bean is declared by a non-static @Bean method in "C", which needs Hibernate` | Declare that method `static`. |
| `Module "N" declares ModuleMigrations, but there are no .sql files in L` | The folder for this database is missing or empty. All modules are checked before the first module's migrations run. |
| `The migrations of module "N" failed (files in L, history table H)` | Flyway's own error, below it, says which file and why. Never edit a migration that has run; add a new one. A file whose name Flyway can't read is reported here too, such as `V1_init.sql`, which needs two underscores: `V1__init.sql`. |
| `The migrations of ModuleMigrations [...] support PostgreSQL and H2, but this database is D` | See [Supported databases](/further/databases#supported-databases). |

Next: [Admin screens and field editors](/modules/admin-plugins).
