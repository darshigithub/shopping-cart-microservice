package com.shoppingcart.cart.repository;
import com.shoppingcart.cart.entity.CartLine; import java.util.*; import org.springframework.data.jpa.repository.JpaRepository;
public interface CartLineRepository extends JpaRepository<CartLine,Long>{ List<CartLine> findByOwnerIdOrderByProductId(String ownerId); Optional<CartLine> findByOwnerIdAndProductId(String ownerId,Long productId); void deleteByOwnerIdAndProductId(String ownerId,Long productId); void deleteByOwnerId(String ownerId); }
