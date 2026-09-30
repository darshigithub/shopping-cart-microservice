package com.shoppingcart.user.service;

import com.shoppingcart.user.dto.UpdateUserRequest;
import com.shoppingcart.user.dto.UserResponse;
import com.shoppingcart.user.entity.UserAccount;
import com.shoppingcart.user.exception.ResourceNotFoundException;
import com.shoppingcart.user.mapper.UserMapper;
import com.shoppingcart.user.repository.UserAccountRepository;
import java.util.List;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class UserService {

    private final UserAccountRepository repository;

    public UserService(UserAccountRepository repository) {
        this.repository = repository;
    }

    @Transactional(readOnly = true)
    public UserResponse getById(Long id) {
        return UserMapper.toResponse(requireUser(id));
    }

    @Transactional(readOnly = true)
    public List<UserResponse> listUsers() {
        return repository.findAll(Sort.by(Sort.Direction.ASC, "id")).stream()
                .map(UserMapper::toResponse)
                .toList();
    }

    @Transactional
    public UserResponse update(Long id, UpdateUserRequest request) {
        UserAccount user = requireUser(id);
        user.updateProfile(
                request.name().trim(),
                request.mobile().trim(),
                request.address().trim(),
                request.postalCode().trim());
        return UserMapper.toResponse(user);
    }

    private UserAccount requireUser(Long id) {
        return repository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("User not found: " + id));
    }
}
