package com.picturepov.api.event;

import com.picturepov.api.TestData;
import com.picturepov.api.invitation.InvitationRole;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

import static com.picturepov.api.invitation.InvitationRole.MODERATOR;
import static com.picturepov.api.invitation.InvitationRole.OWNER;
import static com.picturepov.api.invitation.InvitationStatus.ACCEPTED;
import static com.picturepov.api.invitation.InvitationStatus.PENDING;
import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.catchThrowable;
import static org.assertj.core.api.Assertions.tuple;

/** The queries behind access and listings: Accepted invitations only, soft-deleted events left out (RN-04, RN-06). */
@SpringBootTest
@Transactional
class EventRepositoryTest {

    @Autowired EventRepository sut;
    @Autowired JdbcClient jdbc;

    TestData data;

    @BeforeEach
    void setUp() {
        data = new TestData(jdbc);
    }

    @Test
    void acceptedInvitationGivesTheUserTheirRole() {
        // Arrange
        UUID event = data.event();
        UUID moderator = data.user("beto@example.com");
        data.invite(event, moderator, MODERATOR, ACCEPTED);

        // Act
        Optional<InvitationRole> role = sut.findAcceptedInvitationRole(event, moderator);

        // Assert
        assertThat(role).contains(MODERATOR);
    }

    @Test
    void pendingInvitationGivesNoRole() {
        // Arrange
        UUID event = data.event();
        UUID invitee = data.user("ana@example.com");
        data.invite(event, invitee, OWNER, PENDING);

        // Act
        Optional<InvitationRole> role = sut.findAcceptedInvitationRole(event, invitee);

        // Assert
        assertThat(role).isEmpty();
    }

    @Test
    void organizerOfAnotherEventGetsNoRole() {
        // Arrange
        UUID eventOfA = data.event();
        data.invite(eventOfA, data.user("ana@example.com"), OWNER, ACCEPTED);
        UUID userB = data.user("beto@example.com");
        data.invite(data.event(), userB, OWNER, ACCEPTED);

        // Act
        Optional<InvitationRole> role = sut.findAcceptedInvitationRole(eventOfA, userB);

        // Assert
        assertThat(role).isEmpty();
    }

    @Test
    void deletedEventGivesNoRole() {
        // Arrange
        UUID event = data.event();
        UUID organizer = data.user("ana@example.com");
        data.invite(event, organizer, OWNER, ACCEPTED);
        data.deleteEvent(event);

        // Act
        Optional<InvitationRole> role = sut.findAcceptedInvitationRole(event, organizer);

        // Assert
        assertThat(role).isEmpty();
    }

    @Test
    void myEventsAreSortedNewestEventDateFirstWithMyRole() {
        // Arrange
        UUID user = data.user("ana@example.com");
        data.invite(data.event("Medio", "2099-06-01"), user, OWNER, ACCEPTED);
        data.invite(data.event("Viejo", "2099-01-01"), user, OWNER, ACCEPTED);
        data.invite(data.event("Nuevo", "2099-12-01"), user, MODERATOR, ACCEPTED);

        // Act
        List<MyEventResponse> events = sut.findEventsWithAcceptedInvitation(user);

        // Assert
        assertThat(events).extracting(MyEventResponse::name, MyEventResponse::role)
                .containsExactly(tuple("Nuevo", MODERATOR), tuple("Medio", OWNER), tuple("Viejo", OWNER));
    }

    @Test
    void myEventsLeaveOutPendingInvitationsDeletedEventsAndOtherUsersEvents() {
        // Arrange
        UUID user = data.user("ana@example.com");
        data.invite(data.event("Pendiente", "2099-12-12"), user, MODERATOR, PENDING);
        UUID deleted = data.event("Borrado", "2099-12-12");
        data.invite(deleted, user, OWNER, ACCEPTED);
        data.deleteEvent(deleted);
        data.invite(data.event("De otro", "2099-12-12"), data.user("beto@example.com"), OWNER, ACCEPTED);

        // Act
        List<MyEventResponse> events = sut.findEventsWithAcceptedInvitation(user);

        // Assert
        assertThat(events).isEmpty();
    }

    @Test
    void adminListShowsTheOrganizerEmailOrNullWithoutAnOwner() {
        // Arrange
        UUID withOwner = data.event("Con organizador", "2099-12-12");
        data.invite(withOwner, data.user("ana@example.com"), OWNER, ACCEPTED);
        UUID withoutOwner = data.event("Sin organizador", "2099-12-12");

        // Act
        List<AdminEventResponse> events = listAll(List.of(withOwner, withoutOwner));

        // Assert
        assertThat(events).extracting(AdminEventResponse::name, AdminEventResponse::organizerEmail)
                .containsExactlyInAnyOrder(tuple("Con organizador", "ana@example.com"), tuple("Sin organizador", null));
    }

    @Test
    void adminListIsSortedAsTheServiceAsks() {
        // Arrange
        UUID older = data.event("Viejo", "2099-01-10");
        UUID newer = data.event("Nuevo", "2099-12-31");

        // Act
        List<AdminEventResponse> events = listAll(List.of(older, newer));

        // Assert
        assertThat(events).extracting(AdminEventResponse::name).containsExactly("Nuevo", "Viejo");
    }

    @Test
    void adminListLeavesOutDeletedEvents() {
        // Arrange
        UUID deleted = data.event();
        data.deleteEvent(deleted);

        // Act
        List<AdminEventResponse> events = listAll(List.of(deleted));

        // Assert
        assertThat(events).isEmpty();
    }

    @Test
    void deletedEventCannotBeReachedByItsPublicCode() {
        // Arrange
        UUID deleted = data.event();
        data.deleteEvent(deleted);

        // Act
        Optional<Event> event = sut.findByPublicCode(TestData.publicCode(deleted));

        // Assert
        assertThat(event).isEmpty();
    }

    @Test
    void adminGetsOneEventWithItsOrganizerEmail() {
        // Arrange
        UUID event = data.event("Boda Ana y Luis", "2099-12-12");
        data.invite(event, data.user("ana@example.com"), OWNER, ACCEPTED);

        // Act
        Optional<AdminEventResponse> found = sut.findWithOrganizerEmail(event);

        // Assert
        assertThat(found).hasValueSatisfying(e -> {
            assertThat(e.name()).isEqualTo("Boda Ana y Luis");
            assertThat(e.organizerEmail()).isEqualTo("ana@example.com");
        });
    }

    /** The service edits and then re-reads through native SQL: the edit must be flushed before that read. */
    @Test
    void adminGetsAnEventEditedInTheSameTransaction() {
        // Arrange
        UUID event = data.event("Boda", "2099-12-12");
        sut.findById(event).orElseThrow().edit("Boda civil", LocalDate.of(2099, 12, 13), 20, 150);

        // Act
        Optional<AdminEventResponse> found = sut.findWithOrganizerEmail(event);

        // Assert
        assertThat(found).hasValueSatisfying(e -> {
            assertThat(e.name()).isEqualTo("Boda civil");
            assertThat(e.imagesPerUser()).isEqualTo(20);
        });
    }

    @Test
    void adminGetsADeletedEventWithItsDeletionDate() {
        // Arrange
        UUID deleted = data.event("Boda Ana y Luis", "2099-12-12");
        data.invite(deleted, data.user("ana@example.com"), OWNER, ACCEPTED);
        deleteEventAt(deleted, "2026-11-20T10:00:00Z");

        // Act
        Optional<AdminEventResponse> found = sut.findWithOrganizerEmail(deleted);

        // Assert
        assertThat(found).hasValueSatisfying(e -> {
            assertThat(e.status()).isEqualTo(EventStatus.DELETED);
            assertThat(e.organizerEmail()).isEqualTo("ana@example.com");
            assertThat(e.deletedAt()).isEqualTo(Instant.parse("2026-11-20T10:00:00Z"));
        });
    }

    @Test
    void deletedListHasOnlyDeletedEventsNewestDeletionFirstWithTheOrganizerEmail() {
        // Arrange
        UUID deletedFirst = data.event("Primero", "2099-01-10");
        data.invite(deletedFirst, data.user("ana@example.com"), OWNER, ACCEPTED);
        UUID deletedLast = data.event("Último", "2099-12-31");
        UUID notDeleted = data.event("Activo", "2099-06-01");
        deleteEventAt(deletedFirst, "2026-11-01T10:00:00Z");
        deleteEventAt(deletedLast, "2026-11-20T10:00:00Z");

        // Act
        List<DeletedEventResponse> events = listDeleted(List.of(deletedFirst, deletedLast, notDeleted));

        // Assert
        assertThat(events).extracting(DeletedEventResponse::name, DeletedEventResponse::organizerEmail, DeletedEventResponse::deletedAt)
                .containsExactly(
                        tuple("Último", null, Instant.parse("2026-11-20T10:00:00Z")),
                        tuple("Primero", "ana@example.com", Instant.parse("2026-11-01T10:00:00Z")));
    }

    @Test
    void deletedListIsPaged() {
        // Arrange
        data.deleteEvent(data.event());
        data.deleteEvent(data.event());

        // Act
        Page<DeletedEventResponse> page = sut.findDeletedWithOrganizerEmail(PageRequest.of(0, 1));

        // Assert
        assertThat(page.getContent()).hasSize(1);
        assertThat(page.getTotalElements()).isGreaterThanOrEqualTo(2);
    }

    @Test
    void deletedEventCannotBeLoadedToChangeIt() {
        // Arrange
        UUID deleted = data.event();
        data.deleteEvent(deleted);

        // Act
        Optional<Event> event = sut.findById(deleted);

        // Assert
        assertThat(event).isEmpty();
    }

    @Test
    void deletedEventIsStoredAsDeleted() {
        // Arrange
        UUID event = data.event();

        // Act
        sut.findById(event).orElseThrow().delete();
        sut.flush();

        // Assert
        assertThat(jdbc.sql("SELECT status FROM events WHERE id = :id AND deleted_at IS NOT NULL")
                .param("id", event).query(String.class).optional()).contains("DELETED");
    }

    @Test
    void deletedStateNeedsADeletionDate() {
        // Arrange
        UUID event = data.event();

        // Act
        Throwable error = catchThrowable(() -> setEvent(event, "status = 'DELETED'"));

        // Assert
        assertThat(error).isInstanceOf(DataIntegrityViolationException.class);
    }

    @Test
    void deletionDateNeedsTheDeletedState() {
        // Arrange
        UUID event = data.event();

        // Act
        Throwable error = catchThrowable(() -> setEvent(event, "deleted_at = now()"));

        // Assert
        assertThat(error).isInstanceOf(DataIntegrityViolationException.class);
    }

    @Test
    void usageCountsAndSizesProcessedPhotosHiddenOrNotButNotPendingOnes() {
        // Arrange
        UUID event = data.event();
        sized(data.photo(event, "2099-01-01T10:00:00Z", "READY"), 2_000_000);
        sized(data.photoBy(event, UUID.randomUUID(), true), 3_000_000);
        sized(data.photo(event, "2099-01-01T10:00:00Z", "PENDING"), 9_000_000);
        sized(data.photo(data.event(), "2099-01-01T10:00:00Z", "READY"), 9_000_000);

        // Act
        EventUsageResponse usage = sut.findUsage(event);

        // Assert
        assertThat(usage).isEqualTo(new EventUsageResponse(2, 5_000_000));
    }

    @Test
    void eventWithoutPhotosUsesNothing() {
        // Act
        EventUsageResponse usage = sut.findUsage(data.event());

        // Assert
        assertThat(usage).isEqualTo(new EventUsageResponse(0, 0));
    }

    private void sized(UUID photo, long sizeBytes) {
        jdbc.sql("UPDATE images SET size_bytes = :size WHERE id = :id").param("size", sizeBytes).param("id", photo).update();
    }

    private void deleteEventAt(UUID event, String deletedAt) {
        jdbc.sql("UPDATE events SET status = 'DELETED', deleted_at = CAST(:at AS TIMESTAMPTZ) WHERE id = :id")
                .param("at", deletedAt).param("id", event).update();
    }

    /** The deleted list narrowed to these events so other rows do not matter. */
    private List<DeletedEventResponse> listDeleted(List<UUID> ids) {
        return sut.findDeletedWithOrganizerEmail(PageRequest.of(0, 1000))
                .filter(event -> ids.contains(event.id()))
                .toList();
    }

    private void setEvent(UUID event, String assignment) {
        jdbc.sql("UPDATE events SET " + assignment + " WHERE id = :id").param("id", event).update();
    }

    /** The admin list with AdminEventService's sort, narrowed to these events so other rows do not matter. */
    private List<AdminEventResponse> listAll(List<UUID> ids) {
        Sort newestFirst = Sort.by(Sort.Order.desc("eventDate"), Sort.Order.desc("id"));
        return sut.findAllWithOrganizerEmail(PageRequest.of(0, 1000, newestFirst))
                .filter(event -> ids.contains(event.id()))
                .toList();
    }
}
