# Errors

After this page you can tell what went wrong when the site does not start or a page can't be drawn, and fix it.

## When a page can't be drawn {#when-a-page-cant-be-drawn}

- **Other pages keep working.** If a [page controller or a block's `prepare`](/pages/loading-data) throws, or a view
  fails while it is drawn, that page answers 500 and the log has an ERROR line with the page's id and slug, and the block
  or the template.
- **Visitors never get half a page.** A page is drawn into memory first and sent when it is finished.
  Spring Boot's default for your other Thymeleaf views (HTML files that the server fills in:
  [Thymeleaf](/reference/spring#thymeleaf)) is to send while drawing; that is left as it is.
- **Your `@ExceptionHandler` methods** (which answer for the exception they name:
  [`@ExceptionHandler`](/reference/spring#exceptionhandler)) **in a `@ControllerAdvice` class** (one that handles errors
  for many controllers: [`@RestControllerAdvice`](/reference/spring#restcontrolleradvice) is its form for JSON) see what
  `prepare` threw, unchanged, unless the class is limited to certain packages or controllers. Methods inside one of your
  own controllers do not.

The messages are below.

## At startup

These are mistakes in code, so the site doesn't start. Some messages are about beans, the objects that Spring creates and
keeps. `@Component` on a class makes Spring create a bean of it, and `@Bean` on a method makes the object that the method
returns a bean ([Bean, injection](/reference/spring#bean-injection)).

| Message (shortened) | Meaning and fix |
|---|---|
| `Page block B has no view file; create L` | Create the file L ([Writing a block](/pages/blocks#writing-a-block)). |
| `Field B.f has @FormTab with no name; give the tab a name or remove the annotation` | Write a name in the [`@FormTab`](/pages/blocks#tabs-in-a-blocks-dialog) of the field `f`, or take the annotation off. |
| `Two record classes have the name 'N': A and B` | Two blocks have one stored name. Rename one of the classes. |
| `B.f: this field of a record class would not be stored` | Add `@CmsField` to the field, or make it `transient` ([Writing a block](/pages/blocks#writing-a-block)). |
| `Two page controllers have the stored name "K": A and B` | Rename one of the classes. If both are a `@Component` with the same class name, Spring stops first, with a `ConflictingBeanDefinitionException`; the fix is the same. |
| `The page controller C is registered as two beans` | For example a `@Component` that a `@Bean` method returns as well. Remove one. |
| `Page controller C is an anonymous class, so it has no name to store` | Make it a named class. |

The CMS's own messages, also about the fields of a block, are on [Startup errors](/further/startup-errors#lists-of-records).

## While running

A template is made in the admin, so a mistake in one can't stop the site from starting:

| Situation | What happens |
|---|---|
| A template's file has gone | Its pages answer 500, with an ERROR in the log: `Page 3 ("about") uses the template "T", whose file "F" does not exist`. The template can't be saved until another file is chosen (`must be one of: ...`). |
| A template's controller has gone | Its pages are drawn without its data, with a WARN each time: `... whose controller "K" does not exist; the page is drawn without its data`. The template can't be saved until another is chosen or the field is cleared. |
| A page controller throws | 500; ERROR: `Page 3 ("about") could not be prepared by the controller "K" of its template "T"`. |
| A block's `prepare` or `viewName()` throws | 500; ERROR: `Page 3 ("about"): the block "hero" (id) could not be prepared`. |
| A block's view fails | 500; ERROR: `Page 3 ("about"): the block "hero" (id) could not be drawn`. |
| The template file fails | 500; ERROR: `Page 3 ("about") could not be drawn by its template "T"`. |
| A block [names a view](/pages/blocks#another-view-for-a-block) that does not exist, or a name that is refused | The block is drawn with the view named after its class, with [a WARN](#named-view-warning). |
| A block's class has gone | The block is skipped on the page and marked in the page form ([Blocks on a page](/pages/blocks#blocks-on-a-page)). |
| A slot is only in the file, or only in the template | Nothing is drawn for it. The template's form has a hint. |
| There is no template yet | The page form has none to pick, so no page can be saved. [Make one](/pages/templates#the-template-in-the-admin). |

## A view name that is not used {#named-view-warning}

When [`viewName()`](/pages/blocks#another-view-for-a-block) gives a name that can't be used, the log has one of these
two warnings. `B` is the block's class with its package, `V` the name, `F` the file to create and `D` the view named
after the class:

```text
Page block B asked for the view "V", which does not exist; create F. It was drawn with D.
Page block B asked for the view "V", which is not a view name: at most 200 of the characters a-z, A-Z, 0-9, - and _, with single slashes between the parts. It was drawn with D.
```

- **For a view that does not exist**, create the file `F`, or correct the name in the code. A file added under `src/`
  while the site runs is used once the build has copied it: `./mvnw -q process-resources`.
- **For a refused name**, give a name of the [right shape](/pages/blocks#another-view-for-a-block): at most 200 of the
  characters `a-z`, `A-Z`, `0-9`, `-` and `_`, with single slashes between the parts. So an accented letter is refused.
  A long name is cut short in the log.
- **Each is written once** for a block class and a name, until the site restarts, however often the page is visited. It
  names the class, not the page.

After 1,000 different warnings the log says so, once:

```text
Page blocks have asked for 1000 views that could not be used. Further such warnings are not logged until the site restarts.
```

If you see it, a block is probably building names from values it has not checked, and a name that fails from then on gets
no warning of its own.

## The components module {#components-module}

These messages come only with [`aquila-components`](/components/overview). The first three are about the
[variants](/components/variants) in the site's `application.yml`. Each stops the start:

```text
aquila.components.variants.B: no such block; the blocks are aq-hero, aq-call-to-action, aq-button, aq-promo-panel, aq-card-grid, aq-feature-list, aq-accordion, aq-image-gallery, aq-statistics, aq-logo-row, aq-image, aq-quote, aq-divider, aq-code-sample, aq-video, aq-table
aquila.components.variants.B.K: a variant's key is lower-case letters, digits and single hyphens, and begins with a letter
The variant "K" of the block "B" has no template; create L
```

`B` is the name of a block, `K` the key of a variant and `L` a file, such as
`classpath:/templates/blocks/aq-hero--sunset.html`: that is `templates/blocks/aq-hero--sunset.html` in
`src/main/resources/`. Spring wraps the first two in messages of its own, so look for the last line that begins with
`Caused by:`.

- **No such block**: write the block's [stored name](/components/overview#names), `aq-hero` and not `hero`.
- **A variant's key**: write another key, such as `dark-blue` for `DarkBlue`.
- **No template**: create the file ([Add a variant](/components/variants#add-a-variant)), or take the line out of the
  configuration.

This one also stops the start, before anything else of the module runs. The site has version 0.1.0 of the pages module:

```text
aquila-components needs version 0.2.0 or later of aquila-page, and this site has an older one; set <aquila-page.version> in the site's pom.xml to 0.2.0
```

Set `<aquila-page.version>` in `pom.xml` to `0.2.0`
([What the components module needs](/components/overview#what-it-needs)). If your `pom.xml` has no such line, change the
`<version>` in the dependency on `aquila-page`.

While the site runs, there is one warning, given once for a block and a variant until the site restarts:

```text
The block "B" has the variant "K", which is not declared; it is drawn as Standard
```

A page still has a variant whose line has gone from the configuration. Put the line back, or choose another variant on
that page ([Take a variant away](/components/variants#take-a-variant-away)).

Next: [Design system: overview and installing](/design/overview).
