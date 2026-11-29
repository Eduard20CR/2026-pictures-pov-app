package com.picturepov.api.guest;


import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.transaction.annotation.Transactional;

import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;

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
}
