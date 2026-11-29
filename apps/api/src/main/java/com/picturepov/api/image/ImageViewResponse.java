package com.picturepov.api.image;

import io.swagger.v3.oas.annotations.media.Schema;

/** Where to view a photo's original. */
public record ImageViewResponse(
        @Schema(requiredMode = Schema.RequiredMode.REQUIRED,
                description = "Temporary signed link to the original file, shown inline (RNF-SEG-05)") String url
) {
}
