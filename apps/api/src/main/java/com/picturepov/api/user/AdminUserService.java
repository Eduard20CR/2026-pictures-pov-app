package com.picturepov.api.user;

import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;

import java.util.Set;
import java.util.UUID;

/** Every account, read only, for the administrator (RF-ADM-09). */
@Service
class AdminUserService {

    private static final Sort NEWEST_FIRST = Sort.by(Sort.Order.desc("createdAt"), Sort.Order.desc("id"));

    private final UserRepository userRepository;
    private final CognitoAdminGroupClient adminGroup;

    AdminUserService(UserRepository userRepository, CognitoAdminGroupClient adminGroup) {
        this.userRepository = userRepository;
        this.adminGroup = adminGroup;
    }

    /**
     * Newest account first; a blank search lists everyone, otherwise emails containing it, ignoring case.
     * Not transactional: the Cognito call must not hold one of the pool's two connections.
     */
    AdminUserPage listUsers(String email, int page, int size) {
        String search = email == null ? "" : email.trim();
        Set<UUID> adminIds = adminGroup.adminIds();
        return AdminUserPage.from(userRepository.findByEmailContainingIgnoreCase(search, PageRequest.of(page, size, NEWEST_FIRST))
                .map(user -> new AdminUserResponse(user.getId(), user.getEmail(), user.getCreatedAt(), adminIds.contains(user.getId()))));
    }
}
