package com.picturepov.api.guest;

import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Repository;

import java.util.Collection;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.UUID;
import java.util.stream.Collectors;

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

    /** The current name of each given device in the event; devices that gave none are left out. */
    Map<UUID, String> findGuestNames(UUID eventId, Collection<UUID> guestIds) {
        if (guestIds.isEmpty()) {
            return Map.of();
        }
        return jdbc.sql("""
                SELECT guest_id, guest_name
                FROM guest_limits
                WHERE event_id = :eventId AND guest_id IN (:guestIds) AND guest_name IS NOT NULL
                """)
                .param("eventId", eventId)
                .param("guestIds", guestIds)
                .query((rs, row) -> Map.entry(rs.getObject("guest_id", UUID.class), rs.getString("guest_name")))
                .stream()
                .collect(Collectors.toMap(Map.Entry::getKey, Map.Entry::getValue));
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

    boolean isBanned(UUID eventId, UUID guestId) {
        return jdbc.sql("""
                SELECT EXISTS (
                    SELECT 1 FROM guest_limits
                    WHERE event_id = :eventId AND guest_id = :guestId AND banned_at IS NOT NULL)
                """)
                .param("eventId", eventId)
                .param("guestId", guestId)
                .query(Boolean.class)
                .single();
    }

    /** Bans or unbans the device from the event; uploads and name stay as they are (RN-03). */
    void setBanned(UUID eventId, UUID guestId, boolean banned) {
        jdbc.sql("""
                INSERT INTO guest_limits (id, event_id, guest_id, banned_at)
                VALUES (gen_random_uuid(), :eventId, :guestId, CASE WHEN :banned THEN now() END)
                ON CONFLICT (event_id, guest_id)
                DO UPDATE SET banned_at  = CASE WHEN :banned THEN coalesce(guest_limits.banned_at, now()) END,
                              updated_at = now()
                """)
                .param("eventId", eventId)
                .param("guestId", guestId)
                .param("banned", banned)
                .update();
    }

    /** One row per device with photos in the event, by name A-Z (case-insensitive), unnamed last. */
    List<EventGuestResponse> findGuestsWithPhotos(UUID eventId) {
        return jdbc.sql("""
                SELECT i.guest_id, g.guest_name, g.banned_at IS NOT NULL AS banned, count(*) AS photo_count
                FROM images i
                LEFT JOIN guest_limits g ON g.event_id = i.event_id AND g.guest_id = i.guest_id
                WHERE i.event_id = :eventId
                GROUP BY i.guest_id, g.guest_name, g.banned_at
                ORDER BY g.guest_name IS NULL, lower(g.guest_name), i.guest_id
                """)
                .param("eventId", eventId)
                .query((rs, row) -> new EventGuestResponse(
                        rs.getObject("guest_id", UUID.class), rs.getString("guest_name"), rs.getInt("photo_count"),
                        rs.getBoolean("banned")))
                .list();
    }
}
