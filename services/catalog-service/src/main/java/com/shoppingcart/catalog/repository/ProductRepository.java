package com.shoppingcart.catalog.repository;

import com.shoppingcart.catalog.entity.Product;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface ProductRepository extends JpaRepository<Product, Long> {
    boolean existsByName(String name);

    List<Product> findAllByCategoryIgnoreCaseOrderByNameAsc(String category);

    @Query("""
            select p from Product p
            where lower(p.name) like lower(concat('%', :query, '%'))
               or lower(p.description) like lower(concat('%', :query, '%'))
               or lower(p.category) like lower(concat('%', :query, '%'))
            order by p.name asc
            """)
    List<Product> search(@Param("query") String query);

    @Query("select distinct p.category from Product p order by p.category")
    List<String> findDistinctCategories();
}
