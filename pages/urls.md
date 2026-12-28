# URLs and the home page

After this page you know at which address a page answers, what of your own takes its place, and how to make a page the
home page.

## Page URLs, and what wins over a page

A published page that is not in the trash answers `GET` and `HEAD` at `/{slug}`. Everything else about the URL space
stays yours:

- **Your own routes win.** A [controller](/reference/spring#controller-service-repository), a view controller
  (`addViewControllers`, [`WebMvcConfigurer`](/reference/spring#webmvcconfigurer)) or a functional route (a route
  written as a Java function) on the same path is used and the page is never shown, without an error. So does everything
  under `/cms`; a page with the slug `cms` is never served.
- **A page is asked for almost last**, after all your routes and before static files, so it only gets addresses that
  none of your routes took ([`HandlerMapping`](/reference/spring#handlermapping)). It steps aside when there is no such
  page: `/favicon.ico` and `/robots.txt` are still served, and an unknown address, a draft or a trashed page gives the
  site's ordinary 404.
- **One static file can be hidden:** a file *without an extension*, such as `static/about`, if a published page has that
  slug. A name with a dot can't be a slug.
- **The address must be exact**, as with a `@GetMapping`, the annotation that gives a controller's method its address:
  `/About` and `/about/` are not `/about` and give a 404.
- **Your interceptors run for pages too** (the code around a request that you register in a
  [`WebMvcConfigurer`](/reference/spring#webmvcconfigurer)), and so does your `@ControllerAdvice`, a class that adds to
  or handles errors for many controllers at once (see [`@RestControllerAdvice`](/reference/spring#restcontrolleradvice),
  its form for JSON), unless it is limited to certain packages or controllers
  ([Errors](/pages/errors#when-a-page-cant-be-drawn)).
- **Security is yours.** The module adds no rules: page URLs fall under your own `SecurityFilterChain`, the rules that a
  request passes before it reaches your code ([`SecurityFilterChain`](/reference/spring#securityfilterchain-and-order)).
  If your site asks for a login everywhere, visitors get a 401 or your login page until you open the page URLs. In your
  chain, where `http` is Spring Security's `HttpSecurity`:

```java
import org.springframework.http.HttpMethod;

http.authorizeHttpRequests(auth -> auth
        .requestMatchers("/account", "/orders").authenticated()    // your own one-segment routes, first
        .requestMatchers(HttpMethod.GET, "/*").permitAll()         // "/" and every /{slug}
        .requestMatchers(HttpMethod.HEAD, "/*").permitAll()        // the same without a body, as link checkers ask
        .anyRequest().authenticated());
```

  `"/*"` matches one path segment, so it also opens **every one-segment GET and HEAD route of your own**. Name the
  private ones before it: the first rule that matches decides. The demo site needs nothing, since it allows everything
  except posting a note.
- **The JSON API has pages too.** A page is a `Publishable` type, so published pages are public at
  `/cms/api/content/page`, with their [blocks](/pages/blocks#blocks-on-a-page) and "Home page?" value.

## The home page

A page with **"Home page?"** ticked (a switch in the page form) answers at `/`, whatever its slug is, once it is
published. Its own `/{slug}` then redirects to `/` (302, so browsers don't remember it).

**The tick moves when a ticked page goes live**, and only then: when you publish a draft that has it, or publish an edit
that adds it.

- **Every other published page loses it** at that moment, in the same transaction (the changes are saved together or not
  at all: [`@Transactional`](/reference/spring#transactional)), in the trash or not. It is also taken out of that page's
  unpublished edit, so publishing that edit later doesn't take the home page back.
- **A tick on a draft, or in an unpublished edit of another page, does nothing yet** and is left alone. When that page
  is published, it wins. The page published last is the home page.
- **Unpublishing or trashing the home page leaves none.** Nothing is chosen for you; `/` is your site's again. Restoring
  it from the trash makes it the home page again, unless another ticked page was published meanwhile.
- **Publishing a page that is in the trash moves nothing**, since nobody can visit it.
- **Known limit:** if a ticked page is published *while it is in the trash* and restored later, two pages are ticked.
  `/` then shows the one whose first publish date is latest, until a ticked page is published again.

## What wins at `/` {#what-wins-at}

| Your site has | With a ticked, published page | Without |
|---|---|---|
| a controller or view controller on `/` | your route; **the page can't be seen at all**, because its slug redirects to `/` | your route |
| a welcome page (`static/index.html`) | the page | the welcome page |
| nothing on `/` | the page | 404 |

So on a site whose Vue app is `static/index.html`, like the demo site, **ticking a page replaces the Vue app at `/`**.

Next: [Errors](/pages/errors).
