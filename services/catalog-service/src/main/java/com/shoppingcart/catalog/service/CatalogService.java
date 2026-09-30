package com.shoppingcart.catalog.service;

import com.shoppingcart.catalog.dto.ProductRequest;
import com.shoppingcart.catalog.dto.ProductResponse;
import com.shoppingcart.catalog.entity.Product;
import com.shoppingcart.catalog.exception.ResourceNotFoundException;
import com.shoppingcart.catalog.repository.ProductRepository;
import java.math.RoundingMode;
import java.util.Comparator;
import java.util.List;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class CatalogService {
    private final ProductRepository repository;

    public CatalogService(ProductRepository repository) {
        this.repository = repository;
    }

    @Transactional(readOnly = true)
    public List<ProductResponse> list(String category, String query) {
        if (query != null && !query.isBlank())
            return repository.search(query.trim()).stream().map(CatalogService::toResponse).toList();
        if (category != null && !category.isBlank())
            return repository.findAllByCategoryIgnoreCaseOrderByNameAsc(category.trim()).stream()
                    .map(CatalogService::toResponse).toList();
        return repository.findAll().stream()
                .sorted(Comparator.comparing(Product::getName, String.CASE_INSENSITIVE_ORDER))
                .map(CatalogService::toResponse).toList();
    }

    @Transactional(readOnly = true)
    public ProductResponse get(Long id) {
        return toResponse(findProduct(id));
    }

    @Transactional(readOnly = true)
    public List<String> categories() {
        return repository.findDistinctCategories();
    }

    @Transactional
    public ProductResponse create(ProductRequest request) {
        return toResponse(repository.saveAndFlush(
                new Product(request.name().trim(), request.category().trim(), request.description().trim(),
                        request.price().setScale(2, RoundingMode.HALF_UP), request.imageUrl().trim())));
    }

    @Transactional
    public ProductResponse update(Long id, ProductRequest request) {
        Product product = findProduct(id);
        product.update(request.name().trim(), request.category().trim(), request.description().trim(),
                request.price().setScale(2, RoundingMode.HALF_UP), request.imageUrl().trim());
        return toResponse(repository.saveAndFlush(product));
    }

    @Transactional
    public void delete(Long id) {
        repository.delete(findProduct(id));
    }

    private Product findProduct(Long id) {
        return repository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Product %d was not found".formatted(id)));
    }

    private static ProductResponse toResponse(Product product) {
        return new ProductResponse(product.getId(), product.getName(), product.getCategory(), product.getDescription(),
                product.getPrice(), product.getImageUrl(), product.getCreatedAt(), product.getUpdatedAt());
    }
}
