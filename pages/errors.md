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
| A block's `prepare` throws | 500; ERROR: `Page 3 ("about"): the block "hero" (id) could not be prepared`. |
| A block's view fails | 500; ERROR: `Page 3 ("about"): the block "hero" (id) could not be drawn`. |
| The template file fails | 500; ERROR: `Page 3 ("about") could not be drawn by its template "T"`. |
| A block's class has gone | The block is skipped on the page and marked in the page form ([Blocks on a page](/pages/blocks#blocks-on-a-page)). |
| A slot is only in the file, or only in the template | Nothing is drawn for it. The template's form has a hint. |
| There is no template yet | The page form has none to pick, so no page can be saved. [Make one](/pages/templates#the-template-in-the-admin). |

Next: [Design system: overview and installing](/design/overview).
