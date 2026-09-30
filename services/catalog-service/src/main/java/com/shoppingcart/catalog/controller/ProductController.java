package com.shoppingcart.catalog.controller;

import com.shoppingcart.catalog.dto.ProductRequest;
import com.shoppingcart.catalog.dto.ProductResponse;
import com.shoppingcart.catalog.service.CatalogService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import jakarta.validation.Valid;
import java.net.URI;
import java.util.List;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api")
public class ProductController {
    private final CatalogService catalogService;

    public ProductController(CatalogService catalogService) { this.catalogService = catalogService; }

    @GetMapping("/products")
    @Operation(summary = "List products, optionally by category or search query")
    public List<ProductResponse> list(@RequestParam(required = false) String category, @RequestParam(required = false) String query) {
        return catalogService.list(category, query);
    }

    @GetMapping("/products/{id}")
    @Operation(summary = "Get product details")
    public ProductResponse get(@PathVariable Long id) { return catalogService.get(id); }

    @GetMapping("/categories")
    @Operation(summary = "List product categories")
    public List<String> categories() { return catalogService.categories(); }

    @PostMapping("/products")
    @PreAuthorize("hasRole('ADMIN')")
    @SecurityRequirement(name = "bearerAuth")
    @Operation(summary = "Create a product (ADMIN only)")
    public ResponseEntity<ProductResponse> create(@Valid @RequestBody ProductRequest request) {
        ProductResponse created = catalogService.create(request);
        return ResponseEntity.created(URI.create("/api/products/" + created.id())).body(created);
    }

    @PutMapping("/products/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    @SecurityRequirement(name = "bearerAuth")
    @Operation(summary = "Update a product (ADMIN only)")
    public ProductResponse update(@PathVariable Long id, @Valid @RequestBody ProductRequest request) {
        return catalogService.update(id, request);
    }

    @DeleteMapping("/products/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    @SecurityRequirement(name = "bearerAuth")
    @Operation(summary = "Delete a product (ADMIN only)")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        catalogService.delete(id);
        return ResponseEntity.noContent().build();
    }
}
