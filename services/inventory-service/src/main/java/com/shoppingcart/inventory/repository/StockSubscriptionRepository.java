package com.shoppingcart.inventory.repository;
import com.shoppingcart.inventory.entity.StockSubscription; import java.util.*; import org.springframework.data.jpa.repository.JpaRepository;
public interface StockSubscriptionRepository extends JpaRepository<StockSubscription,Long>{ boolean existsByProductIdAndEmail(Long productId,String email); List<StockSubscription> findByProductId(Long productId); void deleteByProductId(Long productId); }
