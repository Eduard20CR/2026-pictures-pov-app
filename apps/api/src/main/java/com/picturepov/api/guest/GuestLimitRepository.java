package com.picturepov.api.guest;

import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Repository;

import java.util.Optional;
import java.util.UUID;

@Repository
class GuestLimitRepository {
    private final JdbcClient jdbc;

    GuestLimitRepository(JdbcClient jdbc) {
        this.jdbc = jdbc;
    }

        boolean tryReserveUploadSlot(UUID eventId, UUID guestId, int limit) {
        int rows = jdbc.sql("""
                INSERT INTO guest_limits (id, event_id, guest_id, upload_count)
                SELECT gen_random_uuid(), :eventId, :guestId, 1
                WHERE :limit > 0
                ON CONFLICT (event_id, guest_id)
                DO UPDATE SET upload_count = guest_limits.upload_count + 1,
                              updated_at   = now()
                WHERE guest_limits.upload_count < :limit
                """)
                .param("eventId", eventId)
                .param("guestId", guestId)
                .param("limit", limit)
                .update();
        return rows == 1;
    }

    int countUploadsByGuest(UUID eventId, UUID guestId) {
        return jdbc.sql("""
                SELECT upload_count
                FROM guest_limits
                WHERE event_id = :eventId AND guest_id = :guestId
                """)
                .param("eventId", eventId)
                .param("guestId", guestId)
                .query(Integer.class)
                .optional()
                .orElse(0);
    }

    Optional<String> findGuestName(UUID eventId, UUID guestId) {
        return jdbc.sql("""
                SELECT guest_name
                FROM guest_limits
                WHERE event_id = :eventId AND guest_id = :guestId AND guest_name IS NOT NULL
                """)
                .param("eventId", eventId)
                .param("guestId", guestId)
                .query(String.class)
                .optional();
    }

    void saveGuestName(UUID eventId, UUID guestId, String name) {
        jdbc.sql("""
                INSERT INTO guest_limits (id, event_id, guest_id, guest_name)
                VALUES (gen_random_uuid(), :eventId, :guestId, :name)
                ON CONFLICT (event_id, guest_id)
                DO UPDATE SET guest_name = EXCLUDED.guest_name,
                              updated_at = now()
                """)
                .param("eventId", eventId)
                .param("guestId", guestId)
                .param("name", name)
                .update();
    }
}
