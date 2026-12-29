# The Design screen

After this page you can change your site's design values in the admin, add your own fonts, and fix what goes wrong when
saving.

## Open it

Start the site with the screen switched on, on your own machine, after
[adding the module](/design/overview#install-it):

```sh
AQUILA_DESIGN_EDITOR_ENABLED=true aquila run
```

Log in to the admin and choose "Design" in the sidebar. Never switch it on where the built jar runs
([why, and what happens](/design/overview#switch-on-the-design-screen)).

## What is on it

The values are in six sections: "Colors", "Spacing", "Corner radius", "Typography", "Layout" and "Shadows".

- **Colours** have a field for the [colour as text](/design/values#colours), a swatch and a colour picker. The picker
  works in hex, so for another form it shows black; the text field is what counts.
- **Your own colours** are under the built-in ones: "Add a color" gives a row with "Name" and "Value", and "Remove"
  takes a row away ([the rules for a name](/design/values#colours-of-your-own)).
- **An optional value** that you leave empty is marked "derived" and shows what it comes out as.
- **The shadow** has a text field and the buttons "None", "Soft" and "Strong", which fill it in.
- **Fonts** are chosen from the three built-in ones and [yours](#fonts).
- **"Preview"** shows headings, text, buttons, a card and your colours drawn with the values as you edit them. The
  line under it reads: "Shades and text-on-color are estimates until you save. A font file placed here is not loaded
  until then, so the preview may show another font."

"Reset" goes back to the values as they were last loaded or saved. "Save" is available when something on the screen
has changed, which "Unsaved changes" tells you, when
[the fonts folder and the values file differ](#after-you-add-or-remove-files), and, until you reload the screen, after a
compile that failed.

## What Save does {#what-save-does}

1. It reads `_values.scss` again. If the file [cannot be read](#the-values-file), or has changed since the screen read
   it, nothing is written ([what you see then](#changed-file)).
2. It checks every value. If one is wrong, nothing is written and the message is at its field.
3. It writes `src/main/sass/_values.scss`, the only file of your code that it changes.
4. It compiles, by running your site's own Maven Wrapper (`./mvnw -q -o process-resources`). This takes a few seconds,
   and works without the network once the site has been built on the machine. A build that takes longer than 60 seconds
   is stopped. A build that cannot be run or followed is reported as a compile that failed, with the reason in its
   output.

The build gets the environment of the running site. So if the site runs with a setting that only one process can use,
such as a debugger port fixed in `JAVA_TOOL_OPTIONS`, every Save fails to compile.

When it says "Saved and compiled", reload a page of your site to see the change.

## The values file {#the-values-file}

Save writes the whole of `_values.scss` from what is on the screen. After the first Save the file holds every value,
defaults included; only an optional value that you left empty is not in it. So:

- **Commit it** to version control, with your font files.
- **Comments that you write in it are not kept.**
- **After you edit the file by hand, reload the screen.** A screen that read the file before your edit
  [refuses to save](#changed-file).
- **A family that you write into `$font-families` by hand, with no folder of files, is removed** at the next Save.

The screen reads the file when it is one `@forward 'aquila/design/tokens'` statement, with or without `with (...)`,
holding names from [Values](/design/values), `$colors` and `$font-families`, each at most once and each a plain value.
The order and the spacing are free, a name that is missing has its default, and an optional value may be `null`.

With anything else in it (an unknown name, a calculation, a second statement), the screen shows that
`src/main/sass/_values.scss` cannot be read as design values, lists why, and shows the file. It offers nothing to save,
so the file is not touched. Change the file as the list says, then reload the screen. Sass of your own belongs in
[another file](/design/sass).

### When the file changed under the screen {#changed-file}

If `_values.scss` has changed since the screen read it, by hand, by version control or by a Save from another window,
Save writes nothing and says: "Nothing was saved: the values file has changed since this screen read it. Copy the
changes you want to keep, then load the file again." Your changes stay on the screen, and another Save is refused too.
"Load the file again" puts what the file holds in place of them.

If the file can no longer be read as design values, the screen shows it instead of your values, under "Nothing was
saved, and the changes on this screen are gone: the values file can no longer be read." If the screen cannot load the
file at all after the refusal, it says: "Nothing was saved: the values file has changed or cannot be read any more. Copy
the changes you want to keep, then load the file again."

## Fonts {#fonts}

Whether you may serve a font from your site is decided by its licence; checking it is up to you.

### 1. Put the files in place

Put the downloaded `.woff2` files in one folder for each family, named as the font should be called:

```text
src/main/resources/static/fonts/
  Inter/
    Inter-Regular.woff2
    Inter-BoldItalic.woff2
  Source Serif 4/
    ...
```

- A family folder's name holds letters, digits, spaces and hyphens, begins with a letter or a digit, and is not
  `system-sans`, `system-serif` or `system-mono`.
- Only WOFF2 is read. A `.ttf`, `.otf`, `.woff` or `.eot` file, a folder inside a family's folder and a link are reported
  on the screen and left out. Other files, such as a licence text, are ignored.
- A `.woff2` file directly in `fonts/` is not read, and the screen says under "Typography":
  "`<file>.woff2` is not read; a font file belongs in a folder that is named after its font family."
- A file name must not hold `'`, `"`, `\`, `#`, `{`, `}`, `?` or `%`.

Then reload the screen.

### 2. The name says the weight and style

The weight and the style of each file are read from its name:

1. `.woff2` is taken off, and so is the family's name if the file name begins with it (case, spaces, hyphens and
   underscores do not matter).
2. The rest is split into words: at a space, `-`, `_`, `.`, `,` or a bracket, between a letter and a digit, and before a
   capital that follows a small letter. Case does not matter.
3. A word counts only when it is made of the words below and nothing else (`bolditalic` counts, `Lighthouse` does not).

| Word in the name | Weight |
|---|---|
| `Thin`, `Hairline` | 100 |
| `ExtraLight`, `UltraLight` | 200 |
| `Light` | 300 |
| `Regular`, `Normal` | 400 |
| `Medium` | 500 |
| `SemiBold`, `DemiBold` | 600 |
| `Bold` | 700 |
| `ExtraBold`, `UltraBold` | 800 |
| `Black`, `Heavy` | 900 |

- A two-part word may be split, as in `Extra-Light`.
- A number from 100 to 900 in hundreds is a weight too, unless it follows a `v` and so is a version (`v300`).
- If the name gives several weights, the last one counts. `Normal` counts only when there is no other.
- `Italic` or `Ital` means italic, and so does `It` directly after a weight (`BoldIt`). Italic without a weight is 400.
- `Variable`, `wght` or `VF` means a variable font, which holds every weight from 100 to 900.

| File | In the family | Read as |
|---|---|---|
| `Inter-Extra-Light.woff2` | Inter | 200 normal |
| `inter-v13-latin-700italic.woff2` | Inter | 700 italic |
| `Inter[wght].woff2` | Inter | variable, normal |
| `InterVariable-Italic.woff2` | Inter | variable, italic |
| `roboto-latin-500-normal.woff2` | Roboto | 500 normal |
| `SourceSans3-BoldIt.woff2` | Source Sans 3 | 700 italic |
| `BlackOpsOne-Regular.woff2` | Black Ops One | 400 normal |
| `Inter.woff2` | Inter | nothing: place it by hand |

### 3. Place a file whose name does not say {#place-a-file}

Under "Typography", the screen lists each family with its files, and each file with "Weight" (100 to 900, or "variable")
and "Style" (normal or italic). A file whose name says nothing has the note "Choose a weight and style for this file".
Choose both and save. What you chose is kept in `_values.scss`, and you can change the choice for any file, also one that
was read from its name.

A family is offered as a font as soon as one of its files has a weight and a style, read from its name or chosen by
you on the screen. So for a family whose names say nothing, place a file, choose the family and save once.

If two files of a family have the same weight and style, one is used, and a line under the family's name says which. The
other file has the note "Another file has this weight and style. Choose another, or remove one of the files."

### After you add or remove files {#after-you-add-or-remove-files}

`_values.scss` lists the files of each family, and only Save rewrites that list. After you add or remove files, reload
the screen. Whenever a Save would write another list than the file holds (after you added or removed files, edited
`$font-families` by hand, or before there is a values file), "Save" is available without any other change, and the screen
says: "The fonts folder and the values file do not hold the same fonts. Save to use the fonts as they are in the folder."
A new file that has no weight and style yet does not count until you [place it](#place-a-file).

If you removed the folder of a family that is chosen, Save is refused with "is not one of the fonts on offer" until you
choose another font.

A font file is served after the next build or Save. Only the families chosen as the text, heading or code font are
loaded by the stylesheet.

## When something goes wrong

| What you see | What to do |
|---|---|
| "`src/main/sass/_values.scss` cannot be read as design values." | Fix [the file](#the-values-file) as the list under the message says, then reload |
| "Saved, but the styles did not compile", with the build's output | `_values.scss` has been written. Read the output for Sass's `Error:` line or the reason the build could not run, fix the cause (often a Sass file of yours) and press Save again. It stays available until you reload the screen; after that, compile with `./mvnw -q process-resources` |
| A message that begins "Nothing was saved" | See [When the file changed under the screen](#changed-file) |
| "Not saved: see the messages at the fields." | Correct the values that have a message |
| "Could not save: ..." or "Could not load the design values: ..." | Check that the site is still running and that you are still logged in, then try again |

**A compile that fails also replaces the served stylesheet** with Sass's error message, so your pages lose their styles
until the next good build. The same happens when `./mvnw process-resources` fails while the site is running.

A font that is chosen in `_values.scss` but not listed there, for instance after you typed its name by hand, stops the
build with:

```text
The font '<name>' is chosen but not declared. In src/main/sass/_values.scss, set it back to a built-in one, such as 'system-sans'. Saving in the Design screen declares the files in src/main/resources/static/fonts/<name>/; choose the font there.
```

1. In `_values.scss`, set the font you typed back to a built-in one, whether it is the text, heading or code font, such
   as `'system-sans'`, or `'system-mono'` for code. A site that does not start, because `aquila run` compiles the Sass
   first, can start again after this.
2. Put the family's files in `src/main/resources/static/fonts/<name>/` if they are not there.
3. Start the site with the [Design screen switched on](/design/overview#switch-on-the-design-screen), or reload the
   screen if the site is already running.
4. Choose your font on the screen and save. A family whose file names say nothing is offered only once you have placed a
   file.

Next: [Using the values in your Sass](/design/sass).
