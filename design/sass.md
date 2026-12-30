# Using the values in your Sass

After this page you can use the design values, the module's functions and its breakpoint mixin in stylesheets of your
own, and override what the module derives.

## Load your values

In a Sass file of yours, load your values file:

```scss
// src/main/sass/_card.scss
@use 'values' as design;

.card {
  padding: design.space(2);
  border: 1px solid design.$color-border;
  border-radius: design.radius(large);
}
```

and add the file to what is compiled:

```scss
// src/main/sass/site.scss
@use 'values';
@use 'aquila/design';
@use 'card';
```

`values` passes on everything of `aquila/design/tokens`, the module's file of variables, functions and the mixin, with
your values in place. Load `values` rather than `aquila/design/tokens`: in a stylesheet of its own the latter has the
defaults, and once you have set a value, loading it before `values` stops the build. For the same reason, give values in
`_values.scss` only: `@use 'aquila/design' with (...)` after your values are loaded fails with Sass's message
`This module was already loaded, so it can't be configured using "with".`

`values` writes no CSS. So a second stylesheet, such as `src/main/sass/shop.scss` (served as `/css/shop.css`), can load
it without repeating the custom properties of `site.css`. A file whose name begins with `_` is not compiled by itself.

Compile with `./mvnw -q process-resources`.

## Variables

Every [value](/design/values#the-values) is a variable, such as `design.$color-primary` or `design.$content-width`. An
optional value that you did not set is `null`: use `radius` and `heading-size` below, which give the value that applies.

Two more variables hold lists. `design.$colors` is the map of [your own colours](/design/values#colours-of-your-own), by
name. `design.$font-families` is the map of your font families, which the Design screen writes from your
[fonts folder](/design/screen#fonts): for each family a list of its files, each with a weight (`100` to `900` in
hundreds, or `100 900` for a variable font), a style (`normal` or `italic`) and the path inside the folder.

```scss
  $font-families: ('Inter': ((weight: 400, style: normal, file: 'Inter/Inter-Regular.woff2'))),
```

A list with one file needs no comma after that file.

## Functions {#functions}

| Function | Gives |
|---|---|
| `space($steps)` | `$space` times the number |
| `radius($size)` | The radius: `small`, `base` (the default) or `large` |
| `named-color($name)` | A built-in colour or one of your own, by name |
| `light($color)`, `dark($color)` | The lighter and darker shade of a colour |
| `on($color)` | White or near-black, whichever contrasts more with the colour |
| `heading-size($level)` | The size of `h1` to `h6`, from the number 1 to 6 |
| `font-stack($key, $fallback)` | The `font-family` list of a font; the fallback is one of the `system-` names, `system-sans` if you give none |

A colour of your own, here `accent`, has to be in [`$colors`](/design/values#colours-of-your-own):

```scss
@use 'values' as design;

.tag {
  margin: design.space(1);
  border-radius: design.radius(small);
  background-color: design.named-color('accent');
  color: design.on(design.named-color('accent'));
  border: 1px solid design.dark(design.named-color('accent'));

  &:hover {
    background-color: design.light(design.named-color('accent'));
  }
}

.tag-title {
  font-family: design.font-stack(design.$font-heading, 'system-sans');
  font-size: design.heading-size(4);
}
```

A colour or radius that does not exist stops the build, and the message lists those that do. So does a heading level
outside 1 to 6, a fallback that is not a `system-` name, and a name that the `breakpoint` mixin below does not know. A
font that is neither built in nor declared stops it with the
["chosen but not declared"](/design/screen#when-something-goes-wrong) message.

## The breakpoint mixin {#breakpoint}

`breakpoint` applies styles to screens at least as wide as `small`, `medium`, `large` or `xlarge`:

```scss
@use 'values' as design;

.grid {
  display: grid;
  gap: design.space(2);

  @include design.breakpoint(medium) {
    grid-template-columns: 1fr 1fr;
  }
}
```

## Override what is derived

- **A radius or a heading size** is a value: set `$radius-small`, `$radius-large` or `$font-size-h1` to `$font-size-h6` in
  [`_values.scss`](/design/values). Functions and custom properties then both use it.
- **A shade or a text colour** is derived by the module. To use another, set the custom property in `site.scss`, after
  the `@use` lines:

```scss
@use 'values';
@use 'aquila/design';

:root {
  --aq-color-primary-dark: #1d3a55;
}
```

This changes what reads the property, including the base styles (the colour of a link under the pointer here). The Sass
function `dark` still gives the derived shade.

Next: [Components: overview and installing](/components/overview).
