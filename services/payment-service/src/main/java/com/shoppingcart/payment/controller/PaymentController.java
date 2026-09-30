package com.shoppingcart.payment.controller;

import com.shoppingcart.payment.dto.PaymentDtos;
import com.shoppingcart.payment.service.PaymentService;
import jakarta.validation.Valid;
import java.util.UUID;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/payments")
public class PaymentController {
    private final PaymentService service;
    public PaymentController(PaymentService service) { this.service = service; }
    @PostMapping @ResponseStatus(HttpStatus.CREATED)
    public PaymentDtos.Response create(@Valid @RequestBody PaymentDtos.CreateRequest request, @AuthenticationPrincipal Jwt jwt) { requireOwner(request.userId(), jwt); return service.create(request); }
    @GetMapping("/{paymentId}") public PaymentDtos.Response get(@PathVariable String paymentId, @AuthenticationPrincipal Jwt jwt) { PaymentDtos.Response response = service.byPaymentId(paymentId); requireOwner(response.userId(), jwt); return response; }
    @GetMapping("/order/{orderId}") public PaymentDtos.Response byOrder(@PathVariable UUID orderId, @AuthenticationPrincipal Jwt jwt) { PaymentDtos.Response response = service.byOrderId(orderId); requireOwner(response.userId(), jwt); return response; }
    private void requireOwner(String userId, Jwt jwt) { if (!userId.equals(jwt.getSubject()) && !isAdmin(jwt)) throw new AccessDeniedException("Payment belongs to another user"); }
    private boolean isAdmin(Jwt jwt) { Object roles = jwt.getClaim("roles"); return roles instanceof java.util.Collection<?> values && values.stream().anyMatch("ROLE_ADMIN"::equals); }
}
