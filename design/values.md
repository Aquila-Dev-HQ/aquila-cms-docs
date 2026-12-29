# Values

After this page you know every value you can set, what may be written in it, how to add colours of your own, and which
CSS custom properties come out.

## Setting a value

Values are set in `src/main/sass/_values.scss`, by the [Design screen](/design/screen) or by hand. List only the ones you
change, inside `with (...)`:

```scss
@forward 'aquila/design/tokens' with (
  $color-primary: #b3261e,
  $radius: 6px,
  $heading-scale: 1.2,
  $shadow: none,
);
```

A value you do not list has its default. When you edit by hand, write plain values: the screen
[cannot read](/design/screen#the-values-file) a calculation, a Sass function or a variable of your own.

## The 29 values {#the-values}

| Name | What it is | Default | Optional |
|---|---|---|---|
| `$color-primary` | Main colour; links and the focus outline in the base styles | `#2f5d8a` | no |
| `$color-secondary` | Second colour | `#6b4f9e` | no |
| `$color-text` | Text | `#1c1f23` | no |
| `$color-background` | Page background | `#ffffff` | no |
| `$color-border` | Borders | `#d5d9de` | no |
| `$color-success` | Success | `#2e7d32` | no |
| `$color-warning` | Warning | `#b26a00` | no |
| `$color-error` | Error | `#b3261e` | no |
| `$space` | One step of spacing | `8px` | no |
| `$radius` | Corner radius | `4px` | no |
| `$radius-small` | Small corner radius | half of `$radius` | yes |
| `$radius-large` | Large corner radius | double `$radius` | yes |
| `$font-text` | Font of the text | `system-sans` | no |
| `$font-heading` | Font of the headings | `system-sans` | no |
| `$font-code` | Font of code | `system-mono` | no |
| `$font-size` | Size of the text | `16px` | no |
| `$heading-scale` | Ratio between one heading size and the next | `1.25` | no |
| `$font-size-h1` | Size of `h1` | `39.0625px` | yes |
| `$font-size-h2` | Size of `h2` | `31.25px` | yes |
| `$font-size-h3` | Size of `h3` | `25px` | yes |
| `$font-size-h4` | Size of `h4` | `20px` | yes |
| `$font-size-h5` | Size of `h5` | `16px` | yes |
| `$font-size-h6` | Size of `h6` | `16px` | yes |
| `$content-width` | Width for the content | `72rem` | no |
| `$breakpoint-small` | Small breakpoint | `36rem` | no |
| `$breakpoint-medium` | Medium breakpoint | `48rem` | no |
| `$breakpoint-large` | Large breakpoint | `64rem` | no |
| `$breakpoint-xlarge` | Extra large breakpoint | `80rem` | no |
| `$shadow` | A box shadow | `0 1px 3px rgb(0 0 0 / 0.12)` | no |

**Optional** means that you can leave it unset and it follows from another value. The heading sizes in the table are
what the default `$font-size` and `$heading-scale` give: `h5` and `h6` are the size of the text, and each level above
is `$heading-scale` times the one below. Change `$font-size` or `$heading-scale` and all unset headings follow. A heading
size that you set changes that level only.

`$content-width` and the breakpoints are for your own stylesheets; the base styles do not limit the width of anything.

## What a value may look like

This section says what the [Design screen](/design/screen) accepts. The build does not check all of it: written by hand,
`$heading-scale: 3`, breakpoints with mixed units and `transparent` all compile. The screen still opens a file with the
first two, and refuses them when you save. A file with `transparent` it
[cannot read](/design/screen#the-values-file).

| Kind | Which values | What the screen accepts |
|---|---|---|
| Length | `$space`, both kinds of radius, all font sizes, `$content-width`, the breakpoints | A number of 0 or more followed by `px` or `rem`. Write `0px`, not `0` |
| Number | `$heading-scale` | A number from 1 to 2, without a unit |
| Font | `$font-text`, `$font-heading`, `$font-code` | `system-sans`, `system-serif`, `system-mono`, or one of [your fonts](/design/screen#fonts) |
| Colour | the `$color-...` values and your own colours | See [Colours](#colours) |
| Shadow | `$shadow` | See [The shadow](#the-shadow) |

The four breakpoints must share one unit, and each must be wider than the one before it. A value or a colour's name of
more than 500 characters is refused.

The three `system-` fonts are lists of fonts that a reader's device already has, so nothing is downloaded. Choose a font
of your own on the screen, not by typing its name in the file: Save also writes the list of its files, without which the
build stops.

### Colours {#colours}

| Form | Examples |
|---|---|
| `#` and 3, 4, 6 or 8 hex digits | `#2f5d8a`, `#0000001a` |
| A CSS colour name, in lower case | `rebeccapurple` |
| `rgb()`, `rgba()`, `hsl()`, `hsla()`, with spaces or with commas | `rgb(47 93 138)`, `rgba(47, 93, 138, 0.5)`, `hsl(210 49% 36%)` |
| `hwb()`, `lab()`, `lch()`, `oklab()`, `oklch()`, with spaces | `oklch(46% 0.09 250)`, `lab(38% -4 -30 / 50%)` |

The screen refuses `transparent` and `currentColor`, `color()`, and anything computed inside a function, such as
`calc()`, `var()` or `none`. The reason: the screen must be able to read the file back, and a value must not be able to add Sass.

### The shadow {#the-shadow}

`$shadow` is `none`, or one to four box shadows separated by commas. Each has two to four lengths next to each other (`0`,
or a number with `px`, `rem` or `em`), and at most one `inset` and one colour before or after them. Unlike the lengths
above, the offsets and the spread may be negative, such as `-2px`. A blur, the third length, must not be negative: CSS
does not allow it, and the screen does not check it. In the file it is written in quotes:

```scss
  $shadow: '0 1px 2px rgb(0 0 0 / 0.1), inset 0 0 0 1px #0000001a',
```

The screen refuses anything else, for the same reason as with colours.

## Colours of your own {#colours-of-your-own}

The eight colours above are built in. Add the ones your brand needs in `$colors`, by name, on the screen or by hand:

```scss
@forward 'aquila/design/tokens' with (
  $colors: ('accent': #e07a1f, 'brand-navy': #14213d),
);
```

A name is a lower-case letter followed by at most 39 lower-case letters, digits or hyphens. It may not end in `-light`
or `-dark`, which name a colour's shades, and may not be the name of a built-in colour. Written by hand, a name that
breaks either of these two rules stops the build: `accent-dark` would otherwise take the place of the darker shade of
`accent`.

Each colour of your own gets what a built-in one gets: a lighter and a darker shade, a text colour to put on it, four
custom properties (below), and [`named-color`](/design/sass#functions) in Sass.

## Custom properties {#custom-properties}

`/css/site.css` sets these on `:root`, for stylesheets and scripts that are not compiled with Sass:

| Property | Value |
|---|---|
| `--aq-color-<name>` | The colour, for the built-in names (`primary`, `text`, ...) and your own |
| `--aq-color-<name>-light` | The colour made lighter: its lightness scaled 40% towards white |
| `--aq-color-<name>-dark` | The colour made darker: its lightness scaled 30% towards black |
| `--aq-on-<name>` | White (`#ffffff`) or near-black (`#111111`), whichever contrasts more with the colour |
| `--aq-space-1` to `--aq-space-8` | `$space` times 1 to 8 |
| `--aq-radius-small`, `--aq-radius`, `--aq-radius-large` | The three radii |
| `--aq-font-text`, `--aq-font-heading`, `--aq-font-code` | The `font-family` list of each font |
| `--aq-font-size` | Size of the text |
| `--aq-font-size-h1` to `--aq-font-size-h6` | The heading sizes |
| `--aq-content-width` | The content width |
| `--aq-shadow` | The shadow |

```css
.notice {
  background-color: var(--aq-color-accent);
  color: var(--aq-on-accent);
  padding: var(--aq-space-2);
  border-radius: var(--aq-radius);
}
```

The breakpoints and `$heading-scale` have no custom property. CSS does not take one in a media query, so for the
breakpoints use the [`breakpoint` mixin](/design/sass#breakpoint). What the scale gives is in the heading sizes.

Next: [The Design screen](/design/screen).
