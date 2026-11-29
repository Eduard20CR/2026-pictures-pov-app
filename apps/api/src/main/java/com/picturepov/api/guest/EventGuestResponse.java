package com.picturepov.api.guest;

import io.swagger.v3.oas.annotations.media.Schema;

import java.util.UUID;

import static io.swagger.v3.oas.annotations.media.Schema.RequiredMode.REQUIRED;

/** A device that uploaded photos to the event (RF-ORG-12, RN-02). */
public record EventGuestResponse(
        @Schema(requiredMode = REQUIRED, description = "The device's guest id; two devices with the same name are two guests") UUID guestId,
        @Schema(requiredMode = REQUIRED, types = {"string", "null"}, description = "Name the device gave; null if none") String name,
        @Schema(requiredMode = REQUIRED, description = "Photos in the review, hidden ones included") int photoCount
) {
}
