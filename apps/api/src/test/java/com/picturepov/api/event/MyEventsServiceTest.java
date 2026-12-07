package com.picturepov.api.event;

import com.picturepov.api.common.error.ErrorCode;
import com.picturepov.api.common.error.NotFoundException;
import com.picturepov.api.invitation.InvitationRole;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.EnumSource;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.test.util.ReflectionTestUtils;
import org.springframework.security.access.AccessDeniedException;

import java.time.LocalDate;
import java.util.Optional;
import java.util.UUID;

import static com.picturepov.api.event.EventFixtures.PUBLIC_CODE;
import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.catchThrowable;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class MyEventsServiceTest {

    @Mock EventRepository eventRepository;

    MyEventsService sut;

    UUID userId = UUID.randomUUID();

    @BeforeEach
    void setUp() {
        sut = new MyEventsService(eventRepository, new EventAccess(eventRepository));
    }

    @ParameterizedTest
    @EnumSource(InvitationRole.class)
    void invitedUserOpensTheEventWithTheirRole(InvitationRole role) {
        // Arrange
        Event event = EventFixtures.openEvent(25);
        ReflectionTestUtils.setField(event, "expectedGuests", 120);
        when(eventRepository.findAcceptedInvitationRole(event.getId(), userId)).thenReturn(Optional.of(role));
        when(eventRepository.findById(event.getId())).thenReturn(Optional.of(event));

        // Act
        MyEventResponse response = sut.getMyEvent(event.getId(), userId);

        // Assert
        assertThat(response).isEqualTo(new MyEventResponse(
                event.getId(), PUBLIC_CODE, "Boda Ana y Luis", LocalDate.of(2099, 12, 12), EventStatus.OPEN, role, 25, 120, "#E11D48"));
    }

    @Test
    void userWithoutAnAcceptedInvitationGets404() {
        // Arrange
        UUID eventId = UUID.randomUUID();
        when(eventRepository.findAcceptedInvitationRole(eventId, userId)).thenReturn(Optional.empty());

        // Act
        Throwable thrown = catchThrowable(() -> sut.getMyEvent(eventId, userId));

        // Assert
        assertThat(thrown).isInstanceOf(NotFoundException.class)
                .extracting("code").isEqualTo(ErrorCode.EVENT_NOT_FOUND);
    }

    @Test
    void eventDeletedRightAfterTheAccessCheckStillGets404() {
        // Arrange
        UUID eventId = UUID.randomUUID();
        when(eventRepository.findAcceptedInvitationRole(eventId, userId)).thenReturn(Optional.of(InvitationRole.OWNER));
        when(eventRepository.findById(eventId)).thenReturn(Optional.empty());

        // Act
        Throwable thrown = catchThrowable(() -> sut.getMyEvent(eventId, userId));

        // Assert
        assertThat(thrown).isInstanceOf(NotFoundException.class)
                .extracting("code").isEqualTo(ErrorCode.EVENT_NOT_FOUND);
    }

    @Test
    void organizerRenamesTheEventWithTheNameTrimmed() {
        // Arrange
        Event event = EventFixtures.openEvent(10);
        when(eventRepository.findAcceptedInvitationRole(event.getId(), userId)).thenReturn(Optional.of(InvitationRole.OWNER));
        when(eventRepository.findById(event.getId())).thenReturn(Optional.of(event));

        // Act
        MyEventResponse response = sut.editEvent(event.getId(), userId, "  Boda de Ana  ", null);

        // Assert
        assertThat(response.name()).isEqualTo("Boda de Ana");
        assertThat(event.getName()).isEqualTo("Boda de Ana");
        assertThat(event.getColor()).isEqualTo("#E11D48");
    }

    @Test
    void organizerChangesTheColorInUpperCaseAndKeepsTheName() {
        // Arrange
        Event event = EventFixtures.openEvent(10);
        when(eventRepository.findAcceptedInvitationRole(event.getId(), userId)).thenReturn(Optional.of(InvitationRole.OWNER));
        when(eventRepository.findById(event.getId())).thenReturn(Optional.of(event));

        // Act
        MyEventResponse response = sut.editEvent(event.getId(), userId, null, "#0f766e");

        // Assert
        assertThat(response.color()).isEqualTo("#0F766E");
        assertThat(event.getColor()).isEqualTo("#0F766E");
        assertThat(event.getName()).isEqualTo("Boda Ana y Luis");
    }

    @Test
    void moderatorCannotEditTheEvent() {
        // Arrange
        Event event = EventFixtures.openEvent(10);
        when(eventRepository.findAcceptedInvitationRole(event.getId(), userId)).thenReturn(Optional.of(InvitationRole.MODERATOR));

        // Act
        Throwable thrown = catchThrowable(() -> sut.editEvent(event.getId(), userId, "Boda de Ana", "#0F766E"));

        // Assert
        assertThat(thrown).isInstanceOf(AccessDeniedException.class);
        assertThat(event.getName()).isEqualTo("Boda Ana y Luis");
        assertThat(event.getColor()).isEqualTo("#E11D48");
    }

    @Test
    void userWithoutAnAcceptedInvitationCannotEditTheEvent() {
        // Arrange
        UUID eventId = UUID.randomUUID();
        when(eventRepository.findAcceptedInvitationRole(eventId, userId)).thenReturn(Optional.empty());

        // Act
        Throwable thrown = catchThrowable(() -> sut.editEvent(eventId, userId, "Boda de Ana", null));

        // Assert
        assertThat(thrown).isInstanceOf(NotFoundException.class)
                .extracting("code").isEqualTo(ErrorCode.EVENT_NOT_FOUND);
    }
}
