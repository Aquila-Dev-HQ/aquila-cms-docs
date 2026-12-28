# What a site contains

After this page you know what each file that `aquila new` writes is for, and where your own code goes.

```text
my-site/
  pom.xml                               the libraries the site uses (Maven's project file)
  mvnw, mvnw.cmd, .mvn/                 the Maven Wrapper: it downloads Maven, so you need not install it
  src/main/java/com/example/mysite/     Application.java, which starts the site
  src/main/resources/application.yml    the settings, with the hash of the admin's password
  src/main/resources/db/migration/      empty: your SQL files, which make your tables, go here
  src/main/resources/static/index.html  a welcome page with a link to the admin
  src/test/java/com/example/mysite/     one test: the site starts
  README.md
  .gitignore
```

## The files

- **`pom.xml`** is what Maven, the build tool, reads: it names the site and lists its libraries. Most of them are Spring
  Boot *starters*, sets of libraries that belong together and switch on their own setup
  ([Starter + auto-configuration](/reference/spring#starter-auto-configuration)).
- **`mvnw`, `mvnw.cmd` and `.mvn/`** are the Maven Wrapper: `mvnw` is the script you type in place of `mvn`, `mvnw.cmd`
  is the one for Windows (not tried), and `.mvn/` says which version of Maven to download.
- **`Application.java`** holds the `main` method that starts the site. Its `@SpringBootApplication` switches
  auto-configuration on, and makes Spring look for your classes in its package and below, so keep them there
  ([`@SpringBootApplication`](/reference/spring#springbootapplication)).
- **`application.yml`** is the file Spring Boot reads its settings from when the site starts; see
  [Configuration](/start/configuration).
- **`db/migration/`** is where Flyway looks: it runs each SQL file there that has a version in its name, such as
  `V1__article.sql`, once, when the site starts ([Flyway](/reference/spring#flyway)).
- **`static/index.html`** is served as it is, like every file in `static`: `static/logo.png` is at `/logo.png`.
- **`ApplicationTest.java`** starts the whole application with a database in memory, so it never touches your data
  ([`@SpringBootTest`](/reference/spring#springboottest-failsafe-it)). `./mvnw test` runs it.
- **`README.md`** says how to run the site and how to add its first content type.
- **`.gitignore`** keeps what the build makes, the `data` folder and editors' files out of Git.

## Worth knowing

- **No content type and no front end.** The admin starts out with nothing to edit. The site's `README.md` shows how to
  add the first content type. The welcome page is a placeholder for your own.
- **The data** is in an H2 database, a file in the folder `data` inside the site, with the uploaded files beside it.
  Delete the folder to start afresh. (`data` is made in the folder the site is started from: with `java -jar`, that
  is wherever you run the command.)
- **`--with page`**, [given to `aquila new`](/start/installation#create-a-site-and-run-it), adds the pages module (pages
  made in the admin, each with an address of its own), a first page template in
  `src/main/resources/templates/pages/content.html` and `README-pages.md`, which says how to use it.
- **The site does not need the `aquila` tool.** It is an ordinary Maven project: `./mvnw spring-boot:run` starts it
  (with `SERVER_PORT=8082` in front for [another port](/start/installation#another-port)), and `./mvnw package` makes a
  jar that runs with `java -jar`. Your IDE can open it as a Maven project.

Next: [Configuration](/start/configuration).
