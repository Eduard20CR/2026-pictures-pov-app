package com.picturepov.api.guest;

import io.swagger.v3.oas.annotations.media.Schema;

import static io.swagger.v3.oas.annotations.media.Schema.RequiredMode.REQUIRED;

public record GuestBanResponse(
        @Schema(requiredMode = REQUIRED, description = "true if the device can no longer upload to this event (RN-11)") boolean banned
) {
}
