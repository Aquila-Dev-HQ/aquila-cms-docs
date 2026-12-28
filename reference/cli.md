# The `aquila` command

Here you find what each command of the `aquila` tool does, its options and its exit codes. To get the tool, see
[Install the tool](/start/installation#install-the-tool).

```text
Usage: aquila [-hV] [--debug] [COMMAND]
Creates and runs Aquila CMS sites.
      --debug     Show the stack trace if the tool itself fails.
  -h, --help      Show this help message and exit.
  -V, --version   Print version information and exit.
Commands:
  new   Create a site in a new folder.
  run   Run the site in this folder.
  help  Display help information about the specified command.
```

`aquila help new` and `aquila help run` show the options of a command, as `aquila new --help` and `aquila run --help`
do.

## `aquila new` {#aquila-new}

```text
Usage: aquila new [-h] [--debug] [--admin-user=<user>]
                  [--aquila-version=<version>] [--package=<package>]
                  [--password=<password>] [--with=<module>]... <name>
Create a site in a new folder.
      <name>                The site's name and folder: lower-case letters,
                              digits and hyphens, such as my-site.
      --admin-user=<user>   The user name to log in to the admin with. Default:
                              admin.
      --aquila-version=<version>
                            Build the site on another version of Aquila CMS
                              than the usual one.
      --debug               Show the stack trace if the tool itself fails.
  -h, --help                Show this help.
      --package=<package>   The Java package of the site's classes. Default:
                              com.example.<name without hyphens>.
      --password=<password> The admin's password, at least 8 characters, for
                              scripts. Without it you are asked for one, which
                              keeps it out of your shell's history.
      --with=<module>       Also add this module; may be given more than once.
                              Known: page.
```

It creates the folder `<name>` in the current folder and asks for the admin's password, twice, without showing it
([Create a site and run it](/start/installation#create-a-site-and-run-it) shows this).

- **The name** starts with a letter, has only lower-case letters, digits and hyphens, does not end with a hyphen or
  have two in a row, and is at most 50 characters. `my-site` is shown in the admin as "My Site".
- **The package.** If the name without hyphens is a reserved word in Java (`new`, `class`, …), give `--package`.
- **The password** has at least 8 characters and at most 72 bytes (a letter such as `é` counts as two or more). You
  get three tries to type the same one twice. With `--password` you are not asked; write it
  `--password=<password>`, with the `=`, if it begins with `-`. When there is no terminal to ask in, as in a script,
  `--password` is required. Only a hash of the password is stored.
- **The folder** must not exist yet, or be empty. If something is wrong, nothing is created; if writing the site fails
  half-way, what was written is removed.
- It does not run `git init`. The site has a `.gitignore`.

## `aquila run` {#aquila-run}

```text
Usage: aquila run [-h] [--debug] [--port=<n>]
Run the site in this folder.
      --debug      Show the stack trace if the tool itself fails.
  -h, --help       Show this help.
      --port=<n>   The port to run on. Default: the one in the site's
                     application.yml, or else 8080.
```

Run it in a site's folder, or any folder below it. It starts the site with the site's own Maven Wrapper
(`./mvnw spring-boot:run`), so you see Maven's and the site's output as it is. When the site answers, the tool says so
and gives the addresses of the site and of its admin. Ctrl-C stops the site and the tool.

Where the tool takes the port from, and what it says when the port is taken, is under
[Another port](/start/installation#another-port).

**"Using generated security password".** Spring Boot prints this line, with a random password, while the site starts.
It is **not** the admin's password, and Aquila does not use it. Log in with the password you chose.

**Do not end the tool with `kill -9`.** It then has no chance to stop the site, which goes on running and keeps its
port. Find the site's process (on Linux, `ss -ltnp` shows which one holds the port) and end it.

## Exit codes and errors

| Code | Meaning |
|---|---|
| 0 | It worked. For `aquila run`: you stopped the site |
| 1 | A fault in the tool itself. Add `--debug` to see the stack trace |
| 2 | A mistake in what you typed or where you typed it; the message says which |

When the site ends by itself or does not start, `aquila run` exits with the site's exit code (which may also be 1 or 2),
and the reason is in the lines above. If the last line says that Maven could not get the Aquila packages, see
[Maven could not get the Aquila packages](/start/installation#maven-could-not-get-the-aquila-packages).

Next: [Properties](/reference/properties).
