package com.shoppingcart.user.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public record RegisterRequest(
        @NotBlank @Size(max = 120) String name,
        @NotBlank @Email @Size(max = 191) String email,
        @NotBlank @Size(min = 8, max = 72) String password,
        @NotBlank @Pattern(regexp = "^[0-9+() -]{7,32}$", message = "must be a valid phone number") String mobile,
        @NotBlank @Size(max = 500) String address,
        @NotBlank @Pattern(regexp = "^[A-Za-z0-9 -]{3,20}$", message = "must be a valid postal code") String postalCode) {
}
