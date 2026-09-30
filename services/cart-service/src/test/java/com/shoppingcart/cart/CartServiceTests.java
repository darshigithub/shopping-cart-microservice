package com.shoppingcart.cart;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.mockito.Mockito.when;

import com.shoppingcart.cart.client.InventoryClient;
import com.shoppingcart.cart.client.ProductClient;
import com.shoppingcart.cart.entity.CartLine;
import com.shoppingcart.cart.repository.CartLineRepository;
import com.shoppingcart.cart.service.CartService;
import java.math.BigDecimal;
import java.util.List;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

@ExtendWith(MockitoExtension.class)
class CartServiceTests {

    @Mock CartLineRepository lines;
    @Mock ProductClient products;
    @Mock InventoryClient inventory;

    private CartService service;

    @BeforeEach
    void setUp() {
        service = new CartService(lines, products, inventory);
    }

    @Test
    void viewUsesCurrentCatalogPricesAndCalculatesLineAndCartTotals() {
        when(lines.findByOwnerIdOrderByProductId("customer-1")).thenReturn(List.of(
                new CartLine("customer-1", 1L, 2),
                new CartLine("customer-1", 2L, 3)));
        when(products.get(1L)).thenReturn(new ProductClient.Product(
                1L, "First", "test", "", new BigDecimal("5.25"), "/first.png"));
        when(products.get(2L)).thenReturn(new ProductClient.Product(
                2L, "Second", "test", "", new BigDecimal("5.00"), "/second.png"));
        when(inventory.get(1L)).thenReturn(new InventoryClient.Stock(1L, 8, 0));
        when(inventory.get(2L)).thenReturn(new InventoryClient.Stock(2L, 4, 1));

        var cart = service.view("customer-1");

        assertEquals(5, cart.itemCount());
        assertEquals(new BigDecimal("25.50"), cart.total());
        assertEquals(new BigDecimal("10.50"), cart.items().get(0).lineTotal());
        assertEquals(4, cart.items().get(1).availableQuantity());
    }
}
