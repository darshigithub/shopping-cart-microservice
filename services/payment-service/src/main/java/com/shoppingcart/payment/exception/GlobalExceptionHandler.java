package com.shoppingcart.payment.exception;

import com.shoppingcart.payment.service.PaymentService.PaymentNotFoundException;
import java.time.Instant;
import org.springframework.http.*;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.*;

@RestControllerAdvice
public class GlobalExceptionHandler {
    record ApiError(Instant timestamp, int status, String message) { }
    @ExceptionHandler(PaymentNotFoundException.class) ResponseEntity<ApiError> missing(PaymentNotFoundException ex) { return error(HttpStatus.NOT_FOUND, ex.getMessage()); }
    @ExceptionHandler(MethodArgumentNotValidException.class) ResponseEntity<ApiError> invalid(MethodArgumentNotValidException ex) { return error(HttpStatus.BAD_REQUEST, "Invalid payment request"); }
    @ExceptionHandler(IllegalArgumentException.class) ResponseEntity<ApiError> badRequest(IllegalArgumentException ex) { return error(HttpStatus.BAD_REQUEST, ex.getMessage()); }
    private ResponseEntity<ApiError> error(HttpStatus status, String message) { return ResponseEntity.status(status).body(new ApiError(Instant.now(), status.value(), message)); }
}
