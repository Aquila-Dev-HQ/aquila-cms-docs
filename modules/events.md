# Events

After this page you can run code of your own when an item goes live, and keep a rule that spans several items.

## Reacting when an item goes live: `ItemPublished` {#reacting-when-an-item-goes-live-itempublished}

The CMS announces each publish with a Spring event: an object that Spring passes to every bean method that listens for
its type ([Application events](/reference/spring#application-events)). A bean is an object that Spring creates and
keeps, here because of `@Component` ([Bean, injection](/reference/spring#bean-injection)). `BlogPost` is the type from
[Content types](/basics/content-types#a-first-type):

```java
package com.example.mysite;

import dev.aquilacms.cms.items.ItemPublished;
import org.springframework.context.event.EventListener;
import org.springframework.stereotype.Component;

@Component
public class PublishLog {

    @EventListener                                   // called because the parameter is an ItemPublished
    public void published(ItemPublished event) {
        if (event.entity() instanceof BlogPost post) {
            // event.type() is the content type, post is the entity as it is now live
        }
    }
}
```

In a site, `@Component` is enough. A module lists its listener in the `@Import` of its
[auto-configuration](/modules/overview#the-auto-configuration), the class that Spring Boot loads from its jar to declare
the module's beans ([Starter + auto-configuration](/reference/spring#starter-auto-configuration)). `@Import` makes a
bean of each class it names ([`@Import` list](/reference/spring#import-list-in-the-auto-configuration)). The listing is
needed because Spring does not search a module's package for `@Component` classes
([`@ComponentScan`](/reference/spring#componentscan)).

- **When:** a draft goes live, or an unpublished edit of a published item is applied by Publish. Publishing an item with
  nothing to publish announces nothing, and neither does saving, unpublishing, trashing or restoring.
- **It runs inside the publishing transaction**, before the publish is committed. A transaction is a group of database
  changes that are saved together or not at all ([`@Transactional`](/reference/spring#transactional)). What the listener
  writes is saved together with the publish, and if it throws, the publish is undone. So don't send mail from it: the
  publish may still fail. For that, use Spring's
  [`@TransactionalEventListener`](/reference/spring#application-events), which waits for the commit.
- **Changing an entity in it**, an object of a class mapped to a table ([JPA
  entity](/reference/spring#jpa-entity-entity)), needs no `save()`, the method with
  which a [repository](/reference/spring#spring-data-repository-interface) stores an object: Hibernate, the library that
  does that mapping, writes a changed entity at the end of the transaction. The CMS's own checks (the choices of a
  select, for example) no longer run on such a change. Hibernate's do: it validates the whole changed entity against the
  rules on its fields ([Bean Validation](/reference/spring#bean-validation-notblank-size-validator)), and an old row
  that breaks a rule stops the publish. `aquila-page`'s `HomePageKeeper`, which keeps [one home
  page](/pages/urls#the-home-page), uses an `UPDATE` statement for the other pages for that reason.

## A rule that spans items

A rule that spans items ("only one page may be the home page") has to reach unpublished edits too, or publishing an old
edit later brings the old value back. `RevisionService.setInPending(type, field, value, itemIds)` does that.
`RevisionService` is a bean of the CMS, in `dev.aquilacms.cms.items`, which your listener takes as a constructor
parameter. In this line, `revisions` is that bean and `idsOfTheOtherPages` stands for the ids that your code collected:

```java
revisions.setInPending(event.type(), "homePage", false, idsOfTheOtherPages);
```

- **Change the live rows first.** An edit that afterwards no longer differs from its live row is deleted, so the item
  doesn't show "unpublished changes" that aren't there.
- **Only the given items' edits** are touched, and only if they hold the field. Items without an unpublished edit are
  skipped.
- **For simple fields only.** It doesn't validate the value and doesn't update the "used by" records, so don't use it
  for media, links, rich text or lists of records.

Next: [The `aquila` command](/reference/cli).
