package com.picturepov.api.guest;

import com.picturepov.api.common.error.ConflictException;
import com.picturepov.api.common.error.ErrorCode;
import com.picturepov.api.common.error.NotFoundException;
import com.picturepov.api.event.Event;
import com.picturepov.api.event.EventFixtures;
import com.picturepov.api.event.EventStatus;
import org.junit.jupiter.api.Test;

import java.util.UUID;

import static com.picturepov.api.event.EventFixtures.PUBLIC_CODE;
import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.catchThrowable;

class GuestBanServiceTest {

    InMemoryGuestLimits guestLimits = new InMemoryGuestLimits();
    UUID guestId = UUID.randomUUID();

    @Test
    void aDeviceIsNotBannedByDefault() {
        // Arrange
        GuestBanService sut = serviceFor(EventFixtures.openEvent(10));

        // Act
        GuestBanResponse response = sut.getBan(PUBLIC_CODE, guestId);

        // Assert
        assertThat(response.banned()).isFalse();
    }

    @Test
    void aBannedDeviceIsToldItIsBanned() {
        // Arrange
        Event event = EventFixtures.openEvent(10);
        GuestBanService sut = serviceFor(event);
        guestLimits.setBanned(event.getId(), guestId, true);

        // Act
        GuestBanResponse response = sut.getBan(PUBLIC_CODE, guestId);

        // Assert
        assertThat(response.banned()).isTrue();
    }

    @Test
    void aBanOnAnotherEventDoesNotShow() {
        // Arrange
        GuestBanService sut = serviceFor(EventFixtures.openEvent(10));
        guestLimits.setBanned(UUID.randomUUID(), guestId, true);

        // Act
        GuestBanResponse response = sut.getBan(PUBLIC_CODE, guestId);

        // Assert
        assertThat(response.banned()).isFalse();
    }

    @Test
    void anUnknownEventAnswers404() {
        // Arrange
        GuestBanService sut = serviceFor(EventFixtures.openEvent(10));

        // Act
        Throwable thrown = catchThrowable(() -> sut.getBan("unknown", guestId));

        // Assert
        assertThat(thrown).isInstanceOf(NotFoundException.class)
                .extracting("code").isEqualTo(ErrorCode.EVENT_NOT_FOUND);
    }

    @Test
    void aClosedEventAnswersClosed() {
        // Arrange
        GuestBanService sut = serviceFor(EventFixtures.event(EventStatus.CLOSED, 10));

        // Act
        Throwable thrown = catchThrowable(() -> sut.getBan(PUBLIC_CODE, guestId));

        // Assert
        assertThat(thrown).isInstanceOf(ConflictException.class)
                .extracting("code").isEqualTo(ErrorCode.EVENT_CLOSED);
    }

    private GuestBanService serviceFor(Event event) {
        return new GuestBanService(guestLimits, EventFixtures.guestEventService(event));
    }
}
