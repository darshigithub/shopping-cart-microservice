package com.shoppingcart.payment.service;

import java.math.BigDecimal;
import java.util.UUID;
import org.springframework.stereotype.Component;

@Component
public class MockPaymentProcessor {
    private static final BigDecimal FAILURE_AMOUNT = new BigDecimal("99999.99");
    public Result process(BigDecimal amount) {
        if (FAILURE_AMOUNT.compareTo(amount) == 0) return new Result(false, null, "Mock processor declined the test amount");
        return new Result(true, "TXN-" + UUID.randomUUID().toString().replace("-", "").substring(0, 18).toUpperCase(), null);
    }
    public record Result(boolean success, String transactionReference, String failureReason) { }
}
