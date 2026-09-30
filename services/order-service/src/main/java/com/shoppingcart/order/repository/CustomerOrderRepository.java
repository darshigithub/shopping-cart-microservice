package com.shoppingcart.order.repository;

import com.shoppingcart.order.entity.CustomerOrder;
import java.util.*;
import org.springframework.data.jpa.repository.JpaRepository;

public interface CustomerOrderRepository extends JpaRepository<CustomerOrder, UUID> {
    List<CustomerOrder> findByOwnerIdOrderByCreatedAtDesc(String ownerId);
}
