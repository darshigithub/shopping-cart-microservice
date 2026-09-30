package com.shoppingcart.payment.repository;
import com.shoppingcart.payment.entity.Payment;
import java.util.*;
import org.springframework.data.jpa.repository.JpaRepository;
public interface PaymentRepository extends JpaRepository<Payment, UUID> { Optional<Payment> findByPaymentId(String paymentId); Optional<Payment> findByOrderId(UUID orderId); }
