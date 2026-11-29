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
class ImageViewController {

    /** The signed-in user's id: the token's sub claim. */
    private static final String USER_ID = "T(java.util.UUID).fromString(subject)";

    private final ImageViewService imageViewService;

    ImageViewController(ImageViewService imageViewService) {
        this.imageViewService = imageViewService;
    }

    @GetMapping("/me/events/{id}/images/{imageId}/view")
    @ApiResponse(responseCode = "200", description = "A temporary signed link that shows the photo's original at full size")
    @ApiResponse(responseCode = "401", description = "Missing or invalid access token",
            content = @Content(mediaType = "application/problem+json", schema = @Schema(implementation = ApiProblem.class)))
    @ApiResponse(responseCode = "404", description = "No Accepted invitation to the event, it does not exist or was deleted, or the photo is not the event's or is still processing",
            content = @Content(mediaType = "application/problem+json", schema = @Schema(implementation = ApiProblem.class)))
    ImageViewResponse viewLink(@PathVariable UUID id,
                               @PathVariable UUID imageId,
                               @AuthenticationPrincipal(expression = USER_ID) UUID userId) {
        return imageViewService.viewLink(id, imageId, userId);
    }
}
