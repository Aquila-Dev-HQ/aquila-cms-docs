# Styles

After this page you can load the styles of the blocks you use, change their colours, and fit them into the width of your
pages.

The module's Sass is compiled by your site's build into `/css/site.css`, together with your [design
values](/design/values). Change a value, on [the Design screen](/design/screen) or by hand, and the blocks follow:
`$color-primary` recolours the banner and the buttons, `$space` moves everything closer together or further apart, and
`$radius` rounds the pictures and cards.

## All of them or some {#all-or-some}

`@use 'aquila/components';` loads the styles of all sixteen blocks. To load only those you use, write a line for each
instead:

```scss
// src/main/sass/site.scss
@use 'values';
@use 'aquila/design';
@use 'aquila/components/hero';
@use 'aquila/components/card-grid';
@use 'aquila/components/table';
```

The names are those of the blocks without `aq-`: `accordion`, `button`, `call-to-action`, `card-grid`, `code-sample`,
`divider`, `feature-list`, `hero`, `image`, `image-gallery`, `logo-row`, `promo-panel`, `quote`, `statistics`, `table`
and `video`. Each file has the styles of all the variants that the block ships, and of no other block.

- **`values` comes first.** Some of the blocks' files, that of the hero for one, load the design values themselves, and
  so does `aquila/components`. If one of those comes before a `values` that sets something, the build stops with Sass's
  message `This module was already loaded, so it can't be configured using "with".`
- **It is only about styles.** All sixteen blocks can still be offered in a template, and one without its styles is
  drawn as plain HTML.

## Class names {#class-names}

- **A block** is `aq-<block>`, such as `aq-hero`.
- **A part of it** has two underscores: `aq-hero__heading`.
- **A variant that the module ships** has two hyphens: `aq-hero--dark`, beside `aq-hero` on the same element. It is
  written in the variant's template.

Each block's classes are listed [with the block](/components/blocks). Around each block is an element of the pages
module, `<div class="block block-aq-hero">`, with the CSS class of the block's [row in the
template](/pages/templates#the-template-in-the-admin) at the end.

Your own rules go after the `@use` lines of `site.scss`, and win over the module's where the selector is as specific:

```scss
.aq-hero__heading {
  text-transform: uppercase;
}
```

A variant of yours gets no styles from the module, except for the classes of the module that you write in its template
([The styles of your variant](/components/variants#styles-of-your-own)).

## Colours of a block {#custom-properties}

Each block reads its colours from CSS custom properties of its own, such as `--aq-hero-background`, and falls back to a
design value where you have set none. They are listed with their defaults [with each block](/components/blocks). The
module never sets them, so you can set them in any of these places:

```scss
// src/main/sass/site.scss, after the @use lines

// the heroes that the module draws, in every variant
.aq-hero {
  --aq-hero-background: #dcefe3;
  --aq-hero-color: #1f4d36;
}

// the dark heroes: after the rule above, because such a hero has both classes
.aq-hero--dark {
  --aq-hero-background: #1f4d36;
  --aq-hero-color: #ffffff;
}

// what is inside an element of yours
.brand-area {
  --aq-hero-background: #f3e4d4;
  --aq-hero-color: #4a2c12;
}
```

- **`.aq-hero` is on the module's own variants.** A variant of yours has that class, and what is set on it, only if you
  [write it in the template](/components/variants#styles-of-your-own).
- **A value set around a block reaches every variant of it**, Dark too. So a site that colours its heroes on an element
  around them, or on `:root`, and wants Dark to stay different, sets the properties on `.aq-hero--dark` as well.
- **A value on the block itself wins over one from around it.** With all three rules above, `.brand-area` changes
  nothing for the module's heroes, because each has a value of its own.
- **To colour some of the blocks only**, give the template a second row for the block, with a name such as "Hero
  (brand)" and a **CSS class** such as `brand-area`. The class is written on the element around each block that was
  added from that row.
- **Set the text's colour with the background.** Nothing checks that the two can be read together.
- **The button has properties of its own**, such as `--aq-hero-button-background`. They don't follow the block's, so
  set them too if the button no longer shows.

### Recolouring buttons {#outline}

The two variants of the button block read the same two properties. A background that is set around them, or on
`.aq-button`, fills the outline variant as well. Give that one its own values, after the others:

```scss
.aq-button {
  --aq-button-background: #1f4d36;
  --aq-button-color: #ffffff;
}

.aq-button--outline {
  --aq-button-background: transparent;
  --aq-button-color: #1f4d36;
}
```

The line that shows which button has the keyboard's focus has the colour of the button's background. If you make the
background of a filled button `transparent`, set `outline-color` on its class too, or the line can't be seen. For the
dark variants, set it on `.aq-hero--dark .aq-hero__button` or `.aq-call-to-action--dark .aq-call-to-action__button`: the
module's own rule there has both classes, and would win over a rule with one. (The outline variant of the button block
has the colour of its label there.)

### The dark variants on a dark site {#dark}

Dark, on the hero and the call to action, swaps the site's text and background colours. On a site with light text on a
dark background it therefore comes out light. To have it dark there too, set the block's properties on
`.aq-hero--dark` and `.aq-call-to-action--dark`.

## Width {#width}

A block is as wide as its slot. Its background fills that width, and its content keeps to
[`$content-width`](/design/values#the-values) in the middle. On a page of the full width, a banner's colour therefore
reaches both edges of the window while the texts of all blocks line up. Three blocks have no background of the full
width: the promo panel, where it is that of the panel, the button, and the divider, whose line is as wide as the content.

- **Don't put the slot in a narrow container** if it is to hold blocks with a background: the background ends where the
  container does. A `max-width` on `body`, as in the page template that `--with page` writes, is such a container
  ([The page's template file](/components/overview#template-file)).
- **"Full width" of the image block** means the slot's width.
- **The number of columns follows the window, not the slot.** In a narrow container on a wide screen, a card grid still
  has three cards across, which is tight. Use "Two across" there.
- **A long word is broken** where the line ends, without a hyphen, so that it can't make the page wider than a phone. In
  a flex or grid column of your own, that takes `min-width: 0` on the column. Table cells and code are the exception:
  their box scrolls sideways instead.

### Rich text beside the blocks {#rich-text}

The "Rich text" block belongs to the pages module and has no styles of its own. On a page of the full width its text
runs from one edge of the window to the other. This rule lines it up with the other blocks:

```scss
// src/main/sass/site.scss, after the @use lines
.block-rich-text {
  max-width: calc(var(--aq-content-width) + 2 * var(--aq-space-2));
  margin-inline: auto;
  padding-inline: var(--aq-space-2);
}
```

The space at the sides is added to the width because it [counts in it](/design/overview#what-you-get). The same rule
serves for a block of your own, by its class: `.block-hero` for a `HeroBlock`. A variant of your own of one of the
module's blocks has to do it [in its own template and styles](/components/variants#styles-of-your-own): the class around
it is the same for all variants of the block.

After a change to a Sass file, compile it with `./mvnw -q process-resources` and reload the page.

Next: [Extending a type](/further/extending-a-type).
