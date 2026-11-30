package com.picturepov.api.image;

import com.picturepov.api.common.error.ApiProblem;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.Schema;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import java.util.UUID;

@RestController
class ImageVisibilityController {

    /** The signed-in user's id: the token's sub claim. */
    private static final String USER_ID = "T(java.util.UUID).fromString(subject)";

    private final ImageVisibilityService imageVisibilityService;

    ImageVisibilityController(ImageVisibilityService imageVisibilityService) {
        this.imageVisibilityService = imageVisibilityService;
    }

    @PatchMapping("/me/events/{id}/images/{imageId}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    @ApiResponse(responseCode = "204", description = "Hidden from the gallery or shown again; it stays in the review and in downloads")
    @ApiResponse(responseCode = "400", description = "hidden missing",
            content = @Content(mediaType = "application/problem+json", schema = @Schema(implementation = ApiProblem.class)))
    @ApiResponse(responseCode = "401", description = "Missing or invalid access token",
            content = @Content(mediaType = "application/problem+json", schema = @Schema(implementation = ApiProblem.class)))
    @ApiResponse(responseCode = "404", description = "No Accepted invitation to the event, it does not exist or was deleted, or the photo is not the event's",
            content = @Content(mediaType = "application/problem+json", schema = @Schema(implementation = ApiProblem.class)))
    void updateImage(@PathVariable UUID id,
                     @PathVariable UUID imageId,
                     @Valid @RequestBody UpdateImageRequest request,
                     @AuthenticationPrincipal(expression = USER_ID) UUID userId) {
        imageVisibilityService.setHidden(id, imageId, userId, request.hidden());
    }

    @PatchMapping("/me/events/{id}/guests/{guestId}/images")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    @ApiResponse(responseCode = "204", description = "The device's processed photos are hidden from the gallery; they stay in the review and in downloads. Photos still processing are left alone")
    @ApiResponse(responseCode = "400", description = "hidden missing or not true",
            content = @Content(mediaType = "application/problem+json", schema = @Schema(implementation = ApiProblem.class)))
    @ApiResponse(responseCode = "401", description = "Missing or invalid access token",
            content = @Content(mediaType = "application/problem+json", schema = @Schema(implementation = ApiProblem.class)))
    @ApiResponse(responseCode = "404", description = "No Accepted invitation to the event, or it does not exist or was deleted",
            content = @Content(mediaType = "application/problem+json", schema = @Schema(implementation = ApiProblem.class)))
    void hideGuestImages(@PathVariable UUID id,
                         @PathVariable UUID guestId,
                         @Valid @RequestBody HideGuestImagesRequest request,
                         @AuthenticationPrincipal(expression = USER_ID) UUID userId) {
        imageVisibilityService.hideGuestImages(id, guestId, userId);
    }
}
