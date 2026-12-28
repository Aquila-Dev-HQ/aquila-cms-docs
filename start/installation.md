# Installation

Here you install the `aquila` command-line tool, create a site with it and run the site. At the end you see how to add
Aquila CMS to a site you already have.

## Systems {#systems}

| System | Version 0.1.0 |
|---|---|
| Linux | Supported. All tests run there, and so do `install.sh`, `aquila new` and `aquila run` |
| Windows with WSL | Counts as Linux: install and use the tool inside WSL |
| macOS | Not tried as a whole. The unit tests pass, but nobody has run `install.sh`, `aquila new` or `aquila run` there |
| Windows | Not supported. Ten of the unit tests fail and there is no install script |

The zip has a launcher for Windows (`aquila.bat`), and a new site has the Windows script of the Maven Wrapper
(`mvnw.cmd`). Neither has been tried.

## Install the tool

```sh
curl -fsSL https://github.com/Aquila-Dev-HQ/aquila-cli/releases/latest/download/install.sh | sh
```

### What you need

- **Linux.** Version 0.1.0 is tested there. See [Systems](#systems) for macOS and Windows.
- **A JDK, version 25 or newer.** Set `JAVA_HOME` to it, or have its `java` on your `PATH`; `JAVA_HOME` wins.
- **For the install script:** `curl` or `wget`, `sha256sum` or `shasum`, and `unzip`. Without `unzip` it uses the `jar`
  program of the JDK.
- **The network**, to install the tool and the first time a site is built. The packages a new site needs, Aquila's own
  among them, come from [Maven Central](https://central.sonatype.com/namespace/dev.aquila-cms), the public store of Java
  libraries. Maven (the build tool) keeps them in `~/.m2`, so later builds do not download them again.

You need not install Maven or Node.

### What the install script does

It looks for Java 25 or newer, downloads the latest release from GitHub and compares it with its checksum. If something
is wrong, it says so and installs nothing. Otherwise:

- the tool goes into the folder `~/.aquila/cli`;
- the link `~/.local/bin/aquila` is made, which points to it. If something else has that name already, the script leaves
  it alone and tells you how to start the tool without the link.

If `~/.local/bin` is not on your `PATH`, the script prints the line to add to your shell's profile. It does not change
the profile itself. It needs no administrator rights: do not run it as root.

**To upgrade**, run the same command again.

These environment variables change what it does:

| Variable | Meaning | Default |
|---|---|---|
| `AQUILA_VERSION` | The version to install, such as `0.1.0` | the latest |
| `AQUILA_HOME` | The folder of the tool, as a full path. It must be new, empty, or hold the tool already | `~/.aquila/cli` |
| `AQUILA_BIN` | The folder of the link, as a full path | `~/.local/bin` |

Put them before `sh`, not before `curl`:

```sh
curl -fsSL https://github.com/Aquila-Dev-HQ/aquila-cli/releases/latest/download/install.sh | AQUILA_VERSION=0.1.0 sh
```

If you chose other folders, give them again when you upgrade.

### Check it yourself

To read the script before it runs, download it first:

```sh
curl -fsSLO https://github.com/Aquila-Dev-HQ/aquila-cli/releases/latest/download/install.sh
less install.sh
sh install.sh
```

Or do without the script. Download the tool and its checksum, and compare them:

```sh
curl -fsSLO https://github.com/Aquila-Dev-HQ/aquila-cli/releases/latest/download/aquila-cli.zip
curl -fsSLO https://github.com/Aquila-Dev-HQ/aquila-cli/releases/latest/download/aquila-cli.zip.sha256
sha256sum -c aquila-cli.zip.sha256
```

The last command must print `aquila-cli.zip: OK`. (Without `sha256sum`, use `shasum -a 256 -c aquila-cli.zip.sha256`.)
This shows that the download is whole. It does not show who made it, because both files come from the same place. Unpack
the zip into a folder of its own and start the `aquila` in it.

### Remove the tool

```sh
rm ~/.local/bin/aquila
rm -r ~/.aquila/cli
```

Use your own folders if you set `AQUILA_HOME` or `AQUILA_BIN`. The sites you created stay, and they work without the
tool.

## Create a site and run it

`aquila new` creates a site in a new folder of the current folder:

```sh
aquila new my-site
```

It asks for the admin's password, twice, without showing it:

```text
Password for the admin (at least 8 characters):
The same again:
Created my-site (Aquila CMS 0.1.0)

  cd my-site
  aquila run

Log in to the admin as admin.
```

To create the site with the pages module, type this instead:

```sh
aquila new my-site --with page
```

Then run it:

```sh
cd my-site
aquila run
```

When the site answers, the tool says:

```text
my-site is running
  site:   http://localhost:8080/
  admin:  http://localhost:8080/cms/admin/
Press Ctrl-C to stop.
```

The first run takes a few minutes, because it downloads Maven and the libraries of the site. Ctrl-C stops the site and
the tool. The options of both commands are on [The `aquila` command](/reference/cli).

## Another port {#another-port}

A site runs on port 8080 unless you say otherwise. If the port is taken, the tool says so at once and names a free one:

```text
Port 8080 is in use. Try: aquila run --port 8081
```

To run the site on another port:

```sh
aquila run --port 8081
```

**Which port.** The first of these that is there:

1. `--port`;
2. the environment variable `SERVER_PORT`;
3. `server.port` in `src/main/resources/application.yml` (the part of the file that is not for a Spring profile, which
   is a named set of settings that you switch on; see [Spring profile](/reference/spring#spring-profile));
4. 8080.

The tool reads no other file. A port set somewhere else, such as in an `application.properties` or a profile's file,
is not seen by the tool, which then looks for the site on the wrong port and never says that it is running. `--port`
settles it.

## Maven could not get the Aquila packages {#maven-could-not-get-the-aquila-packages}

`aquila run` usually ends with this line when Maven looked for a package of Aquila and did not get it:

```text
Maven could not get the Aquila packages. Check the network and the Aquila versions in pom.xml, then try: ./mvnw -U compile
```

Check these:

1. **The network.** Can this machine open `https://repo.maven.apache.org/maven2/`? If you reach the internet through a
   proxy, or your company has a package server of its own, Maven has to be told so in `~/.m2/settings.xml`.
2. **The versions** in the site's `pom.xml`: the one in `<parent>`, `aquila.version`, and those of the modules, such as
   `aquila-page.version`. Each must be a version that
   [Maven Central has](https://central.sonatype.com/namespace/dev.aquila-cms).

Then run `./mvnw -U compile` in the site's folder. When Maven has not found a package, it remembers that for a day and
does not look again; `-U` makes it look. When that works, `aquila run` does too.

## Adding Aquila to a site you already have

A site made with `aquila new` has all of this already. For a Spring Boot site of your own: Aquila CMS 0.1.0 is built
with Java 25 and Spring Boot 4.2.0. It is on Maven Central. Add it to your site's `pom.xml`:

```xml
<dependency>
  <groupId>dev.aquila-cms</groupId>
  <artifactId>aquila-cms</artifactId>
  <version>0.1.0</version>
</dependency>
```

The site also needs a JDBC driver (H2 or PostgreSQL). Adding the dependency is all the wiring there is: Spring Boot
finds the CMS's auto-configuration by itself. Auto-configuration is setup that a library brings with it and Spring
Boot switches on because the library is there
([Starter + auto-configuration](/reference/spring#starter-auto-configuration)). You write no `@ComponentScan`
and no `@Import`. Both annotations tell Spring which classes to make beans of, objects that it creates and keeps
([Bean, injection](/reference/spring#bean-injection)): `@ComponentScan` names packages to search for them, and `@Import`
lists classes one by one ([`@Import`](/reference/spring#import-list-in-the-auto-configuration)).

The dependency also brings `aquila-core`, the small framework module that holds `Model`, `@Extends` and
`@DefaultEntity`; you never declare it.

For SQL files of your own, the site also needs the Flyway starter: see [Migrations](/basics/migrations#your-migrations).

The site does not start without the hash of the admin's password: see
[Configuration](/start/configuration#the-admin-password).

Adding Aquila also changes your site's security: see [The firewall and security](/further/limits#the-firewall-and-security).

Next: [Your first site](/start/first-site).
