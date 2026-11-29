package com.picturepov.api.guest;

import io.swagger.v3.oas.annotations.media.Schema;

import static io.swagger.v3.oas.annotations.media.Schema.RequiredMode.REQUIRED;

public record GuestNameResponse(
        @Schema(requiredMode = REQUIRED, types = {"string", "null"},
                description = "Name the device gave for the event; null until given") String name
) {
}
