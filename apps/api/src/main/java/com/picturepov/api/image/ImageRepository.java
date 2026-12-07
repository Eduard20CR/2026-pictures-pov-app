package com.picturepov.api.image;


import java.time.Instant;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.domain.Limit;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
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

    /**
     * The gallery: the event's processed photos that are not hidden, newest first (RF-ORG-24).
     * thumbKey IS NOT NULL: photos marked READY before thumbnails existed (#166 to #277) have none, and the gallery shows only thumbnails.
     */
    @Query("""
            SELECT i FROM Image i
            WHERE i.eventId = :eventId AND i.hidden = false
              AND i.status = com.picturepov.api.image.ImageStatus.READY
              AND i.thumbKey IS NOT NULL
            ORDER BY i.createdAt DESC, i.id DESC
            """)
    List<Image> findGallery(UUID eventId, Limit limit);

    /** Hides every processed photo of one device in the event; ones still processing are left alone (RF-ORG-19, RF-MOD-09). */
    @Modifying(flushAutomatically = true, clearAutomatically = true)
    @Query("""
            UPDATE Image i SET i.hidden = true
            WHERE i.eventId = :eventId AND i.guestId = :guestId
              AND i.status = com.picturepov.api.image.ImageStatus.READY
            """)
    void hideProcessedGuestImages(UUID eventId, UUID guestId);
}
