package com.picturepov.api.image;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.AssertTrue;
import jakarta.validation.constraints.NotNull;

/** Hiding all of one device's photos; showing them all again is not offered. */
public record HideGuestImagesRequest(
        @Schema(requiredMode = Schema.RequiredMode.REQUIRED, description = "Must be true: hides the device's processed photos from the gallery")
        @NotNull @AssertTrue Boolean hidden
) {}
