package com.picturepov.api.image;


import java.time.Instant;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.domain.Limit;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

interface ImageRepository extends JpaRepository<Image, UUID> {

    Optional<Image> findByIdAndEventId(UUID id, UUID eventId);

    Optional<Image> findByIdAndEventIdAndStatus(UUID id, UUID eventId, ImageStatus status);

    List<Image> findByEventIdOrderByCreatedAtDescIdDesc(UUID eventId, Limit limit);

    /** The photos after the cursor (createdAt, id), in the same order. */
    @Query("""
            SELECT i FROM Image i
            WHERE i.eventId = :eventId
              AND (i.createdAt < :createdAt OR (i.createdAt = :createdAt AND i.id < :id))
            ORDER BY i.createdAt DESC, i.id DESC
            """)
    List<Image> findPageAfter(UUID eventId, Instant createdAt, UUID id, Limit limit);

    /** One device's photos in the event, as {@link #findByEventIdOrderByCreatedAtDescIdDesc} (RF-ORG-12, RF-MOD-03). */
    List<Image> findByEventIdAndGuestIdOrderByCreatedAtDescIdDesc(UUID eventId, UUID guestId, Limit limit);

    /** One device's photos after the cursor (createdAt, id), in the same order. */
    @Query("""
            SELECT i FROM Image i
            WHERE i.eventId = :eventId AND i.guestId = :guestId
              AND (i.createdAt < :createdAt OR (i.createdAt = :createdAt AND i.id < :id))
            ORDER BY i.createdAt DESC, i.id DESC
            """)
    List<Image> findGuestPageAfter(UUID eventId, UUID guestId, Instant createdAt, UUID id, Limit limit);
}
