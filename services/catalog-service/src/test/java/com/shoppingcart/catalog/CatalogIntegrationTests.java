package com.shoppingcart.catalog;

import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.jwt;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.shoppingcart.catalog.repository.ProductRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.MediaType;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.test.web.servlet.MockMvc;

@SpringBootTest(properties = {
    "spring.datasource.url=jdbc:h2:mem:catalogdb;MODE=MySQL;DATABASE_TO_LOWER=TRUE;DB_CLOSE_DELAY=-1",
    "spring.datasource.driver-class-name=org.h2.Driver",
    "spring.jpa.hibernate.ddl-auto=create-drop",
    "app.seed.enabled=false",
    "app.jwt.secret=test-jwt-secret-that-is-at-least-thirty-two-bytes-long",
    "app.jwt.issuer=shopping-cart-test"
})
@AutoConfigureMockMvc
class CatalogIntegrationTests {
    @Autowired MockMvc mockMvc;
    @Autowired ProductRepository repository;

    @BeforeEach
    void reset() { repository.deleteAll(); }

    @Test
    void publicCatalogSupportsCreateBrowseSearchUpdateAndDeleteForAdmins() throws Exception {
        String body = """
                {"name":"Atlas Laptop","category":"laptop","description":"A durable work laptop","price":59999.50,"imageUrl":"https://example.test/atlas.png"}
                """;
        long id = tools.jackson.databind.json.JsonMapper.builder().build().readTree(mockMvc.perform(post("/api/products")
                        .with(jwt().authorities(new SimpleGrantedAuthority("ROLE_ADMIN")))
                        .contentType(MediaType.APPLICATION_JSON).content(body))
                .andExpect(status().isCreated()).andExpect(jsonPath("$.category").value("laptop"))
                .andReturn().getResponse().getContentAsByteArray()).get("id").asLong();

        mockMvc.perform(get("/api/products")).andExpect(status().isOk()).andExpect(jsonPath("$[0].id").value(id));
        mockMvc.perform(get("/api/products").param("query", "durable")).andExpect(status().isOk()).andExpect(jsonPath("$[0].name").value("Atlas Laptop"));
        mockMvc.perform(get("/api/categories")).andExpect(status().isOk()).andExpect(jsonPath("$[0]").value("laptop"));
        mockMvc.perform(put("/api/products/{id}", id).with(jwt().authorities(new SimpleGrantedAuthority("ROLE_ADMIN")))
                        .contentType(MediaType.APPLICATION_JSON).content(body.replace("59999.50", "54999.00")))
                .andExpect(status().isOk()).andExpect(jsonPath("$.price").value(54999.00));
        mockMvc.perform(delete("/api/products/{id}", id).with(jwt().authorities(new SimpleGrantedAuthority("ROLE_ADMIN"))))
                .andExpect(status().isNoContent());
    }

    @Test
    void customersCannotMutateProductsAndMissingProductsAreStructured() throws Exception {
        mockMvc.perform(post("/api/products").with(jwt().authorities(new SimpleGrantedAuthority("ROLE_CUSTOMER")))
                        .contentType(MediaType.APPLICATION_JSON).content("""
                                {"name":"Restricted Product","category":"test","description":"Valid request used to verify authorization","price":10.00,"imageUrl":"https://example.test/product.png"}
                                """))
                .andExpect(status().isForbidden());
        mockMvc.perform(get("/api/products/999")).andExpect(status().isNotFound())
                .andExpect(jsonPath("$.error").value("NOT_FOUND"));
    }
}
