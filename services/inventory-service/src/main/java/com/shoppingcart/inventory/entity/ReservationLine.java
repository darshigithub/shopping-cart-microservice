package com.shoppingcart.inventory.entity;
import jakarta.persistence.*;
@Embeddable public class ReservationLine { @Column(name="product_id",nullable=false) private Long productId; @Column(nullable=false) private int quantity; protected ReservationLine(){} public ReservationLine(Long productId,int quantity){this.productId=productId;this.quantity=quantity;} public Long getProductId(){return productId;} public int getQuantity(){return quantity;} }
