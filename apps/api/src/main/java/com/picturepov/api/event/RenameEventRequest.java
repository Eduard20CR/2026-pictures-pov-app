package com.picturepov.api.event;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record RenameEventRequest(
        @Schema(requiredMode = Schema.RequiredMode.REQUIRED, example = "Boda Ana y Luis")
        @NotBlank @Size(max = Event.NAME_MAX_LENGTH) String name
) {
}
