# Overview

After this page you know what a module is and what the CMS offers one, and you can write the class that switches yours
on.

A module is a jar that builds on the CMS, and that a site adds as a dependency. It lives in a repository of its own
and builds against the platform's release: its `pom.xml` names `aquila-cms-parent` as its parent with an empty
`<relativePath/>`, so Maven takes the parent from Maven Central, or from `~/.m2` when it is a version you built
yourself with `mvn install` in the platform's repository
([`aquila-cms`](https://github.com/Aquila-Dev-HQ/aquila-cms)). The [pages module](/pages/overview), in its own
repository [`aquila-page`](https://github.com/Aquila-Dev-HQ/aquila-page), is a complete one to copy from.

The CMS and `aquila-core`, the library under it, offer five mechanisms. One is replaceable and extendable entities, the
classes mapped to tables ([JPA entity](/reference/spring#jpa-entity-entity)): [Replacing an
entity](/further/replacing-an-entity) and [Extending a type](/further/extending-a-type). The other four are these:

- [Migrations](/modules/migrations): the module makes its own tables.
- [Admin screens and field editors](/modules/admin-plugins): the module adds screens to the admin, and replaces the
  editor of a field.
- [A select whose choices come from
  code](/modules/admin-plugins#a-select-whose-choices-come-from-code-cmsfield-options): for choices that are only known
  at run time.
- [Events](/modules/events): code that runs when an item goes live, and rules that span several items, such as the one
  behind the home page of the pages module.

None of them knows about pages.

## The auto-configuration

A module's entry point is its auto-configuration, a class that declares the module's beans and that Spring Boot loads by
itself when the jar is on the classpath ([Starter + auto-configuration](/reference/spring#starter-auto-configuration)).
A bean is an object that Spring creates and keeps ([Bean, injection](/reference/spring#bean-injection)). Boot finds the
class through a text file in the jar,
`META-INF/spring/org.springframework.boot.autoconfigure.AutoConfiguration.imports`, which holds the class's full name.

In this sample, `ThingController` and `ThingOptions` stand for classes of your own in the same package:

```java
package com.example.mymodule;

import dev.aquilacms.cms.admin.AdminPlugin;
import dev.aquilacms.cms.config.AquilaCmsAutoConfiguration;
import dev.aquilacms.core.migrate.ModuleMigrations;
import org.springframework.boot.autoconfigure.AutoConfiguration;
import org.springframework.boot.autoconfigure.AutoConfigurationPackage;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.boot.autoconfigure.condition.ConditionalOnWebApplication;
import org.springframework.boot.autoconfigure.condition.ConditionalOnWebApplication.Type;
import org.springframework.boot.data.jpa.autoconfigure.DataJpaRepositoriesAutoConfiguration;
import org.springframework.boot.hibernate.autoconfigure.HibernateJpaAutoConfiguration;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Import;

@AutoConfiguration(after = AquilaCmsAutoConfiguration.class,
        before = {HibernateJpaAutoConfiguration.class, DataJpaRepositoriesAutoConfiguration.class})
@ConditionalOnWebApplication(type = Type.SERVLET)
@ConditionalOnProperty(prefix = "aquila.cms", name = "enabled", havingValue = "true", matchIfMissing = true)
@ConditionalOnProperty(prefix = "my.module", name = "enabled", havingValue = "true", matchIfMissing = true)
@AutoConfigurationPackage(basePackages = "com.example.mymodule")   // where the module's entities are
@Import({ThingController.class, ThingOptions.class})               // its beans, listed one by one
public class MyModuleAutoConfiguration {

    @Bean
    static ModuleMigrations myModuleMigrations() { return new ModuleMigrations("my-module"); }   // its migrations

    @Bean
    AdminPlugin myModuleAdminPlugin() { return new AdminPlugin("my-module"); }                   // its admin screens
}
```

A site that adds a module with this class does not start while a file that one of the two beans stands for is missing:
the `.sql` files for its database (see [Migrations](/modules/migrations)), or the `plugin.js` of the admin screens (see
[Admin screens and field editors](/modules/admin-plugins)). Until you have a bean's files, leave that bean out.

`@Bean` on a method makes a bean of what the method returns. The annotations that start with `@Conditional` are
conditions: Boot skips the class when one doesn't hold ([the
conditions](/reference/spring#conditionalonproperty-conditionalonwebapplication)). `@Import` makes a bean of each class
it names ([`@Import` list](/reference/spring#import-list-in-the-auto-configuration)), and `@AutoConfigurationPackage`
adds a package to those in which Spring Boot looks for entities, the classes mapped to tables
([`@AutoConfigurationPackage`](/reference/spring#autoconfigurationpackage)).

- **`before` Hibernate**, the library that maps entities to tables, because the entity package has to be on the list
  before Hibernate reads it.
- **The conditions repeat the CMS's own** (a servlet web application, `aquila.cms.enabled`), because the module's beans
  need the CMS's. The second property is the module's own switch.
- **Give entities a prefixed name** (`@Entity(name = "MyModuleThing")`), so they can't clash with a site's own class.
- **List the record classes of a [mixed list](/basics/records#a-mixed-list)** in a `CmsRecordClasses` bean, because a
  module's package is not scanned for them. Their names are shared with the site's, so pin them with a prefix too:
  `@CmsRecord(name = "my-module-price")`.

Next: [Migrations](/modules/migrations).
