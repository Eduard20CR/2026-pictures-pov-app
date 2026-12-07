package com.picturepov.api.event;

import com.picturepov.api.invitation.InvitationRole;
import io.swagger.v3.oas.annotations.media.Schema;
import java.time.LocalDate;
import java.util.UUID;

public record MyEventResponse(
        @Schema(requiredMode = Schema.RequiredMode.REQUIRED) UUID id,
        @Schema(requiredMode = Schema.RequiredMode.REQUIRED) String publicCode,
        @Schema(requiredMode = Schema.RequiredMode.REQUIRED) String name,
        @Schema(requiredMode = Schema.RequiredMode.REQUIRED) LocalDate eventDate,
        @Schema(requiredMode = Schema.RequiredMode.REQUIRED) EventStatus status,
        @Schema(requiredMode = Schema.RequiredMode.REQUIRED, description = "The signed-in user's role on the event") InvitationRole role,
        @Schema(requiredMode = Schema.RequiredMode.REQUIRED, description = "Per-device photo limit (RN-01)") int imagesPerUser,
        @Schema(requiredMode = Schema.RequiredMode.REQUIRED, types = {"integer", "null"}, description = "Informative only; null when not set") Integer expectedGuests,
        @Schema(requiredMode = Schema.RequiredMode.REQUIRED, description = "Event color (RF-ORG-08); events created before the palette may hold another value", example = "#E11D48") String color
) {
    static MyEventResponse from(Event event, InvitationRole role) {
        return new MyEventResponse(event.getId(), event.getPublicCode(), event.getName(),
                event.getEventDate(), event.getStatus(), role, event.getImagesPerUser(), event.getExpectedGuests(), event.getColor());
    }
}
