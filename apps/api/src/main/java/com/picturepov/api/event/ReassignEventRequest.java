package com.picturepov.api.event;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record ReassignEventRequest(
        @Schema(requiredMode = Schema.RequiredMode.REQUIRED, example = "luis@example.com")
        @NotBlank @Email @Size(max = 320) String organizerEmail
) {
}
