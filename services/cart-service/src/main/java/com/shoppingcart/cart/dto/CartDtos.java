package com.shoppingcart.cart.dto;
import jakarta.validation.constraints.*; import java.math.BigDecimal; import java.util.*;
public final class CartDtos { private CartDtos(){} public record QuantityRequest(@Min(1) int quantity){} public record CartItemResponse(Long productId,String name,String category,String imageUrl,BigDecimal unitPrice,int quantity,BigDecimal lineTotal,int availableQuantity){} public record CartResponse(List<CartItemResponse> items,BigDecimal total,int itemCount){} }
