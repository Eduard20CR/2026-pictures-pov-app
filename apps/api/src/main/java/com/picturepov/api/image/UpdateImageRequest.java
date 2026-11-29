package com.picturepov.api.image;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotNull;

public record UpdateImageRequest(
        @Schema(requiredMode = Schema.RequiredMode.REQUIRED, description = "true hides the photo from the gallery; false shows it again")
        @NotNull Boolean hidden
) {}
