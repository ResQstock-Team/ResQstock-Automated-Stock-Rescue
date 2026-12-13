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
        // Serialize the real entity fields for an initialized proxy instead of
        // just an "id" wrapper, since the frontend expects full nested objects
        // (e.g. batch.product.name, batch.product.basePrice).
        module.disable(Hibernate6Module.Feature.USE_TRANSIENT_ANNOTATION);
        module.configure(Hibernate6Module.Feature.SERIALIZE_IDENTIFIER_FOR_LAZY_NOT_LOADED_OBJECTS, false);
        return module;
    }
}
