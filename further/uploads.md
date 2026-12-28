# Uploads

After this page you can set how large an uploaded file may be, and you know how media addresses are formed.

## Upload limits of Spring Boot

Spring Boot limits uploads by itself: `spring.servlet.multipart.max-file-size` (default **1MB**) and
`spring.servlet.multipart.max-request-size` (default 10MB). These apply before the CMS sees the file, so a host (your
site) that leaves them low rejects uploads the CMS would have accepted.

- At startup the CMS logs a **WARN** when `max-file-size` is below `aquila.cms.media.max-upload-size`, or
  `max-request-size` is below or equal to it. The message names the property to raise. A multipart request carries a
  little framing around the file, so `max-request-size` needs headroom above `max-upload-size`. Keep both host limits
  strictly above the CMS's limit (the `example-site` uses 11MB and 12MB against the CMS's 10MB, so it starts without
  the WARN).
- Over the CMS's own limit: **413** with a `application/problem+json` body, Spring's
  [`ProblemDetail`](/reference/spring#problemdetail) form of error.
- Over a lower host limit, for `/cms/` paths: also turned into a 413 problem+json (by
  `CmsUploadLimitExceptionResolver`).
- Not covered: hosts that move the [`DispatcherServlet`](/reference/spring#dispatcherservlet), the part of Spring MVC
  that receives the requests, with `spring.mvc.servlet.path`; they get a bare 413.

The three settings go in the site's `application.yml`. A site made with `aquila new` has the two of Spring Boot with
these values; `aquila.cms.media.max-upload-size`, the CMS's own limit ([Properties](/reference/properties)), is written
here at its default. Merge these lines into the `spring:` and `aquila:` that the file
[already has](/start/configuration#where-a-setting-goes-in-the-file):

```yaml
spring:
  servlet:
    multipart:
      max-file-size: 11MB
      max-request-size: 12MB

aquila:
  cms:
    media:
      max-upload-size: 10MB
```

When a lower host limit stops an upload, the message of the 413 may still name the CMS's limit: in a trial with a host
limit of 1MB it said `File exceeds the upload limit of 10MB`. The WARN at startup names the right property.

## Media URLs

The filename segment of `/cms/media/{id}/{name}` is cosmetic (the file is found by id). It is
sanitised to `[A-Za-z0-9._-]` (anything else becomes `-`, empty becomes `file`), so `100%.png` is served as
`/cms/media/7/100.png`. Always use the `url` the API returns.

Next: [Limits](/further/limits).
