package com.inventory.engine.config;

import com.fasterxml.jackson.datatype.hibernate6.Hibernate6Module;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

/**
 * Registers Hibernate6Module so Jackson can serialize entities that carry
 * lazy-loaded associations (e.g. ProductBatch.product) without throwing
 * InvalidDefinitionException on the ByteBuddy proxy class.
 *
 * By default this module serializes an *uninitialized* lazy association as
 * null instead of forcing a DB hit during JSON serialization (FORCE_LAZY_LOADING
 * is left disabled), which is the right behavior for this project since we
 * always want product/batch/user details to actually be populated whenever
 * we return them from a controller.
 */
@Configuration
public class JacksonConfig {

    @Bean
    public Hibernate6Module hibernate6Module() {
        Hibernate6Module module = new Hibernate6Module();
        module.disable(Hibernate6Module.Feature.USE_TRANSIENT_ANNOTATION);
        // Load lazy associations (batch, user, product, ngoUser) during JSON
        // serialization instead of sending them as null.
        module.enable(Hibernate6Module.Feature.FORCE_LAZY_LOADING);
        return module;
    }
}
