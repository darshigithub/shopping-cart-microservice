package com.shoppingcart.cart.client;
import org.springframework.beans.factory.annotation.Value; import org.springframework.stereotype.Component; import org.springframework.web.client.RestClient;
@Component public class InventoryClient { private final RestClient client; public InventoryClient(@Value("${app.inventory-url}") String url){client=RestClient.builder().baseUrl(url).build();} public Stock get(Long id){return client.get().uri("/api/inventory/{id}",id).retrieve().body(Stock.class);} public record Stock(Long productId,int availableQuantity,int reservedQuantity){} }
