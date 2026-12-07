package com.picturepov.api.event;

import com.picturepov.api.invitation.InvitationRole;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.NativeQuery;
import org.springframework.data.jpa.repository.Query;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

interface EventRepository extends JpaRepository<Event, UUID> {
    Optional<Event> findByPublicCode(String publicCode);

    @Query("""
        SELECT new com.picturepov.api.event.AdminEventResponse(
            e.id, e.publicCode, e.name, e.eventDate, e.status, i.email, e.imagesPerUser, e.expectedGuests, e.deletedAt)
        FROM Event e
        LEFT JOIN Invitation i
        ON i.eventId = e.id
        AND i.role = com.picturepov.api.invitation.InvitationRole.OWNER
        """)
    Page<AdminEventResponse> findAllWithOrganizerEmail(Pageable pageable);

    /**
     * One event in any state, Deleted included, for the administrator (RF-ADM-15). Native SQL: Event's
     * soft-delete filter hides Deleted events from every JPQL query (ADR 0024).
     */
    @NativeQuery("""
        SELECT e.id, e.public_code AS publicCode, e.name, e.event_date AS eventDate, e.status,
            i.email AS organizerEmail, e.images_per_user AS imagesPerUser, e.expected_guests AS expectedGuests,
            e.deleted_at AS deletedAt
        FROM events e
        LEFT JOIN invitations i
        ON i.event_id = e.id
        AND i.role = 'OWNER'
        WHERE e.id = :eventId
        """)
    Optional<AdminEventRow> findRowWithOrganizerEmail(UUID eventId);

    default Optional<AdminEventResponse> findWithOrganizerEmail(UUID eventId) {
        return findRowWithOrganizerEmail(eventId).map(AdminEventRow::toResponse);
    }

    /** RF-ADM-08: processed photos, hidden or not, and their originals' size; still-processing ones are not counted. */
    @Query("""
        SELECT new com.picturepov.api.event.EventUsageResponse(COUNT(i), COALESCE(SUM(i.sizeBytes), 0L))
        FROM Image i
        WHERE i.eventId = :eventId
        AND i.status = com.picturepov.api.image.ImageStatus.READY
        """)
    EventUsageResponse findUsage(UUID eventId);

    /**
     * Deleted events, newest deletion first (RF-ADM-15). Native SQL: Event's soft-delete filter
     * hides them from every JPQL query (ADR 0024).
     */
    @NativeQuery(value = """
        SELECT e.id, e.name, e.event_date AS eventDate, i.email AS organizerEmail, e.deleted_at AS deletedAt
        FROM events e
        LEFT JOIN invitations i
        ON i.event_id = e.id
        AND i.role = 'OWNER'
        WHERE e.status = 'DELETED'
        ORDER BY e.deleted_at DESC, e.id DESC
        """,
        countQuery = "SELECT count(*) FROM events WHERE status = 'DELETED'")
    Page<DeletedEventResponse> findDeletedWithOrganizerEmail(Pageable pageable);

    /**
     * The role the user holds on the event through an Accepted invitation (RN-04).
     * The join on Event is required: it applies Event's soft-delete filter, so a deleted event yields nothing.
     */
    @Query("""
        SELECT i.role
        FROM Invitation i
        JOIN Event e ON e.id = i.eventId
        WHERE e.id = :eventId
        AND i.userId = :userId
        AND i.status = com.picturepov.api.invitation.InvitationStatus.ACCEPTED
        """)
    Optional<InvitationRole> findAcceptedInvitationRole(UUID eventId, UUID userId);

    /** Same rule as {@link #findAcceptedInvitationRole}, for every event of the user. */
    @Query("""
        SELECT new com.picturepov.api.event.MyEventResponse(
            e.id, e.publicCode, e.name, e.eventDate, e.status, i.role, e.imagesPerUser, e.expectedGuests, e.color)
        FROM Invitation i
        JOIN Event e ON e.id = i.eventId
        WHERE i.userId = :userId
        AND i.status = com.picturepov.api.invitation.InvitationStatus.ACCEPTED
        ORDER BY e.eventDate DESC, e.createdAt DESC
        """)
    List<MyEventResponse> findEventsWithAcceptedInvitation(UUID userId);
}
