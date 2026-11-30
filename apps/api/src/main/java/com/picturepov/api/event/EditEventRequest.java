package com.picturepov.api.event;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.*;
import java.time.LocalDate;

/** Replaces every editable field (RF-ADM-03): send them all; a null expectedGuests clears it. */
public record EditEventRequest(
        @Schema(requiredMode = Schema.RequiredMode.REQUIRED, example = "Boda Ana y Luis")
        @NotBlank @Size(max = Event.NAME_MAX_LENGTH) String name,

        @Schema(requiredMode = Schema.RequiredMode.REQUIRED, description = "Any date, past or future", example = "2026-12-20")
        @NotNull LocalDate eventDate,

        @Schema(requiredMode = Schema.RequiredMode.REQUIRED, example = "10")
        @NotNull @Min(1) @Max(Event.IMAGES_PER_USER_MAX) Integer imagesPerUser,

        @Schema(types = {"integer", "null"}, description = "Informative only; null clears it", example = "120")
        @Min(1) Integer expectedGuests
) {
}
