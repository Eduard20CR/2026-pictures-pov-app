package com.picturepov.api.image;

import com.picturepov.api.common.error.ApiProblem;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.Schema;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RestController;

import java.util.UUID;

@RestController
class GalleryController {

    /** The signed-in user's id: the token's sub claim. */
    private static final String USER_ID = "T(java.util.UUID).fromString(subject)";

    private final GalleryService galleryService;

    GalleryController(GalleryService galleryService) {
        this.galleryService = galleryService;
    }

    @GetMapping("/me/events/{id}/gallery")
    @ApiResponse(responseCode = "200", description = "The gallery: the latest visible photos (P-14), newest first")
    @ApiResponse(responseCode = "401", description = "Missing or invalid access token",
            content = @Content(mediaType = "application/problem+json", schema = @Schema(implementation = ApiProblem.class)))
    @ApiResponse(responseCode = "404", description = "No Accepted invitation to the event, or it does not exist or was deleted",
            content = @Content(mediaType = "application/problem+json", schema = @Schema(implementation = ApiProblem.class)))
    GalleryResponse gallery(@PathVariable UUID id, @AuthenticationPrincipal(expression = USER_ID) UUID userId) {
        return galleryService.gallery(id, userId);
    }
}
