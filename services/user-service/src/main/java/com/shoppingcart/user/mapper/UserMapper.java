package com.shoppingcart.user.mapper;

import com.shoppingcart.user.dto.UserResponse;
import com.shoppingcart.user.entity.Role;
import com.shoppingcart.user.entity.UserAccount;
import java.util.LinkedHashSet;
import java.util.stream.Collectors;

public final class UserMapper {

    private UserMapper() {
    }

    public static UserResponse toResponse(UserAccount user) {
        LinkedHashSet<String> roles = user.getRoles().stream()
                .map(Role::name)
                .sorted()
                .collect(Collectors.toCollection(LinkedHashSet::new));
        return new UserResponse(
                user.getId(),
                user.getName(),
                user.getEmail(),
                user.getMobile(),
                user.getAddress(),
                user.getPostalCode(),
                roles,
                user.getCreatedAt(),
                user.getUpdatedAt());
    }
}
