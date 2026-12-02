package com.picturepov.api.user;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.test.util.ReflectionTestUtils;

import java.time.Instant;
import java.util.List;
import java.util.Set;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class AdminUserServiceTest {

    @Mock UserRepository userRepository;
    @Mock CognitoAdminGroupClient adminGroup;
    @InjectMocks AdminUserService sut;

    @Test
    void eachUserIsMarkedAdministratorOnlyWhenInTheCognitoAdminsGroup() {
        // Arrange
        User ana = user("ana@example.com", "2026-11-02T10:00:00Z");
        User beto = user("beto@example.com", "2026-11-01T10:00:00Z");
        when(userRepository.findByEmailContainingIgnoreCase(eq(""), any(Pageable.class)))
                .thenAnswer(call -> new PageImpl<>(List.of(ana, beto), call.getArgument(1), 2));
        when(adminGroup.adminIds()).thenReturn(Set.of(ana.getId()));

        // Act
        AdminUserPage page = sut.listUsers(null, 0, 20);

        // Assert
        assertThat(page.items()).containsExactly(
                new AdminUserResponse(ana.getId(), "ana@example.com", Instant.parse("2026-11-02T10:00:00Z"), true),
                new AdminUserResponse(beto.getId(), "beto@example.com", Instant.parse("2026-11-01T10:00:00Z"), false));
    }

    @Test
    void asksForTheRequestedPageNewestAccountFirst() {
        // Arrange
        when(userRepository.findByEmailContainingIgnoreCase(eq(""), any(Pageable.class)))
                .thenAnswer(call -> new PageImpl<>(List.of(), call.getArgument(1), 11));

        // Act
        AdminUserPage page = sut.listUsers("  ", 2, 5);

        // Assert
        assertThat(page).isEqualTo(new AdminUserPage(List.of(), 2, 5, 11, 3));
        verify(userRepository).findByEmailContainingIgnoreCase("",
                PageRequest.of(2, 5, Sort.by(Sort.Order.desc("createdAt"), Sort.Order.desc("id"))));
    }

    @Test
    void searchesByTheTrimmedEmailText() {
        // Arrange
        when(userRepository.findByEmailContainingIgnoreCase(eq("Oscar"), any(Pageable.class)))
                .thenAnswer(call -> new PageImpl<>(List.of(), call.getArgument(1), 0));

        // Act
        AdminUserPage page = sut.listUsers(" Oscar ", 0, 20);

        // Assert
        assertThat(page.totalItems()).isZero();
    }

    private static User user(String email, String createdAt) {
        User user = new User(UUID.randomUUID(), email);
        ReflectionTestUtils.setField(user, "createdAt", Instant.parse(createdAt));
        return user;
    }
}
