package com.shoppingcart.payment.service;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

import com.shoppingcart.payment.dto.PaymentDtos;
import com.shoppingcart.payment.entity.Payment;
import com.shoppingcart.payment.entity.PaymentMethod;
import com.shoppingcart.payment.event.PaymentEvent;
import com.shoppingcart.payment.repository.PaymentRepository;
import java.math.BigDecimal;
import java.util.Optional;
import java.util.UUID;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.*;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.context.ApplicationEventPublisher;

@ExtendWith(MockitoExtension.class)
class PaymentServiceTests {
    @Mock PaymentRepository repository;
    @Mock ApplicationEventPublisher events;
    @Captor ArgumentCaptor<PaymentEvent> event;

    @Test
    void createsSuccessfulPaymentAndPublishesSucceededEvent() {
        PaymentService service = service(); UUID orderId = UUID.randomUUID();
        when(repository.findByOrderId(orderId)).thenReturn(Optional.empty());
        when(repository.save(any(Payment.class))).thenAnswer(invocation -> invocation.getArgument(0));

        PaymentDtos.Response response = service.create(request(orderId, "2499.00"));

        assertEquals("SUCCESS", response.status().name());
        assertNotNull(response.transactionReference());
        verify(events).publishEvent(event.capture());
        assertEquals("PaymentSucceeded", event.getValue().eventType());
        assertEquals(orderId, event.getValue().orderId());
    }

    @Test
    void returnsFailedPaymentForDocumentedTestAmountAndPublishesFailedEvent() {
        PaymentService service = service(); UUID orderId = UUID.randomUUID();
        when(repository.findByOrderId(orderId)).thenReturn(Optional.empty());
        when(repository.save(any(Payment.class))).thenAnswer(invocation -> invocation.getArgument(0));

        PaymentDtos.Response response = service.create(request(orderId, "99999.99"));

        assertEquals("FAILED", response.status().name());
        assertNull(response.transactionReference());
        assertTrue(response.failureReason().contains("Mock processor"));
        verify(events).publishEvent(event.capture());
        assertEquals("PaymentFailed", event.getValue().eventType());
    }

    @Test
    void looksUpPaymentByPaymentIdAndOrderId() {
        PaymentService service = service(); UUID orderId = UUID.randomUUID();
        Payment payment = new Payment(orderId, "customer-1", new BigDecimal("10.00"), "INR", PaymentMethod.COD);
        payment.succeed("TXN-ONE");
        when(repository.findByPaymentId("PAY-ONE")).thenReturn(Optional.of(payment));
        when(repository.findByOrderId(orderId)).thenReturn(Optional.of(payment));
        assertEquals(orderId, service.byPaymentId("PAY-ONE").orderId());
        assertEquals("SUCCESS", service.byOrderId(orderId).status().name());
    }

    private PaymentService service() { return new PaymentService(repository, new MockPaymentProcessor(), events); }
    private PaymentDtos.CreateRequest request(UUID orderId, String amount) { return new PaymentDtos.CreateRequest(orderId, "customer-1", new BigDecimal(amount), "inr", PaymentMethod.UPI); }
}
