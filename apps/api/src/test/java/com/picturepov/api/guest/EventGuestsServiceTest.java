package com.picturepov.api.guest;

import com.picturepov.api.common.error.ErrorCode;
import com.picturepov.api.common.error.NotFoundException;
import com.picturepov.api.event.EventFixtures;
import com.picturepov.api.invitation.InvitationRole;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.EnumSource;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.List;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.catchThrowable;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class EventGuestsServiceTest {

    @Mock GuestLimitRepository guestLimitRepository;

    UUID eventId = UUID.randomUUID();
    UUID userId = UUID.randomUUID();

    @ParameterizedTest
    @EnumSource(InvitationRole.class)
    void organizerAndModeratorSeeTheEventsGuests(InvitationRole role) {
        // Arrange
        EventGuestsService sut = serviceFor(role);
        List<EventGuestResponse> guests = List.of(new EventGuestResponse(UUID.randomUUID(), "Ana", 3, false));
        when(guestLimitRepository.findGuestsWithPhotos(eventId)).thenReturn(guests);

        // Act
        List<EventGuestResponse> result = sut.listGuests(eventId, userId);

        // Assert
        assertThat(result).isEqualTo(guests);
    }

    @Test
    void userWithoutAnAcceptedInvitationGets404() {
        // Arrange
        EventGuestsService sut = serviceFor(InvitationRole.MODERATOR);

        // Act
        Throwable thrown = catchThrowable(() -> sut.listGuests(eventId, UUID.randomUUID()));

        // Assert
        assertThat(thrown).isInstanceOf(NotFoundException.class)
                .extracting("code").isEqualTo(ErrorCode.EVENT_NOT_FOUND);
        verifyNoInteractions(guestLimitRepository);
    }

    @ParameterizedTest
    @EnumSource(InvitationRole.class)
    void organizerAndModeratorBanADeviceFromUploading(InvitationRole role) {
        // Arrange
        InMemoryGuestLimits guestLimits = new InMemoryGuestLimits();
        EventGuestsService sut = new EventGuestsService(EventFixtures.eventAccess(eventId, userId, role), guestLimits);
        UUID guestId = UUID.randomUUID();

        // Act
        sut.setBanned(eventId, guestId, userId, true);

        // Assert
        assertThat(guestLimits.isBanned(eventId, guestId)).isTrue();
    }

    @Test
    void unbanningLetsTheDeviceUploadAgain() {
        // Arrange
        InMemoryGuestLimits guestLimits = new InMemoryGuestLimits();
        EventGuestsService sut = new EventGuestsService(
                EventFixtures.eventAccess(eventId, userId, InvitationRole.MODERATOR), guestLimits);
        UUID guestId = UUID.randomUUID();
        sut.setBanned(eventId, guestId, userId, true);

        // Act
        sut.setBanned(eventId, guestId, userId, false);

        // Assert
        assertThat(guestLimits.isBanned(eventId, guestId)).isFalse();
    }

    @Test
    void userWithoutAnAcceptedInvitationCannotBan() {
        // Arrange
        EventGuestsService sut = serviceFor(InvitationRole.OWNER);

        // Act
        Throwable thrown = catchThrowable(() -> sut.setBanned(eventId, UUID.randomUUID(), UUID.randomUUID(), true));

        // Assert
        assertThat(thrown).isInstanceOf(NotFoundException.class)
                .extracting("code").isEqualTo(ErrorCode.EVENT_NOT_FOUND);
        verifyNoInteractions(guestLimitRepository);
    }

    /** userId holds the role on eventId; anyone else has no access. */
    private EventGuestsService serviceFor(InvitationRole role) {
        return new EventGuestsService(EventFixtures.eventAccess(eventId, userId, role), guestLimitRepository);
    }
}
