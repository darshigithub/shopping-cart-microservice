package com.shoppingcart.inventory.entity;

import jakarta.persistence.*;
import java.time.Instant;

@Entity @Table(name="inventory_items", uniqueConstraints=@UniqueConstraint(name="uk_inventory_product",columnNames="product_id"))
public class InventoryItem {
 @Id @GeneratedValue(strategy=GenerationType.IDENTITY) private Long id;
 @Column(name="product_id",nullable=false) private Long productId;
 @Column(name="available_quantity",nullable=false) private int availableQuantity;
 @Column(name="reserved_quantity",nullable=false) private int reservedQuantity;
 @Version private long version;
 @Column(name="updated_at",nullable=false) private Instant updatedAt;
 protected InventoryItem(){}
 public InventoryItem(Long productId,int quantity){this.productId=productId;this.availableQuantity=quantity;}
 @PrePersist @PreUpdate void timestamp(){updatedAt=Instant.now();}
 public void reserve(int quantity){if(quantity<1||availableQuantity<quantity)throw new IllegalStateException("Insufficient stock");availableQuantity-=quantity;reservedQuantity+=quantity;}
 public void confirm(int quantity){if(reservedQuantity<quantity)throw new IllegalStateException("Reservation is inconsistent");reservedQuantity-=quantity;}
 public void release(int quantity){if(reservedQuantity<quantity)throw new IllegalStateException("Reservation is inconsistent");reservedQuantity-=quantity;availableQuantity+=quantity;}
 public void restock(int quantity){if(quantity<1)throw new IllegalArgumentException("Restock quantity must be positive");availableQuantity+=quantity;}
 public Long getProductId(){return productId;} public int getAvailableQuantity(){return availableQuantity;} public int getReservedQuantity(){return reservedQuantity;} public long getVersion(){return version;}
}
