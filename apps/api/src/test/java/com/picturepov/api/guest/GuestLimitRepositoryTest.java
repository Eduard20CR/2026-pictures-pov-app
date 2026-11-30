package com.picturepov.api.guest;

import com.picturepov.api.TestData;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Map;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.tuple;

@SpringBootTest
@Transactional
public class GuestLimitRepositoryTest {

    @Autowired GuestLimitRepository sut;
    @Autowired JdbcClient jdbc;

    UUID eventId = UUID.randomUUID();
    UUID guestId = UUID.randomUUID();

    @BeforeEach
    void createEvent() {
        jdbc.sql("""
                INSERT INTO events (id, name, color, public_code, event_date, images_per_user, status)
                VALUES (:id, 'Test event', '#000000', :code, DATE '2026-12-12', 2, 'OPEN')
                """)
                .param("id", eventId)
                .param("code", eventId.toString().substring(0, 22))
                .update();
    }

    @Test
    void stopsReservingWhenLimitIsReached(){
        boolean first = sut.tryReserveUploadSlot(eventId, guestId, 2);
        boolean second = sut.tryReserveUploadSlot(eventId, guestId, 2);
        boolean third = sut.tryReserveUploadSlot(eventId, guestId, 2);

        assertThat(first).isTrue();
        assertThat(second).isTrue();
        assertThat(third).isFalse();
        assertThat(sut.countUploadsByGuest(eventId, guestId)).isEqualTo(2);
    }

    @Test
    void reservesNothingWhenLimitIsZero() {
        assertThat(sut.tryReserveUploadSlot(eventId, guestId, 0)).isFalse();
        assertThat(sut.countUploadsByGuest(eventId, guestId)).isEqualTo(0);
    }

    @Test
    void aGuestWithoutARowHasNoName() {
        // Act + Assert
        assertThat(sut.findGuestName(eventId, guestId)).isEmpty();
    }

    @Test
    void savingTheNameAgainChangesItAndKeepsTheUploads() {
        // Arrange
        sut.saveGuestName(eventId, guestId, "María");
        sut.tryReserveUploadSlot(eventId, guestId, 2);

        // Act
        sut.saveGuestName(eventId, guestId, "Mari");

        // Assert
        assertThat(sut.findGuestName(eventId, guestId)).contains("Mari");
        assertThat(sut.countUploadsByGuest(eventId, guestId)).isEqualTo(1);
    }

    @Test
    void aGuestWhoUploadedBeforeNamesHasNoName() {
        // Arrange
        sut.tryReserveUploadSlot(eventId, guestId, 2);

        // Act + Assert
        assertThat(sut.findGuestName(eventId, guestId)).isEmpty();
    }

    @Test
    void findsTheCurrentNamesOfTheGivenDevicesInThisEventOnly() {
        // Arrange
        TestData data = new TestData(jdbc);
        UUID renamed = UUID.randomUUID();
        UUID unnamed = UUID.randomUUID();
        UUID notAsked = UUID.randomUUID();
        UUID otherEvent = data.event();
        sut.saveGuestName(eventId, guestId, "Ana");
        sut.saveGuestName(eventId, renamed, "Beto");
        sut.saveGuestName(eventId, renamed, "Roberto");
        sut.tryReserveUploadSlot(eventId, unnamed, 2);
        sut.saveGuestName(eventId, notAsked, "Carla");
        sut.saveGuestName(otherEvent, unnamed, "Elsewhere");

        // Act
        Map<UUID, String> names = sut.findGuestNames(eventId, List.of(guestId, renamed, unnamed));

        // Assert
        assertThat(names).containsExactlyInAnyOrderEntriesOf(Map.of(guestId, "Ana", renamed, "Roberto"));
    }

    @Test
    void findsNoNamesForNoDevices() {
        // Act + Assert
        assertThat(sut.findGuestNames(eventId, List.of())).isEmpty();
    }

    @Test
    void listsOneGroupPerDeviceWithPhotosSortedByNameUnnamedLast() {
        // Arrange
        TestData data = new TestData(jdbc);
        UUID pedro = UUID.randomUUID();
        UUID otherPedro = UUID.randomUUID();
        UUID ana = UUID.randomUUID();
        UUID unnamed = UUID.randomUUID();
        UUID withoutPhotos = UUID.randomUUID();
        sut.saveGuestName(eventId, pedro, "pedro");
        sut.saveGuestName(eventId, otherPedro, "pedro");
        sut.saveGuestName(eventId, ana, "Ana");
        sut.saveGuestName(eventId, withoutPhotos, "Beto");
        data.photoBy(eventId, pedro, false);
        data.photoBy(eventId, pedro, true);
        data.photoBy(eventId, otherPedro, false);
        data.photoBy(eventId, ana, false);
        data.photoBy(eventId, unnamed, false);
        data.photoBy(data.event(), ana, false);

        // Act
        List<EventGuestResponse> guests = sut.findGuestsWithPhotos(eventId);

        // Assert
        assertThat(guests).extracting(EventGuestResponse::name)
                .containsExactly("Ana", "pedro", "pedro", null);
        assertThat(guests).extracting(EventGuestResponse::guestId, EventGuestResponse::photoCount)
                .containsExactlyInAnyOrder(tuple(ana, 1), tuple(pedro, 2), tuple(otherPedro, 1), tuple(unnamed, 1));
    }

    @Test
    void banningKeepsTheUploadsAndNameAndAppliesToThisEventOnly() {
        // Arrange
        TestData data = new TestData(jdbc);
        UUID otherEvent = data.event();
        sut.saveGuestName(eventId, guestId, "Ana");
        sut.tryReserveUploadSlot(eventId, guestId, 2);

        // Act
        sut.setBanned(eventId, guestId, true);

        // Assert
        assertThat(sut.isBanned(eventId, guestId)).isTrue();
        assertThat(sut.isBanned(otherEvent, guestId)).isFalse();
        assertThat(sut.countUploadsByGuest(eventId, guestId)).isEqualTo(1);
        assertThat(sut.findGuestName(eventId, guestId)).contains("Ana");
    }

    @Test
    void unbanningLiftsTheBan() {
        // Arrange
        sut.setBanned(eventId, guestId, true);

        // Act
        sut.setBanned(eventId, guestId, false);

        // Assert
        assertThat(sut.isBanned(eventId, guestId)).isFalse();
    }

    @Test
    void aDeviceWithoutARowIsNotBanned() {
        // Act & Assert
        assertThat(sut.isBanned(eventId, guestId)).isFalse();
    }

    @Test
    void theGuestListShowsWhichDevicesAreBanned() {
        // Arrange
        TestData data = new TestData(jdbc);
        UUID banned = UUID.randomUUID();
        data.photoBy(eventId, banned, false);
        data.photoBy(eventId, guestId, false);
        sut.setBanned(eventId, banned, true);

        // Act
        List<EventGuestResponse> guests = sut.findGuestsWithPhotos(eventId);

        // Assert
        assertThat(guests).extracting(EventGuestResponse::guestId, EventGuestResponse::banned)
                .containsExactlyInAnyOrder(tuple(banned, true), tuple(guestId, false));
    }
}
