package com.picturepov.api.guest;

import io.swagger.v3.oas.annotations.media.Schema;

import java.util.UUID;

import static io.swagger.v3.oas.annotations.media.Schema.RequiredMode.REQUIRED;

/** The guest of one device with photos in the event (RF-ORG-12, RN-02): the same name on two devices is two entries. */
public record EventGuestResponse(
        @Schema(requiredMode = REQUIRED, description = "Identifies the device the guest uploaded from") UUID guestId,
        @Schema(requiredMode = REQUIRED, types = {"string", "null"}, description = "Name the device gave; null if none") String name,
        @Schema(requiredMode = REQUIRED, description = "Photos in the review, hidden ones included") int photoCount,
        @Schema(requiredMode = REQUIRED, description = "true if the device can no longer upload to this event") boolean banned
) {
}
