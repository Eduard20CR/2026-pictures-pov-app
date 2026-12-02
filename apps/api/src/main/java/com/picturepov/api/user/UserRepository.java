package com.picturepov.api.user;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.UUID;

public interface UserRepository extends JpaRepository<User, UUID> {

    /** RF-ADM-09: an empty text matches every account. */
    Page<User> findByEmailContainingIgnoreCase(String email, Pageable pageable);
}
