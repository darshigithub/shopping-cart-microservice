package com.shoppingcart.user.controller;

import com.shoppingcart.user.dto.UpdateUserRequest;
import com.shoppingcart.user.dto.UserResponse;
import com.shoppingcart.user.service.UserAuthorization;
import com.shoppingcart.user.service.UserService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/users")
@SecurityRequirement(name = "bearerAuth")
public class UserController {

    private final UserService userService;
    private final UserAuthorization authorization;

    public UserController(UserService userService, UserAuthorization authorization) {
        this.userService = userService;
        this.authorization = authorization;
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get a profile as its owner or an administrator")
    public UserResponse getById(@PathVariable Long id, Authentication authentication) {
        authorization.requireSelfOrAdmin(id, authentication);
        return userService.getById(id);
    }

    @PutMapping("/{id}")
    @Operation(summary = "Update a profile as its owner or an administrator")
    public UserResponse update(
            @PathVariable Long id,
            @Valid @RequestBody UpdateUserRequest request,
            Authentication authentication) {
        authorization.requireSelfOrAdmin(id, authentication);
        return userService.update(id, request);
    }

    @GetMapping
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "List users (ADMIN only)")
    public List<UserResponse> listUsers() {
        return userService.listUsers();
    }
}
