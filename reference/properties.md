# Properties

Here you find every property of Aquila CMS, with its default and what it does. You set them in your site's
`src/main/resources/application.yml`, Spring Boot's configuration file; [Configuration](/start/configuration) shows the
ones you change first.

| Property | Default | Meaning |
|---|---|---|
| `aquila.cms.enabled` | `true` | Set `false` to switch the CMS off (no CMS endpoints, no CMS tables touched). **Your site's security then needs care**: see [Limits](/further/limits#aquila-cms-enabled-false-and-host-security). **So does any entity of your site that references `MediaAsset`**: with the CMS off its package is not scanned and startup fails ([Limits](/further/limits#aquila-cms-enabled-false-and-mediaasset)). |
| `aquila.cms.site-name` | `CMS` | Shown in the admin header; returned by `GET /cms/api/admin/config`. |
| `aquila.cms.admin.username` | `admin` | The one CMS admin account. |
| `aquila.cms.admin.password-hash` | none (**required**) | bcrypt hash, with the `{bcrypt}` prefix. Never a plain password. |
| `aquila.cms.media.storage-path` | `./data/cms-media` | Folder where uploaded files are stored on disk. |
| `aquila.cms.media.max-upload-size` | `10MB` | Largest upload; bigger ones get a 413 problem response. |
| `aquila.cms.public-base-url` | none | Base URL used to build absolute media URLs in the public API (if unset, root-relative `/cms/media/...` URLs are returned). |
| `aquila.cms.cors.allowed-origins` | empty (CORS off) | Origins allowed to make cross-origin GET reads of the public API (`/cms/api/content`, `/cms/api/types`, `/cms/media`). Admin endpoints never get CORS. |
| `aquila.page.enabled` | `true` | Only with the `aquila-page` module: set `false` to switch pages off (see [Switching it off](/pages/overview#switching-it-off)). It is off as well when `aquila.cms.enabled` is `false`. |
| `aquila.design.editor.enabled` | `false` | Only with the `aquila-design` module: `true` switches on the [Design screen](/design/screen), which writes into your site's code. For a developer's machine only ([Switch on the Design screen](/design/overview#switch-on-the-design-screen)). |
| `aquila.design.editor.site-directory` | empty | Only with the `aquila-design` module: the source folder of the site that the Design screen writes to. A relative path, or none, starts at the folder the application runs in. |
| `aquila.components.enabled` | `true` | Only with the `aquila-components` module: set `false` to have none of its blocks (see [Switching it off](/components/overview#switching-it-off)). |
| `aquila.components.variants.<block>.<key>` | none | Only with the `aquila-components` module: the label of a [variant](/components/variants#add-a-variant) of your own, or another label for one that the module ships. `<block>` is the block's stored name, such as `aq-hero`. |

Next: [API reference](/reference/api).
