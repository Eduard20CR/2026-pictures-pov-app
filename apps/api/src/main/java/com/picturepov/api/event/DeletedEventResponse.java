package com.picturepov.api.event;

import io.swagger.v3.oas.annotations.media.Schema;
import java.time.Instant;
import java.time.LocalDate;
import java.util.UUID;

/** A Deleted event in the administrator's list (RF-ADM-15); never its photos. */
public record DeletedEventResponse(
        @Schema(requiredMode = Schema.RequiredMode.REQUIRED) UUID id,
        @Schema(requiredMode = Schema.RequiredMode.REQUIRED) String name,
        @Schema(requiredMode = Schema.RequiredMode.REQUIRED) LocalDate eventDate,
        @Schema(description = "Email of the OWNER invitation; null when the event has none") String organizerEmail,
        @Schema(requiredMode = Schema.RequiredMode.REQUIRED) Instant deletedAt
) {}
