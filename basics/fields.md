# Fields

After this page you can choose what a field of a content type holds, say which values it accepts, and tell which columns
its table needs.

## `@CmsField` (on a field) {#cmsfield-on-a-field}

| Attribute | Default | Meaning |
|---|---|---|
| `label` | none | Form label, used only when the messages file has none ([Labels](/basics/content-types#labels-the-messages-file)). |
| `help` | none | Help text, same fallback rule. |
| `title` | `false` | Marks the title field. Exactly one per type; it must be a `String` and be on the entity itself, not on an extension. |
| `listed` | `false` | Show as a column in the admin list. (The title, the status and the updated date are always shown.) |
| `searchable` | `false` | Include in the admin list's search box. Only for `String` fields. The title is always searched. |
| `filterable` | `false` | Add a dropdown for it to the admin list (enum, `options`, boolean and link fields only). **It only adds that dropdown**: the API can already filter on any [simple, tags or link field](/basics/reading-content#filter). |
| `order` | declaration order | Position in the form and list; lower first. Fields of a [`@MappedSuperclass`](/reference/spring#mappedsuperclass-embeddable-embedded), a class that shares its fields with the entities that extend it, come before the subclass's. |
| `type` | inferred | Chooses the flavour of a `String`: `TEXT`, `LONG_TEXT` or `RICH_TEXT`. Valid on `String` fields only. |
| `options` | none | Makes a `String` field a dropdown whose choices come from a bean of yours ([how](/modules/admin-plugins#a-select-whose-choices-come-from-code-cmsfield-options)). Not together with `type`. |

A bean is an object that Spring creates and keeps ([Bean, injection](/reference/spring#bean-injection)).

**Reserved names.** A `@CmsField`, on the entity or on an extension, must not be called `q`, `status`, `sort`, `offset`
or `limit`. Its Java name is its key in `data` and in list queries, and those five are the list queries' own parameters
([Reading content](/basics/reading-content#filter)), so such a field could never be filtered on. It fails startup;
rename the Java field (a `status` field could be `state` or `stage`, say). Inside a record these names are free, and
names starting with `_` are reserved instead ([Lists of records](/basics/records#what-a-record-may-hold)).

## Field types, validation and the capability columns

The field type comes from the Java type and its JPA mapping, which is what annotations such as `@ManyToOne` say about
how a field is stored ([JPA entity](/reference/spring#jpa-entity-entity)). Only a `String` needs `type`.

| Java / JPA | CMS type | Admin editor | `data` value in the API |
|---|---|---|---|
| `String` | `text` (default), `longText`, `richText` | input, textarea, rich text editor | string |
| `Integer`, `Long`, `int`, `long` | `number` (whole) | number input | number |
| `BigDecimal`, `Double`, `double` | `number` (decimal) | number input | number |
| `Boolean`, `boolean` | `boolean` | checkbox | boolean |
| `LocalDate` | `date` | date picker | `"2026-12-23"` |
| `Instant` | `dateTime` | date and time picker | ISO-8601 UTC string |
| any `enum` | `select` | dropdown of the constants | the constant's name, `"NEWS"` |
| `String` with `@CmsField(options = X.class)` | `select` | dropdown of the choices that the bean X [lists](/modules/admin-plugins#a-select-whose-choices-come-from-code-cmsfield-options) | the chosen value, `"content-page"` |
| `List<String>` with `@ElementCollection` | `tags` | tags input | array of strings |
| `MediaAsset` with `@ManyToOne` | `media` | image picker | `{id, url, altText, width, height, mimeType}` |
| `List<MediaAsset>` with `@ManyToMany` and `@OrderColumn` | `mediaList` | ordered gallery picker | array of the above |
| another `@CmsType` entity with `@ManyToOne` | `link` | searchable dropdown | `{id, title, slug}` or `null` |
| `List<` another `@CmsType` entity `>` with `@ManyToMany` | `links` | searchable multi-select | array of the above |
| `List<X>` with `@CmsRecords`, X a record class or a `@CmsRecordBase` | `repeater` ([Lists of records](/basics/records)) | a card with a form per record | array of `{_type, _id, ...the record's fields}` |

Details that matter:

- **Associations must be the owning side.** A `@CmsField` association is `@ManyToOne` or `@ManyToMany`. `@OneToOne` and
  `@OneToMany` are refused at startup, because they can be the inverse side, where setting the field writes nothing and
  the edit would be lost silently.
- **A `List<MediaAsset>` needs `@OrderColumn`**, otherwise Hibernate maps an unordered "bag" and the gallery order is
  lost on reload. Do the same for `links` if the order matters.
- **`link` / `links`** target any other `@CmsType`. The field may also be typed with a replaceable base (in a type
  of your own, say, `AbstractPage landingPage` or `List<AbstractPage> items`): at startup Aquila points it at whichever
  class is live, the module's default or the site's [replacement](/further/replacing-an-entity). `slug` in the value is
  set only when the target is `Publishable`. In the **public** API a link to an item that is not published or is in the
  trash comes out as `null`, and a `links` list drops it, so nothing hidden leaks. A `link` or `links` field whose
  target type the public API does not serve (neither `Publishable` nor [`publicApi =
  true`](/basics/content-types#cmstype-on-the-class)) is **left out of the public API altogether**: it is not in an
  item's `data`, not in the type's schema (`/cms/api/types/{apiId}`), and filtering or sorting on it is a 400 exactly as
  for a field that does not exist. The admin sees all of them.
- **Enums: use `@Enumerated(EnumType.STRING)`.** JPA's default is `ORDINAL`, which stores the constant's position, so
  reordering or inserting a constant silently re-labels every stored row. `STRING` stores `NEWS`. Option labels come
  from the messages file (`Category.NEWS=News`), else the readable constant name.
- **Rich text** is cleaned by the server on every save ([allowed tags and
  rules](/reference/api#behaviours-worth-knowing)).
- **Validation is [Bean Validation](/reference/spring#bean-validation-notblank-size-validator), read from the field.**
  `@NotNull`, `@NotBlank` and `@NotEmpty` mark the field required in the form. `@Size(max)` sets the input's maximum
  length. `@Min`, `@Max`, `@DecimalMin` and `@DecimalMax` bound numbers. Every other constraint (`@Pattern`, `@Email`,
  your own) is not shown in the form but is enforced. The CMS runs the Jakarta `Validator` on each save and on publish,
  and returns the violations as the `errors` map keyed by field name. Required is checked on every save; validation
  groups are not used.
- **Text length limits.** A string's maximum length is `@Size(max)` if there is one, else `@Column(length)`, else 255
  (the JPA default for a `varchar` column). A field whose column type you spell out yourself has **no limit unless it
  has `@Size`**: `@Lob`, `@Column(columnDefinition = "text")`, or Hibernate's `@JdbcTypeCode(...)` (for example
  `@JdbcTypeCode(SqlTypes.LONG32VARCHAR)`), because `length` says nothing about such a column. A longer value is a field
  error, "must be at most N characters", instead of a failed `INSERT`. So **a `LONG_TEXT` or `RICH_TEXT` field on a
  plain `String` with no `@Column(length)` is capped at 255 characters**: give it a bigger column (`@Column(length =
  20000)` and a matching `varchar(20000)`) or use `@Lob`.
- **`@Lob String` and portability.** `@Lob` is the easy way to say "big text", but the column type it needs differs per
  database: H2 uses `clob`, while Hibernate expects `oid` for a `@Lob String` on PostgreSQL, so **one migration cannot
  serve both**. If the site must run on both, take the portable choice: a large `varchar` with a matching
  `@Column(length = ...)` (as the CMS's own test entities do), or keep `@Lob` and write one migration per vendor. The
  `example-site` runs on H2 only, so its `body` keeps `@Lob` and `clob`.
- **Numbers.** A whole-number field (`Integer`, `Long`) rejects a decimal value ("must be a whole number"); the bounds
  come from `@Min` / `@Max` or `@DecimalMin` / `@DecimalMax`.
- **Unsupported types fail startup** (a `Map`, a `LocalDateTime`, a custom class...). Wrap or convert them in your own
  code. A `List` of a small class of your own can be a [list of records](/basics/records).
- **Your own converter.** A bean of yours that implements `FieldConverter` replaces the CMS's converter for the field
  types it names; two such beans for one type stop startup. Two of its methods have a default that is usually right:
  `check` tests a value the item already holds before a publish or unpublish (by default only before a
  publish, that it is still one of the field's `options`), and `toDraft` gives the shape that a pending edit stores (by
  default that of `toRequest`).

### What each building block adds to the table

The columns come from the class you extend and the capabilities you
implement. Column names are fixed by the framework classes, so you cannot rename them:

| You write | Columns your table needs | Behaviour it switches on |
|---|---|---|
| `extends Model` (always) | `id bigint` primary key, auto-generated; `created_at` and `updated_at`, both `not null` | `created_at` and `updated_at` are filled by Hibernate before insert and update. |
| `implements Publishable` plus `@Embedded private Publication publication = new Publication();` | `slug varchar(100)` (nullable), `status varchar(16) not null` (`DRAFT` or `PUBLISHED`), `published_at` | Draft and published states, a slug, publish / unpublish, pending edits of published items, the public API shows published items only. |
| `implements SoftDeletable` plus `@Embedded private SoftDeletion softDeletion = new SoftDeletion();` | `deleted_at` (nullable) | Delete moves the item to the trash; restore; a Trashed filter. |

The embedded fields **must be named exactly `publication` and `softDeletion`** (checked at startup): the CMS's queries
and `notTrashed()` use those attribute names. Use the `@Embedded` object with the getter the interface asks for
(`getPublication()`, `getSoftDeletion()`).

`Model` and the two capabilities are the pattern for anything a future module wants to add: an interface the CMS tests
with `instanceof`, plus an `@Embeddable` that adds columns (Java has one superclass, and an interface cannot hold
fields). An `@Embeddable` is a value object: no table of its own, its fields become columns of the owning entity's table
([`@Embeddable` and `@Embedded`](/reference/spring#mappedsuperclass-embeddable-embedded)).

**A `@CmsField` can also be on a `@MappedSuperclass`** between `Model` and your entity, so several types can share a
group of fields.

Next: [Migrations](/basics/migrations).
