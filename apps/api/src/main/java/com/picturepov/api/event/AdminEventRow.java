package com.picturepov.api.event;

import java.time.Instant;
import java.time.LocalDate;
import java.util.UUID;

/** An event as native SQL returns it: Hibernate does not convert the status column to the enum there. */
record AdminEventRow(UUID id, String publicCode, String name, LocalDate eventDate, String status,
                     String organizerEmail, Integer imagesPerUser, Integer expectedGuests, Instant deletedAt) {

    AdminEventResponse toResponse() {
        return new AdminEventResponse(id, publicCode, name, eventDate, EventStatus.valueOf(status),
                organizerEmail, imagesPerUser, expectedGuests, deletedAt);
    }
}
