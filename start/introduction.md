# Introduction

After this page you can tell whether Aquila CMS suits your site: what it is, what you get with it, what you need to
know, and what version 0.1.0 does not do yet.

## What Aquila CMS is

Aquila CMS is a headless content management system (it serves content through a JSON API) that a Java website, built
with Spring Boot, adds as one dependency. Spring Boot is a framework for Java applications, which starts the web server
and connects your code to it; a dependency is a library that a project names in its build file. An Aquila CMS site has
an admin at `/cms/admin/` in which its content is edited.

## What you get

- **The admin**, a screen in the browser with a login, to edit the items of your content types, and a media library for
  uploaded files.
- **The public API**, which serves your content as JSON.
- **Content types written as Java classes.** A content type is an ordinary JPA entity in your site's own code (a
  [JPA entity](/reference/spring#jpa-entity-entity) is a class that is mapped to a table). You write the class, you write
  the SQL migration for its table (a file of SQL that is run once, when the site starts), and a few annotations tell the
  CMS what to show. See [Content types](/basics/content-types).
- **The pages module**, `aquila-page`, which you add if you want it: pages with their own URLs, drawn from templates you
  write. See [Pages](/pages/overview).
- **The design system module**, `aquila-design`, which you add if you want it: design values in Sass that your site's
  build compiles into a stylesheet, and an admin screen for editing them during development. See
  [Design system](/design/overview).
- **The components module**, `aquila-components`, which you add if you want it: sixteen ready-made blocks for the pages
  module, styled from the values of the design system module. See [Components](/components/overview).

## What you need to know

You need to know Java. You need not know Spring Boot: a Spring idea is explained where you meet it, and
[Spring concepts used](/reference/spring) collects them.

What your machine needs is on [Installation](/start/installation).

## What 0.1.0 does not do yet

- Support for Windows, and a trial on macOS (see [Systems](/start/installation#systems)).
- Commands that write code (such as a new content type), and one that adds a module to a site that already exists (the
  site's `README.md` says how to do that by hand).
- A single Aquila version that picks matching versions of every module.
- Restarting the site when a file changes.
- A front end for a new site.
- A tool option that adds a module other than `page`, and Gradle: a site is a Maven project.
- A documented way to give a template the address of a picture that belongs to your own type.
- A page per item of a type.

Next: [Installation](/start/installation).
