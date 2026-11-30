package com.picturepov.api.event;

import com.picturepov.api.invitation.Invitation;
import io.swagger.v3.oas.annotations.media.Schema;
import java.time.Instant;
import java.time.LocalDate;
import java.util.UUID;

public record AdminEventResponse(
        @Schema(requiredMode = Schema.RequiredMode.REQUIRED) UUID id,
        @Schema(requiredMode = Schema.RequiredMode.REQUIRED) String publicCode,
        @Schema(requiredMode = Schema.RequiredMode.REQUIRED) String name,
        @Schema(requiredMode = Schema.RequiredMode.REQUIRED) LocalDate eventDate,
        @Schema(requiredMode = Schema.RequiredMode.REQUIRED) EventStatus status,
        @Schema(description = "Email of the OWNER invitation; null when the event has none") String organizerEmail,
        @Schema(requiredMode = Schema.RequiredMode.REQUIRED, description = "Per-device photo limit (RN-01)") int imagesPerUser,
        @Schema(requiredMode = Schema.RequiredMode.REQUIRED, types = {"integer", "null"}, description = "Informative only; null when not set") Integer expectedGuests,
        @Schema(requiredMode = Schema.RequiredMode.REQUIRED, types = {"string", "null"}, format = "date-time",
                description = "When it was deleted; null unless Deleted (RN-06)") Instant deletedAt
) {
    static AdminEventResponse from(Event event, Invitation ownerInvitation) {
        return new AdminEventResponse(
                event.getId(), event.getPublicCode(), event.getName(),
                event.getEventDate(), event.getStatus(), ownerInvitation.getEmail(),
                event.getImagesPerUser(), event.getExpectedGuests(), event.getDeletedAt());
    }
}