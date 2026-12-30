# Variants

After this page you can add a variant of your own to a block, replace the templates that the module ships, and take a
variant away again without breaking pages.

A **variant** is another look of a block, drawn by a template file of its own. Editors choose it under "Variant", on the
tab "Style" of the block's dialog. Every block has the variant Standard, and some [ship more](/components/blocks). A
variant changes how a block is drawn, not what it holds: all variants of a block have the same fields.

## Add a variant {#add-a-variant}

A variant is one property and one file. Here the hero gets one called "Sunset".

**The property** goes in `src/main/resources/application.yml`. Put `components:` under the `aquila:`
[that is already there](/start/configuration#where-a-setting-goes-in-the-file):

```yaml
aquila:
  components:
    variants:
      aq-hero:            # the block's stored name
        sunset: Sunset    # the variant's key, and the label that editors see
```

**The file** is named after the block and the key, with two hyphens between them. It is a piece of HTML that the server
fills in ([Thymeleaf](/reference/spring#thymeleaf)):

```html
<!--/* src/main/resources/templates/blocks/aq-hero--sunset.html */-->
<section class="sunset-hero">
  <th:block th:replace="~{blocks/aq-parts :: heading(${headingTag}, ${block.heading}, 'sunset-hero__heading')}"></th:block>
  <p th:if="${!#strings.isEmpty(block.text)}" th:text="${block.text}">Text</p>
  <th:block th:replace="~{blocks/aq-parts :: button(${block.buttonLabel}, ${block.buttonPage}, ${checkedButtonAddress}, 'aq-hero__button')}"></th:block>
</section>
```

The two `th:replace` lines take the heading and the button from the module's file of
[shared pieces](#shared-pieces). The text is written by hand, as you would write anything else. The hero's picture is
left out of this variant.

**The styles** are yours. The module adds no class and no style for your variant. The classes here are free names, but
`aq-hero__button` is the module's, so the button looks like that of the other heroes. After the `@use` lines:

```scss
// src/main/sass/site.scss
.sunset-hero {
  padding: var(--aq-space-6) var(--aq-space-2);
  color: #ffffff;
  background: linear-gradient(120deg, #5b3a78, #a8481a);
  text-align: center;
}
```

Restart the site (`aquila run`), as after any change to the configuration or a template. The hero's "Variant" now lists
Standard, Centered, Dark and Sunset: Standard first, then the module's, then yours, in the order you wrote them.

- **A key** is lower-case letters, digits and single hyphens, and begins with a letter: `dark-blue`, not `DarkBlue` or
  `dark_blue`.
- **Give every key a label.** One without gives an empty line in the list.
- **The block's name** is its [stored name](/components/overview#names), with the `aq-`.
- **A mistake stops the start**, with [a message](/pages/errors#components-module) that says what to change: a name that
  is not a block's, a key of another shape, or a variant without a file.
- **A comment** in the form `<!--/* ... */-->` stays on the server. An ordinary `<!-- ... -->` is sent to your visitors.
- **A template may leave a field out.** The dialog still shows the field, whichever variant is chosen. A variant can't
  add fields.
- **Only this module's blocks** have variants of this kind. For a block of your own, see
  [Another view for a block](/pages/blocks#another-view-for-a-block).

### Another label {#another-label}

A line with the key of a variant that the module ships changes its label and nothing else. `standard` is such a key:

```yaml
aquila:
  components:
    variants:
      aq-hero:
        standard: Default
        dark: Night
```

A variant that the module ships can be renamed in this way, but not taken out of the list.

## What a template gets {#what-a-template-gets}

A variant's template gets what [any block's view](/pages/blocks#what-a-blocks-view-gets) gets:

- **`block`**, the block's values by their [keys](/components/blocks), such as `block.heading`;
- **`page`** and **`pageUrls`**, the page and the addresses of pages.

It also gets values that the block has checked or worked out:

| Name | Blocks | What it is |
|---|---|---|
| `headingTag` | Hero, call to action, card grid, feature list, promo panel, accordion, image gallery, logo row | The level of the heading that applies, `h1` to `h6` |
| `titleTag` | Card grid, feature list | The same for the titles of the items |
| `checkedButtonAddress` | Hero, call to action, button, promo panel | The button's address, or null |
| `checkedButtonAddresses` | Card grid | The address of each card's button by the card's `_id`: `checkedButtonAddresses[card._id]`, or null |
| `checkedAddress` | Image | The address that the picture leads to, or null |
| `checkedAddresses` | Logo row | The address of each logo by the logo's `_id`: `checkedAddresses[logo._id]`, or null |
| `checkedLanguage` | Code sample | The language, or null |
| `checkedEmbedAddress` | Video | The address for an `<iframe>`, made from the video's id, or null |
| `tableRows` | Table | The rows as lists of cells, all of the same length |

### Use the checked values, never the stored ones {#checked-values}

`block` has the stored fields too, among them `block.buttonAddress`, `block.address`, `block.language`,
`block.headingLevel` and `block.rows`. **Don't use those in a template of yours.** Use the value of the table above in
their place:

- **An address could run a script.** The rule for [addresses](/components/blocks#addresses) is applied when an editor
  saves. A stored address may never have met it: an import or a line of SQL can have written it. Thymeleaf escapes a
  value but does not judge it, so `th:href="${block.buttonAddress}"` would write a stored `javascript:...` into your
  page for visitors to click. `checkedButtonAddress` is checked again each time the page is drawn, and is null for such
  an address.
- **A stored level is often empty.** `headingTag` is the editor's choice, or the block's usual level.
- **The table's text has no limits of its own** once it is stored. `tableRows` holds at most 50 columns and 500 rows.

The same goes for the items: `card.buttonAddress` and `logo.address` are the stored ones.

### Conditions on a text {#conditions}

Write `th:if="${!#strings.isEmpty(block.text)}"`, not `th:if="${block.text}"`. Thymeleaf counts the texts "no", "off"
and "false" as false, so a heading "No" would vanish. For the other values, compare with null:
`th:if="${checkedAddress != null}"`.

### The variant itself {#the-variant-itself}

`block.variant` is the stored key, such as `dark`. **Standard has two forms**: null, for a block whose "Variant" was
never touched, and `standard`, where the editor has chosen it. They are drawn alike. The public API gives the same two,
so code that asks for Standard has to expect both.

## The shared pieces {#shared-pieces}

The module's templates share three pieces of HTML, in its file `blocks/aq-parts.html`. A template of yours can use them
in the same way:

| Piece | What it draws |
|---|---|
| `heading(tag, text, cssClass)` | The text in the tag that is given, `h1` to `h6`. Nothing without a text |
| `picture(picture, cssClass)` | An `<img>` with its alternative text and size. Nothing without a picture, or for a file that is not an image |
| `button(label, page, address, cssClass)` | A link to the page, or else to the address. Nothing without a label, or without either |

`cssClass` is the class that the element gets. The heading and the button are used in
[the example above](#add-a-variant), and a picture like this:

```html
<img th:replace="~{blocks/aq-parts :: picture(${block.picture}, 'aq-hero__picture')}">
```

**The third value of `button` is written into the page as it is**, so give it the checked address only. Give your own
files other names than `aq-parts.html`: a file of that name in your site takes the place of the module's.

## Replace a shipped template {#replace-a-template}

A file at the same path in your site is used in place of the module's. This holds for every template of the module, the
standard ones included. Start from a copy of the original. This takes the one of the quote out of the module's jar and
puts it in the right place:

```sh
cd src/main/resources
jar xf ~/.m2/repository/dev/aquila-cms/aquila-components/0.1.0/aquila-components-0.1.0.jar templates/blocks/aq-quote.html
```

(`jar` comes with the JDK. The files are also in [the module's
repository](https://github.com/Aquila-Dev-HQ/aquila-components/tree/v0.1.0/src/main/resources/templates/blocks).) Now
change `src/main/resources/templates/blocks/aq-quote.html` and restart the site.

- **One file is one variant.** `aq-quote.html` draws Standard only; Large still comes from `aq-quote--large.html`.
- **Standard also draws what has no variant that is known**, as below, so write it for any content the block can have.
- **To take over a whole block**, replace its standard template and those of the variants it ships, and
  [leave its Sass file out](/components/styles#all-or-some).
- **To go back to the module's template**, delete your file and run `./mvnw clean` before you start the site again. The
  build keeps a copy of your file in `target/classes`, which would otherwise still be used.
- **A new version of the module** doesn't change your copy. When you upgrade, compare it with the new original.

## Take a variant away {#take-a-variant-away}

When you remove a variant's line from the configuration, pages may still have blocks with it:

- **Visitors** see the block drawn as Standard.
- **The log** has one warning for the block and the key, until the site restarts:

  ```text
  The block "aq-hero" has the variant "sunset", which is not declared; it is drawn as Standard
  ```

- **Editors** can't save or publish such a page until they choose another variant in that block. The message on the
  field lists the keys that are left: `must be one of: standard, centered, dark`.

So change the variant on the pages first, and then remove the line and the file. The warning names the block, not the
page.

**Don't remove the file alone**: a declared variant without a file stops the start. You may not see it at once, because
the copy in `target/classes` stays until `./mvnw clean`.

Next: [Styles](/components/styles).
