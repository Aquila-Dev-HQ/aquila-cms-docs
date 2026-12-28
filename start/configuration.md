# Configuration

Here you change the settings of a site, such as its name and the admin's login, and set a new admin password.

The settings are in the site's `src/main/resources/application.yml`, Spring Boot's configuration file. Spring binds the
`aquila.cms.*` keys onto a typed class (`AquilaCmsProperties`;
[`@ConfigurationProperties`](/reference/spring#configurationproperties) is how Spring reads settings into a Java
object), so a value of the wrong type stops the startup. A misspelt key is ignored, so check the spelling when a setting
seems to have no effect. Restart the site after a change.

## Where a setting goes in the file

In `application.yml` the parts of a name are nested by indentation: `aquila.cms.site-name` is `site-name` under `cms`
under `aquila`. A key appears only once in its place, and a second `spring:` or `aquila:` stops the startup. So put new
settings under the `spring:` and `aquila:` that are already there, and change a setting that the file has where it is.

## The settings you change first

Only the password hash is required, and a site made with `aquila new` has it already.

| Property | Default | Meaning |
|---|---|---|
| `aquila.cms.site-name` | `CMS` | Shown in the admin header. |
| `aquila.cms.admin.username` | `admin` | The one CMS admin account. |
| `aquila.cms.admin.password-hash` | none (**required**) | bcrypt hash, with the `{bcrypt}` prefix. Never a plain password. |
| `aquila.cms.media.storage-path` | `./data/cms-media` | Folder where uploaded files are stored on disk. |

In the file, under the `aquila:` that is [already there](#where-a-setting-goes-in-the-file):

```yaml
aquila:
  cms:
    site-name: My Portfolio
    admin:
      username: admin
      password-hash: "{bcrypt}$2a$10$..."   # a placeholder: keep the hash your file already has
    media:
      storage-path: ./data/cms-media
```

Every other property of Aquila is on [Properties](/reference/properties). The port is a setting of Spring Boot: see
[Another port](/start/installation#another-port).

## The admin password

Only a hash of the password is stored. In a site made with `aquila new`, make a new one, with your password in place of
`new-password`:

```sh
./mvnw -q compile org.codehaus.mojo:exec-maven-plugin:3.6.2:java -Dexec.mainClass=dev.aquilacms.cms.tools.HashPassword -Dexec.args="new-password"
```

It prints a line that begins with `{bcrypt}`. Put the whole line at `aquila.cms.admin.password-hash` in
`application.yml`, between double quotes (it contains `$` and `{`), and restart the site. For a password with spaces,
put single quotes around it inside the double ones: `-Dexec.args="'new pass word'"`. Use no `$`, quotes or backslashes
in a password given this way: the shell and Maven would change them. The command may stay in your shell's history.

### Other ways to make the hash

Aquila CMS has a small program for it, `HashPassword`. Run it on any classpath that contains `aquila-cms` and
`spring-security-crypto`, for example your site's:

```sh
java -cp <classpath> dev.aquilacms.cms.tools.HashPassword 'my-password'
# {bcrypt}$2a$10$....
```

Or use Apache's `htpasswd`, adding the `{bcrypt}` prefix yourself:

```sh
echo "{bcrypt}$(htpasswd -bnBC 10 "" 'my-password' | tr -d ':\n')"
```

The [`example-site`](https://github.com/Aquila-Dev-HQ/aquila-cms/tree/v0.1.0/example-site) of the platform's repository
ships the hash of `admin`/`admin`: demo only, never reuse it.

### Before you publish the site's code {#before-you-publish-the-sites-code}

Before you push the site to a public repository, take the hash out of `application.yml`: whoever has it can try
passwords against it on a computer of their own, as many as they like. Delete the `password-hash` line and set the
environment variable `AQUILA_CMS_ADMIN_PASSWORDHASH` to the hash instead, in single quotes because it contains `$`.
From then on the site starts only where that variable is set; `./mvnw package` still passes without it. If the hash is
in an earlier commit, it is public too, so change the password.

Next: [Content types](/basics/content-types).
