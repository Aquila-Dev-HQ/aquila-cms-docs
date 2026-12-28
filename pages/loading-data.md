# Loading data

After this page you can load data for a whole page with a page controller, and for one block with its `prepare`.

## Data for the whole page

A page controller loads data for the whole page. It is a Spring bean, an object that Spring creates and keeps, so
`@Component` registers it and the constructor receives what it asks for (constructor injection;
[Bean, injection](/reference/spring#bean-injection)):

```java
package com.example.mysite;

import dev.aquilacms.page.AbstractPage;
import dev.aquilacms.page.template.AquilaPageController;
import org.springframework.stereotype.Component;
import org.springframework.ui.Model;

@Component
public class BlogFooterData extends AquilaPageController {

    private final BlogPostRepository posts;

    public BlogFooterData(BlogPostRepository posts) { this.posts = posts; }

    @Override
    public void prepare(AbstractPage page, Model model) {
        model.addAttribute("latestPosts", posts.findLatest(3));
    }
}
```

`Model` is Spring's `org.springframework.ui.Model`, not Aquila's: the named values that Spring MVC hands to the view,
so `latestPosts` is `${latestPosts}` there ([Model](/reference/spring#model)). `BlogPostRepository` is a repository of
yours, the interface through which your code reads a table
([Spring Data repository](/reference/spring#spring-data-repository-interface)), here for the `BlogPost` of
[Content types](/basics/content-types#a-first-type). `findLatest` stands for a method of it that you write.

- **It runs for the templates that [chose it](/pages/templates#the-template-in-the-admin)** as their Controller, before
  each drawing of a page.
- **The dropdown shows** the class name in words, "Blog Footer Data"; override `name()` for another label.
- **A template stores `blog-footer-data`.** After renaming the class, choose it again on those templates; until then
  their pages are drawn without its data.
- **No two page controllers may share a class name**, even in different packages.

## Data for one block

A block loads its own data by overriding `prepare`:

```java
package com.example.mysite;

import dev.aquilacms.cms.content.CmsField;
import dev.aquilacms.page.block.AquilaPageBlock;
import dev.aquilacms.page.block.BlockContext;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;

public class LatestPostsBlock extends AquilaPageBlock {

    @CmsField @Min(1) @Max(12)
    private int count = 3;

    @Override
    protected void prepare(BlockContext context) {
        context.put("posts", context.bean(BlogPostRepository.class).findLatest(count));
    }
    // getter and setter
}
```

Like every [block](/pages/blocks#writing-a-block) it needs its view file, here
`src/main/resources/templates/blocks/latest-posts.html`.

- **`context.bean(...)`** fetches a Spring bean. A block is made from stored data, so nothing can be injected into it.
  `context.page()` is the page being drawn.
- **`context.put(...)`** gives this block's view a variable. The names `block`, `page` and `pageUrls` are taken; using
  one fails the page.

## The transaction

**Both run in one read-only transaction**, the page controller first and then the blocks in the page's order. They may
query whatever they like, but not save. A transaction is a group of database changes that are saved together or not at
all; a read-only one is for reading ([`@Transactional`](/reference/spring#transactional)).

## Lazy relations

The views are drawn after that transaction has ended. With `spring.jpa.open-in-view=false`, a lazy relation that nothing
has read by then can't be loaded any more, and the page answers 500 (`LazyInitializationException`). A lazy relation is a
link from one entity to another that is read from the database only when first used
([Lazy loading](/reference/spring#lazy-loading-and-open-in-view)). Load it in `prepare`, with a `join fetch` in the query
or with `Hibernate.initialize(post.getAuthor())`. Boot's default is `true`, which keeps the database session open for the
whole request and hides the problem.

Next: [URLs and the home page](/pages/urls).
