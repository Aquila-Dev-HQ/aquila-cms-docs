# Databases

After this page you know which databases Aquila CMS runs on, how far PostgreSQL has been tested, and what to check
after an upgrade of Hibernate.

## Supported databases

PostgreSQL and H2. Any other database makes startup fail with
`Aquila CMS supports PostgreSQL and H2; detected <vendor>`. MySQL/MariaDB support is planned (the migrations are not
written yet). A new site uses H2, in a file ([What a site contains](/start/site-layout)); how to point a site at
PostgreSQL is on [Running in production](/further/production#the-database).

## What the project's tests do on PostgreSQL {#what-the-projects-tests-do-on-postgresql}

`aquila-cms` has a test that runs against a real PostgreSQL 17 server, using Testcontainers, a library that starts one
in Docker. It starts a test site, saves and reads a row of that site's own, stores a pending edit and publishes it, and
saves a list of records and reads it back. The test is skipped when Docker is not available. The build and the release
workflow on GitHub stop if it is skipped. What the tests of the pages module do is on
[its page](/pages/overview#also-worth-knowing).

The column of a [list of records](/basics/records) is a plain `varchar`, chosen because it means the same on both
databases. A long text field is a different matter: see
[`@Lob` and portability](/basics/fields#field-types-validation-and-the-capability-columns).

## When you upgrade Hibernate

When you upgrade Hibernate (usually by upgrading Spring Boot), check the lists of records. `@CmsRecords` carries
Hibernate's `@Type`, whose `UserType` learns which field it is on through a constructor with the parameters
`(CmsRecords, UserTypeCreationContext)`. Hibernate 7.4.15 still marks `UserTypeCreationContext` as incubating, so a
minor release may change it. For whoever works on the CMS itself: `aquila-cms` compiles against the `hibernate-models`
artifact (scope `provided`), whose version Spring Boot does not manage, so set `hibernate-models.version` in
`aquila-cms/pom.xml` to the one that the new `hibernate-core` names.

Next: [Uploads](/further/uploads).
