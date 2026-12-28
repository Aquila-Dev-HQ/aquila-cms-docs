# Admin screens and field editors

After this page your module can add screens to the admin and replace the editor of a field, and you can make a dropdown
whose choices come from code.

## Shipping admin screens and field editors: `AdminPlugin` {#shipping-admin-screens-and-field-editors-adminplugin}

A module can add its own screens to the admin, and replace the editor of a field, with components written in Vue and
built separately. The admin app loads the module's script when it starts, and the script registers them. The module
announces its script with a `dev.aquilacms.cms.admin.AdminPlugin` bean, an object that Spring creates and keeps ([Bean,
injection](/reference/spring#bean-injection)), declared in its
[auto-configuration](/modules/overview#the-auto-configuration), the class that Spring Boot loads from its jar to declare
the module's beans ([Starter + auto-configuration](/reference/spring#starter-auto-configuration)).

### The files

The files go in the jar at a fixed place, named after the `AdminPlugin` bean:

```
META-INF/resources/cms/admin/plugins/my-module/plugin.js
META-INF/resources/cms/admin/plugins/my-module/plugin.css      (only if you have styles of your own)
```

- **The bean decides**, not the files: a module that is switched off is still on the classpath, but it declares no bean,
  so its screens are not offered.
- **A bean without a `plugin.js` stops startup**: `The admin plugin "N" has no script at ... on the classpath`. So does
  a name with other characters than lower-case letters, digits and hyphens.
- **`GET /cms/api/admin/config` lists the files** in its `plugins`, in order of module name, each stylesheet before its
  script. The app loads them before it shows anything, so a link straight to a module's screen works, also when you have
  to log in first.

### The script

The script registers its screens on `window.AquilaAdmin`. Here `ThingsScreen.vue` is a component of your own:

```ts
import ThingsScreen from './ThingsScreen.vue'

window.AquilaAdmin.registerScreen({
  path: 'my-module/things',             // /cms/admin/my-module/things
  label: 'Things',
  icon: 'i-lucide-box',
  component: ThingsScreen,
})
```

| Member of `window.AquilaAdmin` | What it is |
|---|---|
| `version` | The version of this interface, `2`. Version 2 only added to version 1, so an older bundle still works. A bundle that needs the new parts checks `AquilaAdmin.version >= 2` first. |
| `vue` | The admin app's own Vue. Your bundle runs on this one, not on a copy. |
| `api(method, path, body?)` | The admin's own API function, for paths below `/cms/api/admin`. It uses the logged-in session, sends the CSRF token and asks for a new login when the session has expired. It returns the JSON and throws on an error. For the CMS's own endpoints the message is in the error's `detail`; for yours, see "Error answers" below. |
| `registerScreen({ path, label, icon?, component })` | Adds a route inside the admin's layout and an item in the sidebar, after "Media". |
| `registerFieldEditor(typeApiId, fieldPath, def)` | Since version 2. Replaces the editor of one field of one content type (below). |
| `components` | Since version 2. `EntryForm`, the form for a list of fields, and `RepeaterField`, the default editor of a [list of records](/basics/records), to use inside your own editor. |
| `records` | Since version 2. Helpers for records: `emptyRecord` makes a new one, `recordToRequest` turns one into what the API expects, `recordSummary` gives a few words for a heading, `newRecordId` an id. |

- **Refused paths.** A path that starts with a slash, that another screen has, or that matches one of the admin's own
  routes (`media`, `types/anything`; case doesn't matter) is not added, and the browser's console says so.
- **A broken bundle doesn't take the admin down.** A file that can't be loaded, or a script that throws, is reported in
  the console, and the app goes on without it.
- **These components** can be used by name in your templates, with no import: `UTable`, `UCard`, `UBadge`, `UButton`,
  `UAlert` and, since version 2, `UModal`, `UDropdownMenu`, `UFormField`, `UInput`, `USelect` and `UIcon`
  ([Nuxt UI](https://ui.nuxt.com)'s).
- **Ship your own stylesheet for anything else.** The admin's Tailwind classes are not part of the interface: a class
  works only if the admin happens to use it itself. A `<style scoped>` in your component is enough; Vite writes it to
  `plugin.css`.
- **The server side** is an ordinary `@RestController` of yours, a class that answers requests
  ([Controller](/reference/spring#controller-service-repository)), under `/cms/api/admin/...`. The CMS's security, a
  list of filters that each request passes first
  ([`SecurityFilterChain`](/reference/spring#securityfilterchain-and-order)), covers every URL there, so it needs a
  logged-in admin without a word from you.
- **Error answers.** The CMS's error handler covers only the CMS's own controllers. What yours throw becomes Spring
  Boot's default error JSON (`timestamp`, `status`, `error`, `path`), which has **no `detail`**, so the error that
  `api()` throws then holds only the HTTP status text ("Not Found") there. To give a message, answer with a
  [`ProblemDetail`](/reference/spring#problemdetail), a standard JSON error body, yourself, from an
  [`@ExceptionHandler`](/reference/spring#exceptionhandler) method in your controller: Spring calls it when another
  method of that controller throws the exception it names, and sends what it returns.

### An editor for one field

The admin draws each field with the editor of its kind. `registerFieldEditor` replaces that for
one field, for example to add something to the list of an author's links. `LinksEditor.vue` is a component of your own:

```ts
import LinksEditor from './LinksEditor.vue'

window.AquilaAdmin.registerFieldEditor('author', 'links', {
  component: LinksEditor,
  empty: () => [],                     // the value for a new item
})
```

```vue
<script setup lang="ts">
import type { FieldEditorProps, RecordValue } from '../plugin-api'

const props = defineProps<FieldEditorProps<RecordValue[]>>()
const emit = defineEmits<{ 'update:modelValue': [value: RecordValue[]] }>()
const { RepeaterField } = window.AquilaAdmin.components
</script>

<template>
  <div>
    <p>{{ modelValue.length }} links. The first one is shown beside the name.</p>
    <RepeaterField v-bind="props" @update:model-value="emit('update:modelValue', $event)" />
  </div>
</template>
```

- **The path** is the field's name or, for a field inside records, the names on the way to it: `sections.links` is the
  `links` field of every record in `sections`, and the list around it keeps the default editor. It names no record
  class; in a mixed list the editor reads that from `record._type`. A path that matches no field does nothing, without a
  message. A second editor for the same field is refused, and the console says so.
- **An editor reports a change** by emitting `update:modelValue` with the whole new value. It never changes a prop.
- **It declares all of these props**, also those it has no use for. Vue writes an undeclared one into the page as an
  HTML attribute.

| Prop | What it is |
|---|---|
| `field` | The field's description: `key`, `label`, `type`, `required`, `options` and so on. |
| `modelValue` | The value, in the shape the admin API gives (media and links as objects). |
| `error` | The message about the field itself. The form already shows it. |
| `errors` | The messages about something inside the value, by path: `[1].url`. The editor shows these. |
| `records` | The type's record classes, by name. |
| `form` | The current values of the whole item, also inside a record, for an editor that depends on another field. Read-only. |
| `record` | The record the field is in, with its `_type` and `_id`; absent at the top level. Read-only. |

- **Wrapping `RepeaterField`:** hand it your own props, and pass its `update:modelValue` on as your own, as above.
  Without that, nothing the user does in the list reaches the form. It finds the editors registered inside its records
  by itself.
- **Drawing the records yourself**, with `EntryForm` for the fields of each: give `EntryForm` your `records` and `form`,
  the record as both `modelValue` and `record`, and the content type and path you registered for as `typeApiId` and
  `path`. Give `emptyRecord` the same two, `emptyRecord(type, { typeApiId: 'post', path: 'sections' })`. Without them
  nothing fails, but the editors registered for fields inside those records are passed over: the form draws the default
  ones, and a new record gets the default empty values. `EntryFormProps` in `plugin-api.d.ts` describes all its props.
  The others are:
  - `fields`, the `fields` of the record's class (`records[record._type]`), and `sections`, which of them to show and in
    what order: `[{ label: null, keys: ['label', 'url'] }]`;
  - `errors` and `nested`, the messages. Without them the form shows none. Your own `errors` prop covers the whole list,
    so split it per record: `[1].url` belongs to the second record, whose form gets `errors: { url: '...' }`. What lies
    deeper goes in `nested`, by field and then by the rest of the path: `[1].links[0].url` becomes `nested: { links: {
    '[0].url': '...' } }`. A key that is only `[1]` is about the record itself, and you show that one.
- **`toRequest`** in the definition converts the value for the API when the item is saved. Leave it out when your editor
  keeps the shape it was given: the conversion of the field's kind is then used (media and links to ids, at every
  depth).
- **Keep a record with `_unknown`** in the list exactly as it is, or leave it out to remove it. The server could not
  read it ([When the class no longer fits the data](/basics/records#when-the-class-no-longer-fits-the-data)), and keeps
  the stored one only if nothing in it has changed. Don't count on it to notice an accidental change:
  - without a `_reason` the class is gone, and a changed record is refused;
  - with a `_reason` a changed record is read as an ordinary one. If every value now fits, it is accepted, and values
    that the class has no field for are dropped; if not, it is refused with the usual messages. So your editor can
    repair such a record on purpose.

### The build

The build is Vite's library mode. A working `vite.config.ts` is in [`admin/` in the `aquila-page`
repository](https://github.com/Aquila-Dev-HQ/aquila-page/tree/v0.1.0/admin). The file needs the Vue plugin,
`plugins: [vue()]` from `@vitejs/plugin-vue`, without which Vite cannot compile your `.vue` files. The block below shows
the other essentials:

```ts
build: {
  outDir: '../target/classes/META-INF/resources/cms/admin/plugins/my-module',
  emptyOutDir: true,
  lib: {
    entry: 'src/main.ts',
    formats: ['iife'],                  // one classic script, wrapped in a function
    name: 'MyModuleAdmin',
    fileName: () => 'plugin.js',
    cssFileName: 'plugin',
  },
  rolldownOptions: {
    external: ['vue'],                  // leave Vue out ...
    output: { globals: { vue: 'AquilaAdmin.vue' } },   // ... and use the admin's
  },
},
```

- **Types.**
  [`aquila-cms/admin/plugin-api.d.ts`](https://github.com/Aquila-Dev-HQ/aquila-cms/blob/v0.1.0/aquila-cms/admin/plugin-api.d.ts),
  in the platform's repository, describes `window.AquilaAdmin`. A module outside that repository copies the file into its
  own project, for example next to `src/`, and lists the copy in the `include` of its `tsconfig.json`. Copy it again when
  `version` changes. `aquila-page` does exactly this.
- **Maven** builds it in the `generate-resources` phase (see `pom.xml` in the `aquila-page` repository), so before any
  test starts the application, which would otherwise stop at the missing script.
- **Keep the source outside the platform's `aquila-cms/admin`.** Inside it, the admin's Tailwind build would see your
  classes and generate them, and they would seem to work.

## A select whose choices come from code: `@CmsField(options = ...)` {#a-select-whose-choices-come-from-code-cmsfield-options}

An enum is [the simple way to a dropdown](/basics/fields#field-types-validation-and-the-capability-columns). When the
choices are only known at run time, as the template files of the pages module are, keep the field a `String` and name a
bean that lists them. The field, in one of your content types, with its getter and setter as usual (import
`CountryOptions` too if it is in another package):

```java
import dev.aquilacms.cms.content.CmsField;
import jakarta.persistence.Column;

@CmsField(options = CountryOptions.class)
@Column(length = 2)
private String country;                              // the row stores the key, "NL"
```

The bean implements `CmsOptions`, and `@Component` on the class is enough to make it a bean ([Bean,
injection](/reference/spring#bean-injection)):

```java
package com.example.mysite;

import dev.aquilacms.cms.content.CmsOptions;
import java.util.LinkedHashMap;
import java.util.Map;
import org.springframework.stereotype.Component;

@Component
public class CountryOptions implements CmsOptions {
    @Override
    public Map<String, String> options() {           // value to label, in display order
        Map<String, String> countries = new LinkedHashMap<>();
        countries.put("NL", "Netherlands");
        countries.put("BE", "Belgium");
        return countries;
    }
}
```

- **Any site can use this**, not only a module. In a module, list the class in the auto-configuration's `@Import`, which
  makes a bean of each class it names ([`@Import` list](/reference/spring#import-list-in-the-auto-configuration)),
  because Spring does not search a module's package for `@Component` classes
  ([`@ComponentScan`](/reference/spring#componentscan)).
- **The list is asked for on every request** and never cached, so it may change while the site runs. Use a
  `LinkedHashMap`: `Map.of` has no order.
- **The labels are yours**: the messages file is not consulted.
- **The server checks the value** and answers "must be one of: NL, BE" on the field. It checks on save and on
  publish, so an item whose stored value has left the list needs another value first. **Unpublish doesn't check it**, so
  such an item can always be taken offline.
- **Declare exactly one bean of the class** (or mark one `@Primary`, the one Spring picks when several fit). Startup
  checks it.

The startup errors are in [Startup errors](/further/startup-errors#content-types-and-fields).

Next: [Events](/modules/events).
