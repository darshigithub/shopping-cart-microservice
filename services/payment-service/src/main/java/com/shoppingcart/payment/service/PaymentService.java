package com.shoppingcart.payment.service;

import com.shoppingcart.payment.dto.PaymentDtos;
import com.shoppingcart.payment.entity.Payment;
import com.shoppingcart.payment.event.PaymentEvent;
import com.shoppingcart.payment.repository.PaymentRepository;
import java.util.Locale;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class PaymentService {
    private final PaymentRepository repository; private final MockPaymentProcessor processor; private final ApplicationEventPublisher events;
    public PaymentService(PaymentRepository repository, MockPaymentProcessor processor, ApplicationEventPublisher events) { this.repository = repository; this.processor = processor; this.events = events; }
    @Transactional
    public PaymentDtos.Response create(PaymentDtos.CreateRequest request) {
        return repository.findByOrderId(request.orderId()).map(this::response).orElseGet(() -> process(request));
    }
    private PaymentDtos.Response process(PaymentDtos.CreateRequest request) {
        Payment payment = new Payment(request.orderId(), request.userId(), request.amount(), request.currency().toUpperCase(Locale.ROOT), request.paymentMethod());
        MockPaymentProcessor.Result result = processor.process(request.amount());
        if (result.success()) payment.succeed(result.transactionReference()); else payment.fail(result.failureReason());
        Payment saved = repository.save(payment);
        events.publishEvent(PaymentEvent.from(saved));
        return response(saved);
    }
    @Transactional(readOnly = true) public PaymentDtos.Response byPaymentId(String paymentId) { return response(repository.findByPaymentId(paymentId).orElseThrow(() -> new PaymentNotFoundException("Payment not found"))); }
    @Transactional(readOnly = true) public PaymentDtos.Response byOrderId(java.util.UUID orderId) { return response(repository.findByOrderId(orderId).orElseThrow(() -> new PaymentNotFoundException("Payment not found for order"))); }
    private PaymentDtos.Response response(Payment p) { return new PaymentDtos.Response(p.getPaymentId(), p.getOrderId(), p.getUserId(), p.getAmount(), p.getCurrency(), p.getPaymentMethod(), p.getStatus(), p.getTransactionReference(), p.getFailureReason(), p.getCreatedAt()); }
    public static class PaymentNotFoundException extends RuntimeException { public PaymentNotFoundException(String message) { super(message); } }
}
