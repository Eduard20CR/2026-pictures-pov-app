package com.picturepov.api.event;

import com.picturepov.api.common.error.ConflictException;
import com.picturepov.api.common.error.NotFoundException;
import com.picturepov.api.invitation.Invitation;
import com.picturepov.api.invitation.InvitationFixtures;
import com.picturepov.api.invitation.InvitationRepository;
import com.picturepov.api.invitation.InvitationRole;
import com.picturepov.api.invitation.InvitationStatus;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;
import org.junit.jupiter.params.provider.EnumSource;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.test.util.ReflectionTestUtils;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;

import java.time.Instant;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.catchThrowable;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class AdminEventServiceTest {

    @Mock EventRepository eventRepository;
    @Mock InvitationRepository invitationRepository;

    AdminEventService sut;

    @BeforeEach
    void setUp() {
        sut = new AdminEventService(
                eventRepository, new PublicCodeGenerator(), InvitationFixtures.invitationService(invitationRepository));
    }

    @Test
    void adminCreatesAnOpenEventWithAPublicCodeForTheQr() {
        // Arrange
        when(eventRepository.save(any(Event.class))).thenAnswer(call -> call.getArgument(0));
        when(invitationRepository.save(any(Invitation.class))).thenAnswer(call -> call.getArgument(0));
        CreateEventRequest request = new CreateEventRequest("  Boda Ana y Luis ", LocalDate.of(2099, 12, 20), "Ana@Example.com");

        // Act
        AdminEventResponse response = sut.createEvent(request);

        // Assert
        assertThat(response.status()).isEqualTo(EventStatus.OPEN);
        assertThat(response.name()).isEqualTo("Boda Ana y Luis");
        assertThat(response.eventDate()).isEqualTo(LocalDate.of(2099, 12, 20));
        assertThat(response.publicCode()).hasSize(22).matches("[A-Za-z0-9_-]+");
    }

    @Test
    void theOrganizerEmailGetsAPendingOwnerInvitationToTheNewEvent() {
        // Arrange
        when(eventRepository.save(any(Event.class))).thenAnswer(call -> call.getArgument(0));
        when(invitationRepository.save(any(Invitation.class))).thenAnswer(call -> call.getArgument(0));
        ArgumentCaptor<Invitation> stored = ArgumentCaptor.forClass(Invitation.class);

        // Act
        AdminEventResponse response = sut.createEvent(
                new CreateEventRequest("Boda", LocalDate.of(2099, 12, 20), " Ana@Example.com "));

        // Assert
        verify(invitationRepository).save(stored.capture());
        assertThat(stored.getValue().getEventId()).isEqualTo(response.id());
        assertThat(stored.getValue().getEmail()).isEqualTo("ana@example.com");
        assertThat(stored.getValue().getRole()).isEqualTo(InvitationRole.OWNER);
        assertThat(stored.getValue().getStatus()).isEqualTo(InvitationStatus.PENDING);
        assertThat(response.organizerEmail()).isEqualTo("ana@example.com");
    }

    @Test
    void listsTheRequestedPageNewestEventDateFirst() {
        // Arrange
        AdminEventResponse event = new AdminEventResponse(UUID.randomUUID(), "code", "Boda", LocalDate.of(2099, 12, 20),
                EventStatus.OPEN, "ana@example.com", 10, null, null);
        when(eventRepository.findAllWithOrganizerEmail(any(Pageable.class)))
                .thenAnswer(call -> new PageImpl<>(List.of(event), call.getArgument(0), 11));
        ArgumentCaptor<Pageable> asked = ArgumentCaptor.forClass(Pageable.class);

        // Act
        AdminEventPage page = sut.listAllEvents(2, 5);

        // Assert
        assertThat(page).isEqualTo(new AdminEventPage(List.of(event), 2, 5, 11, 3));
        verify(eventRepository).findAllWithOrganizerEmail(asked.capture());
        assertThat(asked.getValue()).isEqualTo(
                PageRequest.of(2, 5, Sort.by(Sort.Order.desc("eventDate"), Sort.Order.desc("id"))));
    }

    @Test
    void adminGetsTheEventWithItsOrganizer() {
        // Arrange
        AdminEventResponse event = new AdminEventResponse(UUID.randomUUID(), "code", "Boda", LocalDate.of(2099, 12, 20),
                EventStatus.OPEN, "ana@example.com", 10, null, null);
        when(eventRepository.findWithOrganizerEmail(event.id())).thenReturn(Optional.of(event));

        // Act
        AdminEventResponse found = sut.getEvent(event.id());

        // Assert
        assertThat(found).isEqualTo(event);
    }

    @Test
    void missingOrDeletedEventGets404() {
        // Arrange
        UUID eventId = UUID.randomUUID();

        // Act
        Throwable error = catchThrowable(() -> sut.getEvent(eventId));

        // Assert
        assertThat(error).isInstanceOf(NotFoundException.class);
    }

    @ParameterizedTest
    @EnumSource(value = EventStatus.class, names = {"OPEN", "CLOSED"})
    void deletingAnEventMakesItDeletedWithItsDeletionDate(EventStatus status) {
        // Arrange
        Event event = EventFixtures.event(status, 10);
        when(eventRepository.findById(event.getId())).thenReturn(Optional.of(event));
        Instant before = Instant.now();

        // Act
        sut.deleteEvent(event.getId());

        // Assert
        assertThat(event.getStatus()).isEqualTo(EventStatus.DELETED);
        assertThat(event.getDeletedAt()).isBetween(before, Instant.now());
    }

    @Test
    void deletingAMissingOrAlreadyDeletedEventGets404() {
        // Arrange
        UUID eventId = UUID.randomUUID();

        // Act
        Throwable error = catchThrowable(() -> sut.deleteEvent(eventId));

        // Assert
        assertThat(error).isInstanceOf(NotFoundException.class);
    }

    @ParameterizedTest
    @EnumSource(value = EventStatus.class, names = {"OPEN", "CLOSED"})
    void adminGetsTheEventsCurrentPhotoUsage(EventStatus status) {
        // Arrange
        Event event = EventFixtures.event(status, 10);
        when(eventRepository.findById(event.getId())).thenReturn(Optional.of(event));
        when(eventRepository.findUsage(event.getId())).thenReturn(new EventUsageResponse(2, 5_000_000));

        // Act
        EventUsageResponse usage = sut.getUsage(event.getId());

        // Assert
        assertThat(usage).isEqualTo(new EventUsageResponse(2, 5_000_000));
    }

    @Test
    void usageOfAMissingOrDeletedEventGets404() {
        // Arrange
        UUID eventId = UUID.randomUUID();

        // Act
        Throwable error = catchThrowable(() -> sut.getUsage(eventId));

        // Assert
        assertThat(error).isInstanceOf(NotFoundException.class);
        verify(eventRepository, never()).findUsage(any());
    }

    @ParameterizedTest
    @CsvSource({"OPEN, CLOSED, CLOSED", "CLOSED, OPEN, OPEN", "OPEN, OPEN, OPEN", "CLOSED, CLOSED, CLOSED"})
    void adminSetsWhetherGuestsCanUpload(EventStatus current, ChangeableEventStatus wanted, EventStatus expected) {
        // Arrange
        Event event = EventFixtures.event(current, 10);
        when(eventRepository.findById(event.getId())).thenReturn(Optional.of(event));
        AdminEventResponse reloaded = new AdminEventResponse(event.getId(), "code", "Boda", LocalDate.of(2099, 12, 20),
                expected, "ana@example.com", 10, null, null);
        when(eventRepository.findWithOrganizerEmail(event.getId())).thenReturn(Optional.of(reloaded));

        // Act
        AdminEventResponse response = sut.changeStatus(event.getId(), wanted);

        // Assert
        assertThat(event.getStatus()).isEqualTo(expected);
        assertThat(response).isEqualTo(reloaded);
    }

    @Test
    void changingTheStatusOfAMissingOrDeletedEventGets404() {
        // Arrange
        UUID eventId = UUID.randomUUID();

        // Act
        Throwable error = catchThrowable(() -> sut.changeStatus(eventId, ChangeableEventStatus.CLOSED));

        // Assert
        assertThat(error).isInstanceOf(NotFoundException.class);
    }

    @ParameterizedTest
    @EnumSource(value = EventStatus.class, names = {"OPEN", "CLOSED"})
    void adminEditsTheEventData(EventStatus status) {
        // Arrange
        Event event = EventFixtures.event(status, 10);
        when(eventRepository.findById(event.getId())).thenReturn(Optional.of(event));
        AdminEventResponse reloaded = new AdminEventResponse(event.getId(), "code", "Boda", LocalDate.of(2020, 1, 31),
                status, "ana@example.com", 25, 80, null);
        when(eventRepository.findWithOrganizerEmail(event.getId())).thenReturn(Optional.of(reloaded));

        // Act
        AdminEventResponse response = sut.editEvent(event.getId(),
                new EditEventRequest("  Boda civil ", LocalDate.of(2020, 1, 31), 25, 80));

        // Assert
        assertThat(event.getName()).isEqualTo("Boda civil");
        assertThat(event.getEventDate()).isEqualTo(LocalDate.of(2020, 1, 31));
        assertThat(event.getImagesPerUser()).isEqualTo(25);
        assertThat(event.getExpectedGuests()).isEqualTo(80);
        assertThat(event.getStatus()).isEqualTo(status);
        assertThat(response).isEqualTo(reloaded);
    }

    @Test
    void clearingTheExpectedGuestsLeavesThemEmpty() {
        // Arrange
        Event event = EventFixtures.event(EventStatus.OPEN, 10);
        ReflectionTestUtils.setField(event, "expectedGuests", 80);
        when(eventRepository.findById(event.getId())).thenReturn(Optional.of(event));
        when(eventRepository.findWithOrganizerEmail(event.getId())).thenReturn(Optional.of(mock(AdminEventResponse.class)));

        // Act
        sut.editEvent(event.getId(), new EditEventRequest("Boda", LocalDate.of(2099, 12, 20), 10, null));

        // Assert
        assertThat(event.getExpectedGuests()).isNull();
    }

    @Test
    void editingAMissingOrDeletedEventGets404() {
        // Arrange
        UUID eventId = UUID.randomUUID();

        // Act
        Throwable error = catchThrowable(() ->
                sut.editEvent(eventId, new EditEventRequest("Boda", LocalDate.of(2099, 12, 20), 10, null)));

        // Assert
        assertThat(error).isInstanceOf(NotFoundException.class);
    }

    @ParameterizedTest
    @EnumSource(value = InvitationStatus.class)
    void reassigningRemovesThePreviousOwnerAndInvitesTheNewEmail(InvitationStatus previousStatus) {
        // Arrange
        Event event = EventFixtures.event(EventStatus.OPEN, 10);
        when(eventRepository.findById(event.getId())).thenReturn(Optional.of(event));
        Invitation previous = invitation(event.getId(), "ana@example.com", InvitationRole.OWNER, previousStatus);
        when(invitationRepository.findByEventIdAndRoleOrderByCreatedAt(event.getId(), InvitationRole.OWNER))
                .thenReturn(List.of(previous));
        when(invitationRepository.saveAndFlush(any(Invitation.class))).thenAnswer(call -> call.getArgument(0));
        when(eventRepository.findWithOrganizerEmail(event.getId())).thenReturn(Optional.of(mock(AdminEventResponse.class)));
        ArgumentCaptor<Invitation> stored = ArgumentCaptor.forClass(Invitation.class);

        // Act
        sut.reassignEvent(event.getId(), " Luis@Example.com ");

        // Assert
        verify(invitationRepository).delete(previous);
        verify(invitationRepository).saveAndFlush(stored.capture());
        assertThat(stored.getValue().getEventId()).isEqualTo(event.getId());
        assertThat(stored.getValue().getEmail()).isEqualTo("luis@example.com");
        assertThat(stored.getValue().getRole()).isEqualTo(InvitationRole.OWNER);
        assertThat(stored.getValue().getStatus()).isEqualTo(InvitationStatus.PENDING);
    }

    @Test
    void reassigningToTheCurrentOwnerChangesNothing() {
        // Arrange
        Event event = EventFixtures.event(EventStatus.OPEN, 10);
        when(eventRepository.findById(event.getId())).thenReturn(Optional.of(event));
        Invitation current = invitation(event.getId(), "ana@example.com", InvitationRole.OWNER, InvitationStatus.ACCEPTED);
        when(invitationRepository.findByEventIdAndRoleOrderByCreatedAt(event.getId(), InvitationRole.OWNER))
                .thenReturn(List.of(current));
        when(eventRepository.findWithOrganizerEmail(event.getId())).thenReturn(Optional.of(mock(AdminEventResponse.class)));

        // Act
        sut.reassignEvent(event.getId(), "ANA@example.com");

        // Assert
        verify(invitationRepository, never()).delete(any(Invitation.class));
        verify(invitationRepository, never()).saveAndFlush(any(Invitation.class));
    }

    @Test
    void reassigningToAModeratorGets409AndChangesNothing() {
        // Arrange
        Event event = EventFixtures.event(EventStatus.OPEN, 10);
        when(eventRepository.findById(event.getId())).thenReturn(Optional.of(event));
        when(invitationRepository.findByEventIdAndRoleOrderByCreatedAt(event.getId(), InvitationRole.OWNER))
                .thenReturn(List.of(invitation(event.getId(), "ana@example.com", InvitationRole.OWNER, InvitationStatus.ACCEPTED)));
        when(invitationRepository.existsByEventIdAndEmail(event.getId(), "mod@example.com")).thenReturn(true);

        // Act
        Throwable error = catchThrowable(() -> sut.reassignEvent(event.getId(), "mod@example.com"));

        // Assert
        assertThat(error).isInstanceOf(ConflictException.class);
        verify(invitationRepository, never()).delete(any(Invitation.class));
        verify(invitationRepository, never()).saveAndFlush(any(Invitation.class));
    }

    @Test
    void reassigningAMissingOrDeletedEventGets404() {
        // Arrange
        UUID eventId = UUID.randomUUID();

        // Act
        Throwable error = catchThrowable(() -> sut.reassignEvent(eventId, "luis@example.com"));

        // Assert
        assertThat(error).isInstanceOf(NotFoundException.class);
        verifyNoInteractions(invitationRepository);
    }

    private static Invitation invitation(UUID eventId, String email, InvitationRole role, InvitationStatus status) {
        Invitation invitation = role == InvitationRole.OWNER
                ? Invitation.createOwner(eventId, email)
                : Invitation.createModerator(eventId, email);
        ReflectionTestUtils.setField(invitation, "status", status);
        return invitation;
    }
}
