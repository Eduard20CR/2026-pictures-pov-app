package com.picturepov.api.guest;

import com.picturepov.api.common.error.ConflictException;
import com.picturepov.api.common.error.ErrorCode;
import com.picturepov.api.event.Event;
import com.picturepov.api.event.EventFixtures;
import com.picturepov.api.event.EventStatus;
import org.junit.jupiter.api.Test;

import java.util.UUID;

import static com.picturepov.api.event.EventFixtures.PUBLIC_CODE;
import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.catchThrowable;

class GuestNameServiceTest {

    InMemoryGuestLimits guestLimits = new InMemoryGuestLimits();
    UUID guestId = UUID.randomUUID();

    @Test
    void aNewGuestHasNoName() {
        // Arrange
        GuestNameService sut = serviceFor(EventFixtures.openEvent(10));

        // Act
        GuestNameResponse response = sut.getGuestName(PUBLIC_CODE, guestId);

        // Assert
        assertThat(response.name()).isNull();
    }

    @Test
    void guestSavesTheirNameTrimmed() {
        // Arrange
        GuestNameService sut = serviceFor(EventFixtures.openEvent(10));

        // Act
        sut.saveGuestName(PUBLIC_CODE, guestId, "  María  ");

        // Assert
        assertThat(sut.getGuestName(PUBLIC_CODE, guestId).name()).isEqualTo("María");
    }

    @Test
    void guestChangesTheirName() {
        // Arrange
        GuestNameService sut = serviceFor(EventFixtures.openEvent(10));
        sut.saveGuestName(PUBLIC_CODE, guestId, "María");

        // Act
        sut.saveGuestName(PUBLIC_CODE, guestId, "Mari");

        // Assert
        assertThat(sut.getGuestName(PUBLIC_CODE, guestId).name()).isEqualTo("Mari");
    }

    @Test
    void theNameBelongsToOneDevice() {
        // Arrange
        GuestNameService sut = serviceFor(EventFixtures.openEvent(10));
        sut.saveGuestName(PUBLIC_CODE, guestId, "María");

        // Act
        GuestNameResponse other = sut.getGuestName(PUBLIC_CODE, UUID.randomUUID());

        // Assert
        assertThat(other.name()).isNull();
    }

    @Test
    void aGuestWithoutANameCannotUpload() {
        // Arrange
        Event event = EventFixtures.openEvent(10);
        GuestNameService sut = serviceFor(event);

        // Act
        Throwable thrown = catchThrowable(() -> sut.requireName(event.getId(), guestId));

        // Assert
        assertThat(thrown).isInstanceOf(ConflictException.class)
                .extracting("code").isEqualTo(ErrorCode.GUEST_NAME_REQUIRED);
    }

    @Test
    void aGuestWithANameCanUpload() {
        // Arrange
        Event event = EventFixtures.openEvent(10);
        GuestNameService sut = serviceFor(event);
        sut.saveGuestName(PUBLIC_CODE, guestId, "María");

        // Act
        Throwable thrown = catchThrowable(() -> sut.requireName(event.getId(), guestId));

        // Assert
        assertThat(thrown).isNull();
    }

    @Test
    void aClosedEventRefusesTheName() {
        // Arrange
        GuestNameService sut = serviceFor(EventFixtures.event(EventStatus.CLOSED, 10));

        // Act
        Throwable thrown = catchThrowable(() -> sut.saveGuestName(PUBLIC_CODE, guestId, "María"));

        // Assert
        assertThat(thrown).isInstanceOf(ConflictException.class)
                .extracting("code").isEqualTo(ErrorCode.EVENT_CLOSED);
    }

    private GuestNameService serviceFor(Event event) {
        return new GuestNameService(guestLimits, EventFixtures.guestEventService(event));
    }
}
