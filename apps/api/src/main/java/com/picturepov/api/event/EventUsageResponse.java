package com.picturepov.api.event;

import io.swagger.v3.oas.annotations.media.Schema;

/** An event's photo usage, counted on request and never stored (RF-ADM-08): processed photos, hidden or not; originals only. */
public record EventUsageResponse(
        @Schema(requiredMode = Schema.RequiredMode.REQUIRED) long photoCount,
        @Schema(requiredMode = Schema.RequiredMode.REQUIRED, description = "Total size of the originals, in bytes") long totalBytes
) {
}
