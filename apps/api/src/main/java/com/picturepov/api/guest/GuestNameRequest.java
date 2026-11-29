package com.picturepov.api.guest;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record GuestNameRequest(
        @Schema(requiredMode = Schema.RequiredMode.REQUIRED, example = "María")
        @NotBlank @Size(max = GuestNameService.NAME_MAX_LENGTH) String name
) {
    /** Trimmed first, so the limits apply to the name that is stored. */
    public GuestNameRequest {
        name = name == null ? null : name.trim();
    }
}
