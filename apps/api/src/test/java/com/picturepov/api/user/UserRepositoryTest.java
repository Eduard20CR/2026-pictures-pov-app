package com.picturepov.api.user;

import com.picturepov.api.TestData;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.transaction.annotation.Transactional;

import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;

/** The administrator's user search (RF-ADM-09). */
@SpringBootTest
@Transactional
class UserRepositoryTest {

    private static final Sort NEWEST_FIRST = Sort.by(Sort.Order.desc("createdAt"), Sort.Order.desc("id"));

    @Autowired UserRepository sut;
    @Autowired JdbcClient jdbc;

    TestData data;

    @BeforeEach
    void setUp() {
        data = new TestData(jdbc);
        jdbc.sql("DELETE FROM users WHERE email LIKE '%@users-test.example'").update();
    }

    @Test
    void searchMatchesPartOfTheEmailIgnoringCase() {
        // Arrange
        data.user("zoe.oscar@users-test.example");
        data.user("ana@users-test.example");

        // Act
        Page<User> found = sut.findByEmailContainingIgnoreCase("OSCAR@USERS-TEST", PageRequest.of(0, 20, NEWEST_FIRST));

        // Assert
        assertThat(found.getContent()).extracting(User::getEmail).containsExactly("zoe.oscar@users-test.example");
    }

    @Test
    void listsTheNewestAccountFirstOnePageAtATime() {
        // Arrange
        createdAt(data.user("old@users-test.example"), "2026-01-01T00:00:00Z");
        createdAt(data.user("new@users-test.example"), "2026-03-01T00:00:00Z");
        createdAt(data.user("mid@users-test.example"), "2026-02-01T00:00:00Z");

        // Act
        Page<User> first = sut.findByEmailContainingIgnoreCase("@users-test.example", PageRequest.of(0, 2, NEWEST_FIRST));

        // Assert
        assertThat(first.getContent()).extracting(User::getEmail)
                .containsExactly("new@users-test.example", "mid@users-test.example");
        assertThat(first.getTotalElements()).isEqualTo(3);
    }

    @Test
    void wildcardsInTheSearchAreTakenLiterally() {
        // Arrange
        data.user("ana@users-test.example");

        // Act
        Page<User> found = sut.findByEmailContainingIgnoreCase("a%a", PageRequest.of(0, 20, NEWEST_FIRST));

        // Assert
        assertThat(found).isEmpty();
    }

    private void createdAt(UUID userId, String instant) {
        jdbc.sql("UPDATE users SET created_at = CAST(:at AS TIMESTAMPTZ) WHERE id = :id")
                .param("at", instant).param("id", userId).update();
    }
}
