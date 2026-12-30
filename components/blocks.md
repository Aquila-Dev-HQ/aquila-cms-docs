# The blocks

Here you find each of the sixteen blocks: its fields, its variants, its template files, its CSS classes and the custom
properties that recolour it.

## What the tables say

**Label** is what an editor sees, and **Key** the field's name: a template reads it as `block.heading`, and the public
API gives it under the same name. A field is optional unless it says **required**. A text that is too long is refused on
save, with a message on the field.

Custom properties are values that a stylesheet of yours can set. "Default" is what applies when you have set none:
[Colours of a block](/components/styles#custom-properties) says how to set them, and
[the design values](/design/values#custom-properties) lists the names beginning with `--aq-color-` and `--aq-on-`.

The template files are in `templates/blocks/`. To replace one, see
[Replace a shipped template](/components/variants#replace-a-template).

### Fields that many blocks have {#shared-fields}

These are on the tab "Style" of the dialog:

| Label | Key | What it takes |
|---|---|---|
| Variant | `variant` | On every block: one of its [variants](/components/variants). Empty means Standard |
| Heading level | `headingLevel` | On every block with a heading: `h1` to `h6`. Empty means `h1` for the hero and `h2` for the others |
| Title level | `titleLevel` | On the card grid and the feature list, for the titles of all their items: `h1` to `h6`. Empty means `h3` |

The divider has only "Variant", so its dialog has no tabs.

**A button** is three fields:

| Label | Key | What it takes |
|---|---|---|
| Button label | `buttonLabel` | At most 80 characters |
| Button page | `buttonPage` | A page of the site. It wins over the address if both are set |
| Button address | `buttonAddress` | [An address](#addresses), at most 2000 characters |

A button without a label, or with neither a page nor an address, is not drawn. A chosen page that is not published
counts as not chosen: the button then leads to the address, if there is one.

### Addresses {#addresses}

An address that an editor types must begin with `https://`, `http://`, `mailto:`, `tel:`, `/` or `#`, in small or
capital letters. Anything else is refused on save and on publish, with this message on the field:

```text
An address begins with https://, http://, mailto:, tel:, / or #
```

The rule is there because a browser runs an address such as `javascript:...` when it is clicked. So `example.com` alone
is refused too: write `https://example.com`. An address with a tab or a line break in it is refused with the same
message.

### Texts, pictures and lists

- **"Text" is plain text.** HTML in it is shown as typed. The module's styles keep the line breaks, also in your copy of
  a module's template, as long as the text has the module's class, such as `aq-hero__text`. A text without that class,
  as in a variant of your own, [needs a rule for that](/components/variants#styles-of-your-own). The accordion's text is
  the one exception: it is formatted.
- **A picture** is chosen from the media library, which also holds PDFs. Where such a file is chosen as a picture,
  nothing is drawn. The picture's alternative text is the one it has in the library. A required picture that is missing
  is refused with `must not be null`.
- **The cards, features, items, statistics and logos** are lists in the block's dialog. An empty list draws
  nothing; a heading above it is still drawn. An item without its required fields is not drawn either. The CMS
  refuses to save one, but an import or an SQL script can leave one in the database.

## Hero {#hero}

The opening of a page. The picture is beside the words on a wide screen, and below them on a narrow one.

| Label | Key | What it takes |
|---|---|---|
| Heading | `heading` | **required**, at most 200 characters |
| Text | `text` | At most 5000 characters |
| Picture | `picture` | |
| Button label, page, address | `buttonLabel`, `buttonPage`, `buttonAddress` | [A button](#shared-fields) |
| Variant, Heading level | `variant`, `headingLevel` | Without a level, `h1` |

| Variant | Key | Template file | What it looks like |
|---|---|---|---|
| Standard | `standard` | `aq-hero.html` | As above |
| Centered | `centered` | `aq-hero--centered.html` | Everything in the middle, the picture below the words |
| Dark | `dark` | `aq-hero--dark.html` | The site's text and background colours changed about |

| Custom property | Default | Default in Dark |
|---|---|---|
| `--aq-hero-background` | `--aq-color-background` | `--aq-color-text` |
| `--aq-hero-color` | `--aq-color-text` | `--aq-color-background` |
| `--aq-hero-button-background` | `--aq-color-primary` | `--aq-color-background` |
| `--aq-hero-button-color` | `--aq-on-primary` | `--aq-color-text` |

Classes: `aq-hero`, `aq-hero--centered`, `aq-hero--dark`, `aq-hero__content`, `aq-hero__words`, `aq-hero__heading`,
`aq-hero__text`, `aq-hero__button`, `aq-hero__picture`.

## Call to action {#call-to-action}

A banner in the site's primary colour, with everything in the middle.

| Label | Key | What it takes |
|---|---|---|
| Heading | `heading` | **required**, at most 200 characters |
| Text | `text` | At most 5000 characters |
| Button label, page, address | `buttonLabel`, `buttonPage`, `buttonAddress` | [A button](#shared-fields) |
| Variant, Heading level | `variant`, `headingLevel` | Without a level, `h2` |

| Variant | Key | Template file | What it looks like |
|---|---|---|---|
| Standard | `standard` | `aq-call-to-action.html` | As above |
| Dark | `dark` | `aq-call-to-action--dark.html` | The site's text and background colours changed about |

| Custom property | Default | Default in Dark |
|---|---|---|
| `--aq-call-to-action-background` | `--aq-color-primary` | `--aq-color-text` |
| `--aq-call-to-action-color` | `--aq-on-primary` | `--aq-color-background` |
| `--aq-call-to-action-button-background` | `--aq-on-primary` | `--aq-color-background` |
| `--aq-call-to-action-button-color` | `--aq-color-primary` | `--aq-color-text` |

Classes: `aq-call-to-action`, `aq-call-to-action--dark`, `aq-call-to-action__content`, `aq-call-to-action__heading`,
`aq-call-to-action__text`, `aq-call-to-action__button`.

## Card grid {#card-grid}

Bordered cards beside each other: one on a narrow screen, two from the medium breakpoint and three from the large one.

| Label | Key | What it takes |
|---|---|---|
| Heading | `heading` | At most 200 characters |
| Cards | `cards` | A list of cards, below |
| Variant, Heading level, Title level | `variant`, `headingLevel`, `titleLevel` | Without levels, `h2` and `h3` |

Each card (`AqCard`):

| Label | Key | What it takes |
|---|---|---|
| Picture | `picture` | |
| Title | `title` | **required**, at most 200 characters |
| Text | `text` | At most 5000 characters |
| Button label, page, address | `buttonLabel`, `buttonPage`, `buttonAddress` | [A button](#shared-fields) |

| Variant | Key | Template file | What it looks like |
|---|---|---|---|
| Standard | `standard` | `aq-card-grid.html` | Three across on a large screen |
| Two across | `two-across` | `aq-card-grid--two-across.html` | Two across on a large screen |
| Four across | `four-across` | `aq-card-grid--four-across.html` | Four across on a large screen |

| Custom property | Default |
|---|---|
| `--aq-card-grid-background` | `--aq-color-background` |
| `--aq-card-grid-color` | `--aq-color-text` |
| `--aq-card-grid-card-background` | `--aq-color-background` |
| `--aq-card-grid-card-color` | `--aq-color-text` |
| `--aq-card-grid-card-border` | `--aq-color-border` |
| `--aq-card-grid-button-background` | `--aq-color-primary` |
| `--aq-card-grid-button-color` | `--aq-on-primary` |

The cards have colours of their own, so `--aq-card-grid-color` colours the heading only.

Classes: `aq-card-grid`, `aq-card-grid--two-across`, `aq-card-grid--four-across`, `aq-card-grid__content`,
`aq-card-grid__heading`, `aq-card-grid__cards`, `aq-card-grid__card`, `aq-card-grid__picture`, `aq-card-grid__words`,
`aq-card-grid__title`, `aq-card-grid__text`, `aq-card-grid__button`.

## Feature list {#feature-list}

Titles with a text, each with a small picture beside it. A screen from the medium breakpoint has two across.

| Label | Key | What it takes |
|---|---|---|
| Heading | `heading` | At most 200 characters |
| Features | `features` | A list of features, below |
| Variant, Heading level, Title level | `variant`, `headingLevel`, `titleLevel` | Without levels, `h2` and `h3` |

Each feature (`AqFeature`):

| Label | Key | What it takes |
|---|---|---|
| Picture | `picture` | |
| Title | `title` | **required**, at most 200 characters |
| Text | `text` | At most 5000 characters |

The one variant is Standard (`standard`), drawn by `aq-feature-list.html`.

| Custom property | Default |
|---|---|
| `--aq-feature-list-background` | `--aq-color-background` |
| `--aq-feature-list-color` | `--aq-color-text` |

Classes: `aq-feature-list`, `aq-feature-list__content`, `aq-feature-list__heading`, `aq-feature-list__features`,
`aq-feature-list__feature`, `aq-feature-list__picture`, `aq-feature-list__words`, `aq-feature-list__title`,
`aq-feature-list__text`.

## Code sample {#code-sample}

Code in a box, in the site's code font, as it was typed. Nothing colours the code. A long line scrolls inside the box.

| Label | Key | What it takes |
|---|---|---|
| Language | `language` | 1 to 30 letters, digits, `+`, `#` and `-`, such as `java` or `c++`. It is shown above the code |
| Code | `code` | **required**, at most 20,000 characters |
| Caption | `caption` | At most 200 characters |
| Variant | `variant` | |

Anything else is refused with `A language is at most 30 letters, digits, +, # and -`. The language is written as a class
on the `<code>` element too, such as `language-java`, which scripts that colour code look for. The module has no such
script.

The one variant is Standard (`standard`), drawn by `aq-code-sample.html`.

| Custom property | Default |
|---|---|
| `--aq-code-sample-background` | `--aq-color-background` |
| `--aq-code-sample-color` | `--aq-color-text` |
| `--aq-code-sample-border` | `--aq-color-border` |

Classes: `aq-code-sample`, `aq-code-sample__content`, `aq-code-sample__language`, `aq-code-sample__code`,
`aq-code-sample__caption`.

## Image {#image}

One picture, at its own size but never wider than the site's content.

| Label | Key | What it takes |
|---|---|---|
| Picture | `picture` | **required** |
| Caption | `caption` | At most 200 characters |
| Address | `address` | [An address](#addresses), at most 2000 characters. With it, the picture is a link |
| Variant | `variant` | |

A picture that is a link needs alternative text in the media library, or the link has no name for a screen reader.

| Variant | Key | Template file | What it looks like |
|---|---|---|---|
| Standard | `standard` | `aq-image.html` | As above |
| Full width | `full-width` | `aq-image--full-width.html` | From one edge of the slot to the other |

| Custom property | Default |
|---|---|
| `--aq-image-background` | `--aq-color-background` |
| `--aq-image-color` | `--aq-color-text` |

Classes: `aq-image`, `aq-image--full-width`, `aq-image__content`, `aq-image__link`, `aq-image__picture`,
`aq-image__caption`.

## Button {#button}

A button alone, in line with the content of the other blocks.

| Label | Key | What it takes |
|---|---|---|
| Button label, page, address | `buttonLabel`, `buttonPage`, `buttonAddress` | [A button](#shared-fields) |
| Variant | `variant` | |

None of the fields is required, so a button block can be saved without a label or a target. Nothing is drawn then.

| Variant | Key | Template file | What it looks like |
|---|---|---|---|
| Standard | `standard` | `aq-button.html` | Filled |
| Outline | `outline` | `aq-button--outline.html` | A border in the colour of the label |

| Custom property | Default | Default in Outline |
|---|---|---|
| `--aq-button-background` | `--aq-color-primary` | `transparent` |
| `--aq-button-color` | `--aq-on-primary` | `--aq-color-primary` |

If you recolour the buttons, [Outline needs values of its own](/components/styles#outline).

Classes: `aq-button`, `aq-button--outline`.

## Promo panel {#promo-panel}

A bordered panel that points to something: a picture beside the words on a wide screen, and above them on a narrow one.

| Label | Key | What it takes |
|---|---|---|
| Picture | `picture` | |
| Heading | `heading` | **required**, at most 200 characters |
| Text | `text` | At most 5000 characters |
| Button label, page, address | `buttonLabel`, `buttonPage`, `buttonAddress` | [A button](#shared-fields) |
| Variant, Heading level | `variant`, `headingLevel` | Without a level, `h2` |

| Variant | Key | Template file | What it looks like |
|---|---|---|---|
| Standard | `standard` | `aq-promo-panel.html` | The picture on the left |
| Picture right | `picture-right` | `aq-promo-panel--picture-right.html` | The picture on the right |

| Custom property | Default |
|---|---|
| `--aq-promo-panel-background` | `--aq-color-background` |
| `--aq-promo-panel-color` | `--aq-color-text` |
| `--aq-promo-panel-border` | `--aq-color-border` |
| `--aq-promo-panel-button-background` | `--aq-color-primary` |
| `--aq-promo-panel-button-color` | `--aq-on-primary` |

The background is that of the panel, not of the whole width of the slot.

Classes: `aq-promo-panel`, `aq-promo-panel--picture-right`, `aq-promo-panel__content`, `aq-promo-panel__picture`,
`aq-promo-panel__words`, `aq-promo-panel__heading`, `aq-promo-panel__text`, `aq-promo-panel__button`.

## Accordion {#accordion}

Titles that each open a text, such as questions and their answers. Several can be open at the same time. The titles are
not headings, so they have no level.

| Label | Key | What it takes |
|---|---|---|
| Heading | `heading` | At most 200 characters |
| Items | `items` | A list of items, below |
| Variant, Heading level | `variant`, `headingLevel` | Without a level, `h2` |

Each item (`AqAccordionItem`):

| Label | Key | What it takes |
|---|---|---|
| Title | `title` | **required**, at most 200 characters |
| Text | `text` | Formatted text, at most 200,000 characters of HTML |

The formatted text is [cleaned when it is saved](/reference/api#behaviours-worth-knowing), like all rich text of the
CMS, and [not again when it is drawn](/components/overview#limits).

The one variant is Standard (`standard`), drawn by `aq-accordion.html`.

| Custom property | Default |
|---|---|
| `--aq-accordion-background` | `--aq-color-background` |
| `--aq-accordion-color` | `--aq-color-text` |
| `--aq-accordion-border` | `--aq-color-border` |

Classes: `aq-accordion`, `aq-accordion__content`, `aq-accordion__heading`, `aq-accordion__items`, `aq-accordion__item`,
`aq-accordion__title`, `aq-accordion__text`.

## Image gallery {#image-gallery}

Pictures of one shape beside each other: two across on a narrow screen, three from the medium breakpoint and four from
the large one.

| Label | Key | What it takes |
|---|---|---|
| Heading | `heading` | At most 200 characters |
| Pictures | `pictures` | Pictures from the media library |
| Variant, Heading level | `variant`, `headingLevel` | Without a level, `h2` |

- **The pictures are cropped to 4:3**, so that the rows are even: what does not fit is cut off at the edges. The files
  are not changed.
- **The same picture chosen twice is shown once.**

The one variant is Standard (`standard`), drawn by `aq-image-gallery.html`.

| Custom property | Default |
|---|---|
| `--aq-image-gallery-background` | `--aq-color-background` |
| `--aq-image-gallery-color` | `--aq-color-text` |

Classes: `aq-image-gallery`, `aq-image-gallery__content`, `aq-image-gallery__heading`, `aq-image-gallery__pictures`,
`aq-image-gallery__picture`.

## Quote {#quote}

What somebody said, beside a line, with who said it below.

| Label | Key | What it takes |
|---|---|---|
| Text | `text` | **required**, at most 5000 characters |
| Name | `name` | At most 200 characters |
| Role | `role` | At most 200 characters |
| Picture | `picture` | Shown small, above the words |
| Variant | `variant` | |

| Variant | Key | Template file | What it looks like |
|---|---|---|---|
| Standard | `standard` | `aq-quote.html` | As above |
| Large | `large` | `aq-quote--large.html` | Larger letters, in the font of the headings |

| Custom property | Default |
|---|---|
| `--aq-quote-background` | `--aq-color-background` |
| `--aq-quote-color` | `--aq-color-text` |
| `--aq-quote-border` | `--aq-color-primary` |

Classes: `aq-quote`, `aq-quote--large`, `aq-quote__content`, `aq-quote__picture`, `aq-quote__text`, `aq-quote__source`,
`aq-quote__name`, `aq-quote__role`.

## Statistics {#statistics}

Large figures beside each other, each above what it counts.

| Label | Key | What it takes |
|---|---|---|
| Statistics | `statistics` | A list of statistics, below |
| Variant | `variant` | |

Each statistic (`AqStatistic`):

| Label | Key | What it takes |
|---|---|---|
| Value | `value` | **required**, at most 80 characters, such as `99 %` |
| Label | `label` | **required**, at most 80 characters |

The one variant is Standard (`standard`), drawn by `aq-statistics.html`.

| Custom property | Default |
|---|---|
| `--aq-statistics-background` | `--aq-color-background` |
| `--aq-statistics-color` | `--aq-color-text` |
| `--aq-statistics-value-color` | `--aq-color-primary` |

Classes: `aq-statistics`, `aq-statistics__list`, `aq-statistics__statistic`, `aq-statistics__label`,
`aq-statistics__value`.

## Logo row {#logo-row}

Logos of one height in the middle, on as many lines as they need.

| Label | Key | What it takes |
|---|---|---|
| Heading | `heading` | At most 200 characters |
| Logos | `logos` | A list of logos, below |
| Variant, Heading level | `variant`, `headingLevel` | Without a level, `h2` |

Each logo (`AqLogo`):

| Label | Key | What it takes |
|---|---|---|
| Picture | `picture` | **required** |
| Address | `address` | [An address](#addresses), at most 2000 characters. With it, the logo is a link |

A logo that is a link needs alternative text in the media library, or the link has no name for a screen reader.

The one variant is Standard (`standard`), drawn by `aq-logo-row.html`.

| Custom property | Default |
|---|---|
| `--aq-logo-row-background` | `--aq-color-background` |
| `--aq-logo-row-color` | `--aq-color-text` |

Classes: `aq-logo-row`, `aq-logo-row__content`, `aq-logo-row__heading`, `aq-logo-row__logos`, `aq-logo-row__link`,
`aq-logo-row__picture`.

## Video {#video}

A YouTube video, played on the page itself, as wide as the site's content.

| Label | Key | What it takes |
|---|---|---|
| Address | `address` | **required**, the address of a YouTube video, at most 2000 characters |
| Title | `title` | At most 200 characters. Read out by screen readers, not shown. Without one it is "Video" |
| Variant | `variant` | |

These forms of address work. Further parameters are left out, so a start time such as `&t=10s` has no effect:

```text
https://www.youtube.com/watch?v=ID
https://www.youtube.com/embed/ID
https://www.youtube.com/shorts/ID
https://youtu.be/ID
```

`ID` is the video's id: exactly eleven letters, digits, `-` and `_`, such as `dQw4w9WgXcQ`. `http://` works in place of
`https://`, and `youtube.com` and `m.youtube.com` in place of `www.youtube.com`.

Anything else, such as the address of a channel, of a playlist or of another video site, is refused with
`Give the address of a YouTube video`. So are the two addresses that YouTube gives for embedding a playlist or a
channel's live video, `/embed/videoseries` and `/embed/live_stream`. A video that is opened from a playlist
(`watch?v=ID&list=...`) works, without the playlist.

Only the shape of the address is checked, not whether the video exists. The player is loaded from
`www.youtube-nocookie.com`, YouTube's second address for embedding. The page never contains the address as it was typed.

- **The player needs to know which site it is on.** Browsers tell it by themselves, in a header called the *referrer*,
  unless your site sends the header `Referrer-Policy: no-referrer`. The module's template has them tell it on such a
  site too, with `referrerpolicy="strict-origin-when-cross-origin"` on the `<iframe>`. Keep that in a template of your
  own, or the player shows "Error 153" there in place of the video.
- **With a `Content-Security-Policy` of your own** (a header that lists what a page may load), allow
  `https://www.youtube-nocookie.com` in `frame-src`.

The one variant is Standard (`standard`), drawn by `aq-video.html`.

| Custom property | Default |
|---|---|
| `--aq-video-background` | `--aq-color-background` |
| `--aq-video-color` | `--aq-color-text` |

The standard template shows no text, so this colour matters only in a template of yours.

Classes: `aq-video`, `aq-video__content`, `aq-video__player`.

## Table {#table}

A table, typed as text. One that is too wide for the screen scrolls sideways in its box.

| Label | Key | What it takes |
|---|---|---|
| Caption | `caption` | At most 200 characters |
| First row is a heading | `firstRowIsHeading` | A tick box |
| Rows | `rows` | **required**, at most 20,000 characters, 50 columns and 500 rows |
| Variant | `variant` | |

One row per line, the cells separated by `|`:

```text
Release | Date        | What is new
0.1.0   | 27 December | The first one
0.2.0   | 30 December
```

- **One `|` at the beginning and one at the end of a line** are dropped, so `| a | b |` is the same as `a | b`.
- **To leave the first cell empty**, begin the line with `||`: `||a` is an empty cell and then `a`. In the same way, a
  line that ends with an empty cell ends with `||`.
- **Blanks around a cell** are dropped, and so are blank lines.
- **A short row** gets empty cells at its end.
- **A cell can't contain a `|`**, nor bold text or a link: it is plain text.
- **A table that is too large** is refused with `A table has at most 50 columns` or `A table has at most 500 rows`.

| Variant | Key | Template file | What it looks like |
|---|---|---|---|
| Standard | `standard` | `aq-table.html` | A line below each row |
| Striped | `striped` | `aq-table--striped.html` | Also a background on every second row |

| Custom property | Default |
|---|---|
| `--aq-table-background` | `--aq-color-background` |
| `--aq-table-color` | `--aq-color-text` |
| `--aq-table-border` | `--aq-color-border` |
| `--aq-table-stripe-background` (Striped) | `--aq-color-border` |
| `--aq-table-stripe-color` (Striped) | `--aq-on-border` |

Classes: `aq-table`, `aq-table--striped`, `aq-table__content`, `aq-table__table`, `aq-table__caption`.

## Divider {#divider}

What stands between two blocks: a line, or an empty space. Its only field is "Variant" (`variant`).

| Variant | Key | Template file | What it looks like |
|---|---|---|---|
| Standard | `standard` | `aq-divider.html` | A line |
| Space | `space` | `aq-divider--space.html` | A gap of 4 steps of [`$space`](/design/values#the-values) |
| Large space | `large-space` | `aq-divider--large-space.html` | A gap of 8 steps |

| Custom property | Default |
|---|---|
| `--aq-divider-color` | `--aq-color-border` |

Classes: `aq-divider`, `aq-divider--space`, `aq-divider--large-space`.

Next: [Variants](/components/variants).
