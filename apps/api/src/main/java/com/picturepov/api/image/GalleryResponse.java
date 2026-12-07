package com.picturepov.api.image;

import io.swagger.v3.oas.annotations.media.Schema;

import java.util.List;

/** The gallery's photos, newest first; at most P-14. */
public record GalleryResponse(
        @Schema(requiredMode = Schema.RequiredMode.REQUIRED) List<GalleryPhotoResponse> items
) {
}
