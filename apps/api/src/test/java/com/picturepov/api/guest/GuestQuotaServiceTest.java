package com.picturepov.api.guest;

import com.picturepov.api.common.error.ConflictException;
import com.picturepov.api.common.error.ErrorCode;
import com.picturepov.api.common.error.ForbiddenException;
import com.picturepov.api.event.Event;
import com.picturepov.api.event.EventFixtures;
import com.picturepov.api.event.EventStatus;
import org.junit.jupiter.api.Test;

import java.util.UUID;

import static com.picturepov.api.event.EventFixtures.PUBLIC_CODE;
import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.catchThrowable;

class GuestQuotaServiceTest {

    InMemoryGuestLimits guestLimits = new InMemoryGuestLimits();
    UUID guestId = UUID.randomUUID();

    @Test
    void guestReservesUploadsUntilTheLimit() {
        // Arrange
        Event event = EventFixtures.openEvent(2);
        GuestQuotaService sut = serviceFor(event);
        sut.reserveUploadSlot(event.getId(), guestId, 2);
        sut.reserveUploadSlot(event.getId(), guestId, 2);

        // Act
        Throwable thrown = catchThrowable(() -> sut.reserveUploadSlot(event.getId(), guestId, 2));

        // Assert
        assertThat(thrown).isInstanceOf(ConflictException.class)
                .extracting("code").isEqualTo(ErrorCode.UPLOAD_LIMIT_REACHED);
    }

    @Test
    void eachGuestHasTheirOwnLimit() {
        // Arrange
        Event event = EventFixtures.openEvent(1);
        GuestQuotaService sut = serviceFor(event);
        sut.reserveUploadSlot(event.getId(), guestId, 1);

        // Act
        Throwable thrown = catchThrowable(() -> sut.reserveUploadSlot(event.getId(), UUID.randomUUID(), 1));

        // Assert
        assertThat(thrown).isNull();
    }

    @Test
    void bannedDeviceCannotReserveAndKeepsItsQuota() {
        // Arrange
        Event event = EventFixtures.openEvent(5);
        GuestQuotaService sut = serviceFor(event);
        sut.reserveUploadSlot(event.getId(), guestId, 5);
        guestLimits.setBanned(event.getId(), guestId, true);

        // Act
        Throwable thrown = catchThrowable(() -> sut.reserveUploadSlot(event.getId(), guestId, 5));

        // Assert
        assertThat(thrown).isInstanceOf(ForbiddenException.class)
                .extracting("code").isEqualTo(ErrorCode.GUEST_BANNED);
        assertThat(guestLimits.countUploadsByGuest(event.getId(), guestId)).isEqualTo(1);
    }

    @Test
    void unbannedDeviceUploadsAgain() {
        // Arrange
        Event event = EventFixtures.openEvent(5);
        GuestQuotaService sut = serviceFor(event);
        guestLimits.setBanned(event.getId(), guestId, true);
        guestLimits.setBanned(event.getId(), guestId, false);

        // Act
        Throwable thrown = catchThrowable(() -> sut.reserveUploadSlot(event.getId(), guestId, 5));

        // Assert
        assertThat(thrown).isNull();
    }

    @Test
    void banOnAnotherEventDoesNotApply() {
        // Arrange
        Event event = EventFixtures.openEvent(5);
        GuestQuotaService sut = serviceFor(event);
        guestLimits.setBanned(UUID.randomUUID(), guestId, true);

        // Act
        Throwable thrown = catchThrowable(() -> sut.reserveUploadSlot(event.getId(), guestId, 5));

        // Assert
        assertThat(thrown).isNull();
    }

    @Test
    void quotaShowsTheUploadsLeft() {
        // Arrange
        Event event = EventFixtures.openEvent(10);
        GuestQuotaService sut = serviceFor(event);
        for (int i = 0; i < 3; i++) {
            sut.reserveUploadSlot(event.getId(), guestId, 10);
        }

        // Act
        UploadQuotaResponse quota = sut.getUploadQuota(PUBLIC_CODE, guestId);

        // Assert
        assertThat(quota).isEqualTo(new UploadQuotaResponse(10, 3, 7));
    }

    @Test
    void remainingNeverGoesBelowZeroWhenTheLimitIsLowered() {
        // Arrange: the guest used 3 of 3, then the organizer lowered the limit to 2
        Event event = EventFixtures.openEvent(2);
        GuestQuotaService sut = serviceFor(event);
        for (int i = 0; i < 3; i++) {
            sut.reserveUploadSlot(event.getId(), guestId, 3);
        }

        // Act
        UploadQuotaResponse quota = sut.getUploadQuota(PUBLIC_CODE, guestId);

        // Assert
        assertThat(quota).isEqualTo(new UploadQuotaResponse(2, 3, 0));
    }

    @Test
    void closedEventHasNoQuota() {
        // Arrange
        GuestQuotaService sut = serviceFor(EventFixtures.event(EventStatus.CLOSED, 10));

        // Act
        Throwable thrown = catchThrowable(() -> sut.getUploadQuota(PUBLIC_CODE, guestId));

        // Assert
        assertThat(thrown).isInstanceOf(ConflictException.class)
                .extracting("code").isEqualTo(ErrorCode.EVENT_CLOSED);
    }

    private GuestQuotaService serviceFor(Event event) {
        return new GuestQuotaService(guestLimits, EventFixtures.guestEventService(event));
    }
}
