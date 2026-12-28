# Running in production

After this page you can build your site into one jar, run it on a server and keep its data when you deploy it again.
The steps were tried with version 0.1.0, on Linux, with a new site and its H2 database. PostgreSQL was not tried (see
[The database](#the-database)); what else was not tried is at the [end](#not-tried).

## Build the jar

In the folder of the site, here `my-site`:

```sh
./mvnw package
```

This runs the site's tests and writes `target/my-site-0.1.0-SNAPSHOT.jar`, with every library of the site inside. The
test of a new site uses a database in memory and a password of its own, so it does not touch your data. The server needs
Java 25 or newer to run the jar.

## Run the jar

```sh
java -jar target/my-site-0.1.0-SNAPSHOT.jar
```

The site listens on port 8080. To choose another, here 8082, give the environment variable `SERVER_PORT`, or add
`--server.port=8082` to the end of the command:

```sh
SERVER_PORT=8082 java -jar target/my-site-0.1.0-SNAPSHOT.jar
```

The admin is at `/cms/admin/`. `kill` with the process id of `java` stops the site. A restart logs the admin out.

The log has a line "Using generated security password", which [is not the admin's
password](/further/limits#the-using-generated-security-password-log-line).

## Where the data is

A new site keeps two things in the folder **from which you start the jar**, which need not be the folder of the jar or
of the site:

| Path | What it holds |
|---|---|
| `data/my-site.mv.db` | The database (H2) |
| `data/cms-media/` | The uploaded files |

Started from another folder, the site does not find them: it starts with a new, empty database. To deploy again, stop
the site, put the new jar in place and start it from the same folder. Neither the database nor the uploaded files are in
the jar. Keep them, and keep them together: the database lists the files that the folder holds.

To name fixed places instead, set both properties, in `application.yml` or as the environment variables
`SPRING_DATASOURCE_URL` and `AQUILA_CMS_MEDIA_STORAGEPATH`. In the file, merge these lines into the
`spring:` and `aquila:` that [are already there](/start/configuration#where-a-setting-goes-in-the-file). With
`/srv/my-site` as an example:

```yaml
spring:
  datasource:
    url: "jdbc:h2:file:/srv/my-site/data/my-site"

aquila:
  cms:
    media:
      storage-path: /srv/my-site/data/cms-media
```

`spring.datasource.url` is the address of the database, from which Spring Boot makes the site's connections
([`DataSource`](/reference/spring#datasource)). The other property is on [Properties](/reference/properties).

## The database

To use PostgreSQL in place of H2, read first what is supported and tested: [Databases](/further/databases). The steps on
this page were not run with PostgreSQL.

The site needs the PostgreSQL driver. Add it to the `dependencies` of `pom.xml`; it needs no version:

```xml
<dependency>
  <groupId>org.postgresql</groupId>
  <artifactId>postgresql</artifactId>
  <scope>runtime</scope>
</dependency>
```

Then set these three properties, which are the ones the project's PostgreSQL test sets. The values are examples.
Merge the lines into the `spring:` that the file [already has](/start/configuration#where-a-setting-goes-in-the-file),
where this `url` takes the place of the old one:

```yaml
spring:
  datasource:
    url: "jdbc:postgresql://localhost:5432/my_site"
    username: my_site
    password: change-me
```

A password need not be in the file: the environment variable `SPRING_DATASOURCE_PASSWORD` sets it too. The uploaded
files stay in their folder on disk, whichever database you use.

## What to change from a development site

| What | What to do |
|---|---|
| The admin's password hash | `application.yml` is packed into the jar, with the hash in it. Give the server a password of its own, and its hash from outside, as the environment variable `AQUILA_CMS_ADMIN_PASSWORDHASH`, which wins over the file: [Before you publish the site's code](/start/configuration#before-you-publish-the-site-s-code). |
| `spring.jpa.hibernate.ddl-auto` | A new site has `validate`. Leave it: [`ddl-auto` results](/basics/migrations#ddl-auto-results). |
| The port | 8080 unless you set `SERVER_PORT` or `server.port`, as [above](#run-the-jar). |
| Upload limits | A new site lets 10MB through (`spring.servlet.multipart.max-file-size` is 11MB, `max-request-size` 12MB). To allow larger files, raise these and the CMS's own limit together: [Uploads](/further/uploads). |

## Not tried

Nobody has run these:

- a reverse proxy in front of the site;
- more than one instance of the site;
- a container image.

Next: [Writing a module](/modules/overview).
