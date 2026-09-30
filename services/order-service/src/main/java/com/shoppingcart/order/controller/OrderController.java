package com.shoppingcart.order.controller;

import com.shoppingcart.order.dto.OrderDtos.*;
import com.shoppingcart.order.service.OrderService;
import jakarta.validation.Valid;
import java.util.*;
import org.springframework.http.*;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/orders")
public class OrderController {
    private final OrderService service;

    public OrderController(OrderService s) {
        service = s;
    }

    @PostMapping("/checkout")
    public ResponseEntity<Response> checkout(@Valid @RequestBody CheckoutRequest r, @AuthenticationPrincipal Jwt jwt,
            @RequestHeader("Authorization") String auth) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(service.checkout(jwt.getSubject(), jwt.getClaimAsString("email"), auth, r.paymentMethod()));
    }

    @GetMapping
    public List<Response> mine(@AuthenticationPrincipal Jwt jwt) {
        return service.mine(jwt.getSubject());
    }

    @PostMapping("/{id}/cancel")
    public Response cancel(@PathVariable UUID id, @AuthenticationPrincipal Jwt jwt) { return service.cancel(jwt.getSubject(), id); }

    @GetMapping("/admin")
    @PreAuthorize("hasRole('ADMIN')")
    public List<Response> all() { return service.all(); }

    @PostMapping("/{id}/ship")
    @PreAuthorize("hasRole('ADMIN')")
    public Response ship(@PathVariable UUID id) { return service.ship(id); }

    @PostMapping("/{id}/deliver")
    @PreAuthorize("hasRole('ADMIN')")
    public Response deliver(@PathVariable UUID id) { return service.deliver(id); }
}
