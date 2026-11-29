package com.picturepov.api.guest;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotNull;

public record UpdateGuestRequest(
        @Schema(requiredMode = Schema.RequiredMode.REQUIRED, description = "true bans the device from uploading to this event; false lifts the ban")
        @NotNull Boolean banned
) {}
