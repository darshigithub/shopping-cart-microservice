package com.shoppingcart.user.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public record UpdateUserRequest(
        @NotBlank @Size(max = 120) String name,
        @NotBlank @Pattern(regexp = "^[0-9+() -]{7,32}$", message = "must be a valid phone number") String mobile,
        @NotBlank @Size(max = 500) String address,
        @NotBlank @Pattern(regexp = "^[A-Za-z0-9 -]{3,20}$", message = "must be a valid postal code") String postalCode) {
}
