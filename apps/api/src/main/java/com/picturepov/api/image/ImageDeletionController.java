package com.picturepov.api.image;

import com.picturepov.api.common.error.ApiProblem;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.Schema;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import java.util.UUID;

@RestController
class ImageDeletionController {

    /** The signed-in user's id: the token's sub claim. */
    private static final String USER_ID = "T(java.util.UUID).fromString(subject)";

    private final ImageDeletionService imageDeletionService;

    ImageDeletionController(ImageDeletionService imageDeletionService) {
        this.imageDeletionService = imageDeletionService;
    }

    @DeleteMapping("/me/events/{id}/images/{imageId}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    @ApiResponse(responseCode = "204", description = "Original, thumbnail and record removed at once. Quota is not returned")
    @ApiResponse(responseCode = "401", description = "Missing or invalid access token",
            content = @Content(mediaType = "application/problem+json", schema = @Schema(implementation = ApiProblem.class)))
    @ApiResponse(responseCode = "403", description = "Moderator of the event: deleting is organizer-only",
            content = @Content(mediaType = "application/problem+json", schema = @Schema(implementation = ApiProblem.class)))
    @ApiResponse(responseCode = "404", description = "No Accepted invitation to the event, it does not exist or was deleted, or the photo is not the event's, was already deleted or is still processing",
            content = @Content(mediaType = "application/problem+json", schema = @Schema(implementation = ApiProblem.class)))
    void deleteImage(@PathVariable UUID id,
                     @PathVariable UUID imageId,
                     @AuthenticationPrincipal(expression = USER_ID) UUID userId) {
        imageDeletionService.delete(id, imageId, userId);
    }
}
