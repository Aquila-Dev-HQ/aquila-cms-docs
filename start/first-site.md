# Your first site

Here you build a small site with news articles: you write the content type, edit articles in the admin, read them as
JSON, list them on a page and put a picture on that page. Allow about an hour.

You need the `aquila` tool ([install it](/start/installation#install-the-tool)) on a system it supports
([Systems](/start/installation#systems)). You need to know Java, but not Spring Boot or Maven. Do the steps in order:
each stage ends with a check, so that you know it worked before you go on.

## Create the site

If you made `my-site` on the [Installation](/start/installation#create-a-site-and-run-it) page, stop that site with
Ctrl-C and delete its folder first, because the tool does not write into a folder that has files in it. Or stop it and
use another name here; "The paths" below says what else changes then.

In a folder of your choice:

```sh
aquila new my-site --with page
```

`--with page` adds the pages module, which you need from [List them on a page](#list-them-on-a-page) on. The tool asks
for the admin's password. Choose one of at least 8 characters and remember it. Then start the site:

```sh
cd my-site
aquila run
```

The first start takes a few minutes. The site is ready when the tool says `my-site is running`. A line above that says
"Using generated security password": that is not the admin's password, which is the one you just chose.

- **If port 8080 is taken**, use [another port](/start/installation#another-port): give `--port` every time you type
  `aquila run`, and put your port in place of 8080 in every address on this page. Nothing else changes: no file you
  write here has the port in it.
- **To restart the site**, which you do three times below, press Ctrl-C in its terminal and type `aquila run` again. A
  change to a file has no effect until then. The admin then asks you to log in again.
- **Open a second terminal** for the other commands, because the site keeps the first one busy.
- **The paths** below start in the folder `my-site`. If you gave the site another name, its Java package and the folder
  of that package are different too: use yours in place of `com.example.mysite` and `com/example/mysite`.

**Check.** Open `http://localhost:8080/cms/admin/` and log in with the username `admin` and your password. The sidebar
has Pages, Templates and Media, and no articles yet. In 0.1.0 its icons are blank, and so are most of those in the
toolbar above a text, which you meet later. That is a known fault, so go by the labels.

## Define an article

A content type is a Java class, and each article will be an object of it. You write three files: the class, its table
and its labels. (The site's own `README.md` has the same example. Do it once.)

**The class.** Make `src/main/java/com/example/mysite/Article.java`:

```java
package com.example.mysite;

import dev.aquilacms.cms.content.CmsField;
import dev.aquilacms.cms.content.CmsFieldType;
import dev.aquilacms.cms.content.CmsType;
import dev.aquilacms.cms.content.Publication;
import dev.aquilacms.cms.content.Publishable;
import dev.aquilacms.core.Model;
import jakarta.persistence.Column;
import jakarta.persistence.Embedded;
import jakarta.persistence.Entity;
import jakarta.persistence.Table;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

@Entity
@Table(name = "article")
@CmsType(apiId = "article")
public class Article extends Model implements Publishable {

    @CmsField(title = true)
    @NotBlank
    @Size(max = 200)
    private String title;

    @CmsField(type = CmsFieldType.RICH_TEXT)
    @Size(max = 20000)
    @Column(length = 20000)
    private String body;

    @Embedded
    private Publication publication = new Publication();

    public String getTitle() {
        return title;
    }

    public void setTitle(String title) {
        this.title = title;
    }

    public String getBody() {
        return body;
    }

    public void setBody(String body) {
        this.body = body;
    }

    @Override
    public Publication getPublication() {
        return publication;
    }
}
```

- `@Entity` says that the class is mapped to a table: each object is a row, and each field a column ([JPA
  entity](/reference/spring#jpa-entity-entity)). `@Table` gives the table's name. `Model` adds the id and the created
  and updated dates.
- `@CmsType` puts the class in the admin, and `@CmsField` puts a field in its form. Such a field needs a public getter
  and a public setter. Exactly one field is the title.
- `@NotBlank` and `@Size` are rules for a value, checked on every save ([Bean
  Validation](/reference/spring#bean-validation-notblank-size-validator)).
- `@Column(length = 20000)` gives the length of the column in the table, here the same as the `@Size` of the text
  ([Text length limits](/basics/fields#field-types-validation-and-the-capability-columns)).
- `Publishable` gives an article a draft and a published state, and a slug, which is its name in addresses. The values
  are kept in `publication`. `@Embedded` means that the fields of that object are columns of the article's own table
  ([`@Embedded`](/reference/spring#mappedsuperclass-embeddable-embedded)).

**The table.** Make `src/main/resources/db/migration/V1__article.sql`, with two underscores after `V1`:

```sql
create table article (
    id bigint generated by default as identity primary key,
    created_at timestamp(6) with time zone not null,
    updated_at timestamp(6) with time zone not null,
    title varchar(200),
    body varchar(20000),
    -- These three belong to Publishable.
    slug varchar(100),
    status varchar(16) not null,
    published_at timestamp(6) with time zone,
    constraint uq_article_slug unique (slug)
);
```

This is a migration. Flyway, a library in the site, runs each such file once, when the site next starts, and remembers
that it did ([Flyway](/reference/spring#flyway)). So never edit one that has run: put the next change in a new file,
such as `V2__article_summary.sql`.

**The labels.** Make `src/main/resources/messages.properties`:

```properties
Article=Article
Article.plural=Articles
Article.body=Text
Article.body.help=The article itself
```

Spring looks up texts in this file by their key ([`MessageSource`](/reference/spring#messagesource)), and the admin
shows them. A label you leave out is made from the name in the class: `title` becomes "Title".

**Check.** Restart the site. While it starts, a line of its output ends with this:

```text
Migrating schema "PUBLIC" to version "1 - article"
```

Reload the admin. The sidebar has Articles, and the list behind it says "Nothing found".

If the site does not start, compare the class with the SQL file: at every start, the site checks that the two agree.
If the mistake is in the SQL file and Flyway has run it already, there is nothing to lose yet: stop the site, correct
the file, delete the folder `data`, which holds the database, and start the site again.

## Write articles in the admin

You are the editor now.

1. Choose Articles, then New.
2. Type the title `We are open` and the text `Come in and say hello.`
3. Press Save. This makes a draft, which only the admin shows. The Slug beside the form is now `we-are-open`, made from
   the title.
4. Press Publish, beside the form. Now everybody can read the article.

Do the same for a second article, with the title `New opening hours` and the text `From Monday we open at eight.`

**Check.** Choose Articles again. The list has both, each with the status Published.

## Read them from the API

Everything you publish can be read as JSON, without a login. The address ends in the `apiId` of the class. Type this in
your second terminal, or open the address in a browser:

```sh
curl -s http://localhost:8080/cms/api/content/article
```

**Check.** Both articles are there, the last one published first. The answer is one long line, laid out here; your dates
are different:

```json
{
  "items": [
    {
      "id": 2,
      "slug": "new-opening-hours",
      "publishedAt": "2026-12-28T12:04:06.393499Z",
      "updatedAt": "2026-12-28T12:04:06.393679Z",
      "data": {
        "title": "New opening hours",
        "body": "<p>From Monday we open at eight.</p>"
      }
    },
    {
      "id": 1,
      "slug": "we-are-open",
      "publishedAt": "2026-12-28T12:04:06.364290Z",
      "updatedAt": "2026-12-28T12:04:06.364690Z",
      "data": {
        "title": "We are open",
        "body": "<p>Come in and say hello.</p>"
      }
    }
  ],
  "total": 2
}
```

`data` has the fields that you marked with `@CmsField`. The text is HTML, because its type is `RICH_TEXT`.

One article is at its slug, and the answer is that item alone:

```sh
curl -s http://localhost:8080/cms/api/content/article/we-are-open
```

A program elsewhere, such as an app, reads your content this way. Your own Java code does not need the API, as you see
next.

## List them on a page

The pages module draws pages on the server, with files that you write. You write three: one that fetches the articles,
one that hands them to the page, and one that draws them.

**The repository.** Make `src/main/java/com/example/mysite/ArticleRepository.java`:

```java
package com.example.mysite;

import dev.aquilacms.cms.content.PublicationStatus;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ArticleRepository extends JpaRepository<Article, Long> {

    List<Article> findByPublicationStatusOrderByPublicationPublishedAtDesc(PublicationStatus status);
}
```

A repository is how your code reads a table. The two types in `JpaRepository<Article, Long>` are the class whose table
it reads and the type of that class's id. You write only the interface: Spring makes the class, and works out the
query from the method's name ([Spring Data repository](/reference/spring#spring-data-repository-interface)). This name
says: find by the `status` in `publication`, and order by the `publishedAt` in `publication`, newest first. Your own
queries see drafts too, so ask for the published articles, as here.

**The page controller.** Make `src/main/java/com/example/mysite/ArticleListData.java`:

```java
package com.example.mysite;

import dev.aquilacms.cms.content.PublicationStatus;
import dev.aquilacms.page.AbstractPage;
import dev.aquilacms.page.template.AquilaPageController;
import org.springframework.stereotype.Component;
import org.springframework.ui.Model;

@Component
public class ArticleListData extends AquilaPageController {

    private final ArticleRepository articles;

    public ArticleListData(ArticleRepository articles) {
        this.articles = articles;
    }

    @Override
    public void prepare(AbstractPage page, Model model) {
        model.addAttribute("articles",
                articles.findByPublicationStatusOrderByPublicationPublishedAtDesc(PublicationStatus.PUBLISHED));
    }
}
```

- `@Component` tells Spring to create one object of this class and keep it. Such an object is a bean. The constructor
  asks for an `ArticleRepository`, and Spring passes it in, which is called constructor injection ([Bean,
  injection](/reference/spring#bean-injection)). You never write `new ArticleListData(...)`.
- Spring finds the class by itself because it is in the package of `Application.java`
  ([`@SpringBootApplication`](/reference/spring#springbootapplication)).
- `prepare` runs before each drawing of a page whose template has this class as its Controller, which you choose in the
  admin below. The model holds the named values that the page can use
  ([Model](/reference/spring#model)). This is Spring's `Model`; the one that `Article` extends is Aquila's.

**The template file.** Make `src/main/resources/templates/pages/articles.html`:

```html
<!DOCTYPE html>
<html lang="en" xmlns:th="http://www.thymeleaf.org">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title th:text="${page.title}">Page title</title>
  <style>
    body { max-width: 42rem; margin: 0 auto; padding: 2rem 1rem; font: 1rem/1.6 system-ui, sans-serif; }
    img { max-width: 100%; height: auto; }
  </style>
</head>
<body>
  <h1 th:text="${page.title}">Page title</h1>
  <aquila:slot name="content"/>
  <article th:each="article : ${articles}">
    <h2 th:text="${article.title}">Article title</h2>
    <div th:utext="${article.body}">Article text</div>
  </article>
</body>
</html>
```

This is a Thymeleaf template: an HTML file that the server fills in, following the attributes that begin with `th:`
([Thymeleaf](/reference/spring#thymeleaf)).

- `${page.title}` is the page's title: the pages module puts the page itself in the model, as `page` ([What the file
  gets](/pages/templates#what-the-file-gets)).
- `${articles}` is the value that `prepare` put in the model, and `th:each` repeats its element for every article in it.
- `th:text` writes a value as plain text, in place of the sample text in the file. `th:utext` writes it as HTML. That is
  right for the article's text, because the CMS removes unsafe HTML from a rich text at every save. Do not use it for
  text that has not been cleaned.
- `<aquila:slot name="content"/>` is a place for blocks, the pieces that an editor adds to a page. You use it in the
  next stage; until then it writes nothing.

**In the admin.** Restart the site and reload the admin. First give the file a name that editors can choose:

1. Choose Templates, then New.
2. Type the name `Article list`.
3. For File, choose `pages/articles`. A hint says that the file has a slot "content" with no slot set up here. Leave it
   for now.
4. For Controller, choose Article List Data. That is your class, its name written in words.
5. Press Save. A template has no draft: it is in use at once.

Then make the page:

1. Choose Pages, then New.
2. Type the title `News`, and for Template choose Article list.
3. Press Save, then Publish.

**Check.** The page's address is its slug, `/news`. Open `http://localhost:8080/news` in a browser, or type:

```sh
curl -s http://localhost:8080/news
```

The body of the HTML has the title and text of both articles:

```html
  <h1>News</h1>
  <article>
    <h2>New opening hours</h2>
    <div><p>From Monday we open at eight.</p></div>
  </article>
  <article>
    <h2>We are open</h2>
    <div><p>Come in and say hello.</p></div>
  </article>
```

An article you publish from now on is on the page the next time somebody opens it.

## Add a picture

An editor builds a page from blocks. You write a block that shows a picture, allow it in the slot, and place one on the
page.

**The block.** Make `src/main/java/com/example/mysite/PictureBlock.java`:

```java
package com.example.mysite;

import dev.aquilacms.cms.content.CmsField;
import dev.aquilacms.cms.content.MediaRef;
import dev.aquilacms.page.block.AquilaPageBlock;
import jakarta.validation.constraints.Size;

public class PictureBlock extends AquilaPageBlock {

    @CmsField
    private MediaRef image;

    @CmsField
    @Size(max = 200)
    private String caption;

    public MediaRef getImage() {
        return image;
    }

    public void setImage(MediaRef image) {
        this.image = image;
    }

    public String getCaption() {
        return caption;
    }

    public void setCaption(String caption) {
        this.caption = caption;
    }
}
```

A block has fields like a content type, but it is neither an entity nor a bean: it is stored inside its page, so it
needs no migration. `MediaRef` says which file of the media library was chosen.

**Its view.** Make the folder `blocks` in `templates`, and in it `src/main/resources/templates/blocks/picture.html`. It
is a piece of HTML, not a whole document:

```html
<figure th:if="${block.image}">
  <img th:src="${block.image.url}" th:alt="${block.image.altText}">
  <figcaption th:text="${block.caption}">Caption</figcaption>
</figure>
```

The file's name comes from the class: `PictureBlock` is drawn by `picture.html`. `block` holds the values of the block,
and `th:if` leaves the element out when no picture was chosen.

**In the admin.** Restart the site and reload the admin. First upload a picture of your own, a JPEG or PNG of at most 10
MB:

1. Choose Media, and drop the file on "Drop files here or click to upload", or click there to choose it.
2. Click the picture. In the panel that opens, type an Alt text, which says what is in the picture for people who can't
   see it. It is saved when you leave the field. Close the panel.

Then allow the block in the slot:

1. Choose Templates, then Article list.
2. Under Slots, press Add, and type the key `content`. It is the name in the template file, so the hint goes away.
3. In that slot, under "Blocks allowed in this slot", press Add and choose Picture.
4. Press Save.

Then put a picture on the page:

1. Choose Pages, then News.
2. Under the heading `content`, which is the slot, press "Add block" and choose Picture.
3. Under Image, press "Choose…", click your picture and press Select. Type the caption `Our shop`, then press "Save
   block".
4. Press Save. The page is published already, so this keeps the change as a draft: visitors still see the old page.
5. Press Publish. Now they see the new one.

**Check.** Reload `http://localhost:8080/news`: the picture is above the articles. In the terminal, this shows its line
of the HTML:

```sh
curl -s http://localhost:8080/news | grep '<img'
```

```html
  <img src="/cms/media/1/shop-front.png" alt="The front of our shop">
```

Your file name and alt text are different. The CMS serves the file at the address in `src`. To see that it does, ask for
it, with your own address; the answer is `200`:

```sh
curl -s -o /dev/null -w '%{http_code}\n' http://localhost:8080/cms/media/1/shop-front.png
```

---

You now have a content type of your own, an admin to edit it in, a JSON API, and a page that shows it. Two things that
you may want next are not in 0.1.0:

- **A picture that belongs to an article.** An article can have a picture field, but there is no documented way to give
  a template that picture's address. That is why the picture here is in a block.
- **A page for each article.** One page can list all articles, as `/news` does, but an article has no page of its own.

Both are on the list of [what 0.1.0 does not do yet](/start/introduction#what-0-1-0-does-not-do-yet).

To add fields to your article, read [Content types](/basics/content-types) and [Fields](/basics/fields). For more pages,
read [Templates](/pages/templates) and [Blocks](/pages/blocks).

Next: [What a site contains](/start/site-layout).
