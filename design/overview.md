# Overview and installing

After this page you know what the design system module gives you, and you can add it to a site made with `aquila new`,
link its stylesheet from a page and switch on the Design screen.

`aquila-design` is the design system module of Aquila CMS: your site's design values are written in Sass (a language
that compiles to CSS), and your site's own build compiles them into one stylesheet. Version 0.1.0 is built for the
platform's release 0.1.0.

## What you get

- **[29 values](/design/values)** for colours, spacing, corner radius, typography, layout and a shadow, each with a
  default, and colours and fonts of your own.
- **A stylesheet**, `/css/site.css`, with the values as CSS custom properties, the `@font-face` rules of your fonts, and
  a small set of base styles for text, headings, links, code and focus. The base styles also reset a few things: `body`
  gets no margin, widths include padding and border (`box-sizing: border-box`), and no image is wider than what holds it.
  They use no class names.
- **[Functions and a mixin](/design/sass)** for stylesheets of your own.
- **[The Design screen](/design/screen)** in the admin, which edits the values, shows a preview, writes them into your
  site's code and compiles it. It runs only on a developer's machine, and only when you switch it on.

The module does not need the [pages module](/pages/overview), and adds no tables to your database.

## Install it

The steps below are for a site made with `aquila new` (see
[Create a site and run it](/start/installation#create-a-site-and-run-it)). The tool has no option that adds this
module, so you add it by hand: some lines in `pom.xml` and two Sass files.

### The dependency

In `pom.xml`, add a line to `<properties>`:

```xml
<aquila-design.version>0.1.0</aquila-design.version>
```

and the module to `<dependencies>`, after `aquila-cms`:

```xml
<!-- The design system: design values in Sass, and the Design screen of the admin. -->
<dependency>
  <groupId>dev.aquila-cms</groupId>
  <artifactId>aquila-design</artifactId>
  <version>${aquila-design.version}</version>
</dependency>
```

### The two build steps

The module's Sass travels inside its jar, and your build compiles it together with your values. Add both plugins to
`<build><plugins>`, after `spring-boot-maven-plugin`:

```xml
<!-- Unpacks the Sass that the modules carry in their jars, for the compiler to find. -->
<plugin>
  <groupId>org.apache.maven.plugins</groupId>
  <artifactId>maven-dependency-plugin</artifactId>
  <version>3.11.0</version>
  <executions>
    <execution>
      <id>unpack-sass</id>
      <phase>generate-resources</phase>
      <goals>
        <goal>unpack-dependencies</goal>
      </goals>
      <configuration>
        <includes>META-INF/aquila-sass/**</includes>
        <outputDirectory>${project.build.directory}/sass-lib</outputDirectory>
      </configuration>
    </execution>
  </executions>
</plugin>
<!-- Compiles src/main/sass into the site's static files: site.scss becomes /css/site.css. -->
<plugin>
  <groupId>io.github.cleydyr</groupId>
  <artifactId>dart-sass-maven-plugin</artifactId>
  <version>1.5.0</version>
  <configuration>
    <!-- The version of the Sass compiler itself, downloaded on the first build. -->
    <version>2.3.0</version>
    <!-- No source maps: the site would serve them along with the stylesheet. -->
    <noSourceMap>true</noSourceMap>
  </configuration>
  <executions>
    <execution>
      <id>compile-sass</id>
      <phase>process-resources</phase>
      <goals>
        <goal>compile-sass</goal>
      </goals>
      <configuration>
        <inputFolder>${project.basedir}/src/main/sass</inputFolder>
        <outputFolder>${project.build.outputDirectory}/static/css</outputFolder>
        <loadPaths>
          <loadPath>${project.build.directory}/sass-lib/META-INF/aquila-sass</loadPath>
        </loadPaths>
      </configuration>
    </execution>
  </executions>
</plugin>
```

### The two Sass files

Make the folder `src/main/sass` with these two files. `site.scss` is what gets compiled into the stylesheet:

```scss
// src/main/sass/site.scss
@use 'values';
@use 'aquila/design';
```

`_values.scss` holds your values. It starts out with none, so every value has its default:

```scss
// src/main/sass/_values.scss
@forward 'aquila/design/tokens';
```

The Design screen rewrites `_values.scss`; you can also [write values into it by hand](/design/values).

### Link the stylesheet

Your pages do not get the stylesheet by themselves. Put this line in the `<head>` of each page that should use it, such
as `src/main/resources/static/index.html` or a template of yours:

```html
<link rel="stylesheet" href="/css/site.css">
```

The `index.html` that `aquila new` writes styles itself in a `<style>` block, and so does the page template that
`--with page` adds, `src/main/resources/templates/pages/content.html`:

```css
body { max-width: 40rem; margin: 0 auto; padding: 4rem 1rem; font: 1rem/1.6 system-ui, sans-serif; }
```

(The template has other numbers, and a rule for images.) Where the block and the stylesheet set the same thing, the one
that comes later in the `<head>` wins. So put the `<link>` **before** `<style>`, and delete the `font: ...;` part from
the block: the page stays centred, and its text follows your design values. With the link after the block, the page
moves to the left, because the base styles give `body` no margin. You can also delete the whole block, and then the page
has the full width.

A file of your own at `src/main/resources/static/css/site.css` would be overwritten in `target/classes` by the compiled
one, so give it another name.

### Run the site

```sh
aquila run
```

The build compiles the Sass before the site starts, and `http://localhost:8080/css/site.css` answers with your
stylesheet (for a site on another port, see [Another port](/start/installation#another-port)). `./mvnw package` compiles
it too and puts it in the jar, so a running jar needs no Sass compiler.

**The first build downloads the Sass compiler**, Dart Sass 2.3.0, so it needs the network. Maven's offline option (`-o`)
does not stop this download. The compiler is kept outside your site and outside `~/.m2`: the downloaded archive (about
4 MB) under `~/.dart-sass-maven-plugin/`, and the unpacked program (about 11 MB) under `dart-sass-maven-plugin/` in
Java's temporary folder, which is `/tmp` unless you changed it. If the temporary folder is cleared, the next build
unpacks the archive again.

After you change a Sass file by hand, compile it with `./mvnw -q process-resources`. A running site serves the new
stylesheet when you reload the page.

Commit `_values.scss` and your [font files](/design/screen#fonts) with the rest of your code. The compiled stylesheet is
in `target/`, which the site's `.gitignore` already leaves out.

## Switch on the Design screen

The screen writes into your site's code, so it is off unless you switch it on. Switch it on for one run, on your own
machine:

```sh
AQUILA_DESIGN_EDITOR_ENABLED=true aquila run
```

Log in to the admin at `http://localhost:8080/cms/admin/`: the sidebar has "Design". Start the site without the variable
and the screen is gone. If your site runs on [another port](/start/installation#another-port), use that one in the
address.

**Never set it where the built jar runs.** Do not put the property in `application.yml`, which goes into the jar. A site
that has it and is started in a folder that is not a site's source folder does not start, and says:

```text
aquila.design.editor.enabled is set, but <folder> is not a site's source folder (it needs pom.xml, mvnw and a writable src/main/sass). The Design screen writes into the site's code, so it runs only on a developer's machine: remove the property here.
```

`<folder>` is the folder the site looked in. Remove the variable or the property there. The check looks only at the
folder: a jar started inside your source folder with the property set does get the screen.

The two properties are listed on [Properties](/reference/properties).

## Limits

- **Linux**, like the platform (see [Systems](/start/installation#systems)). The module was not tried on macOS or
  Windows.
- **One theme.** There is no dark mode, and no values for a single component.
- **WOFF2 fonts only.**
- **Saving compiles without the network**, so it works once the site has been built on the machine.
- **Not tried:** the two build steps in an IDE's own build, and the Design screen in a site started from an IDE.

Next: [Values](/design/values).
