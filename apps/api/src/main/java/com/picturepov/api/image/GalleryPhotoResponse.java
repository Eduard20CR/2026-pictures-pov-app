package com.picturepov.api.image;

import io.swagger.v3.oas.annotations.media.Schema;

import java.util.UUID;

public record GalleryPhotoResponse(
        @Schema(requiredMode = Schema.RequiredMode.REQUIRED) UUID id,
        @Schema(requiredMode = Schema.RequiredMode.REQUIRED, description = "Temporary signed link to the thumbnail (RNF-SEG-05)") String thumbnailUrl
) {
}
