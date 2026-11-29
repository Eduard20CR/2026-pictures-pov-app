package com.picturepov.api.guest;

import com.picturepov.api.common.error.ApiProblem;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.Schema;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.UUID;

@RestController
class EventGuestsController {

    /** The signed-in user's id: the token's sub claim. */
    private static final String USER_ID = "T(java.util.UUID).fromString(subject)";

    private final EventGuestsService eventGuestsService;

    EventGuestsController(EventGuestsService eventGuestsService) {
        this.eventGuestsService = eventGuestsService;
    }

    @GetMapping("/me/events/{id}/guests")
    @ApiResponse(responseCode = "200", description = "One entry per device with photos in the review, by name A-Z, unnamed last. No photo links")
    @ApiResponse(responseCode = "401", description = "Missing or invalid access token",
            content = @Content(mediaType = "application/problem+json", schema = @Schema(implementation = ApiProblem.class)))
    @ApiResponse(responseCode = "404", description = "No Accepted invitation to the event, or it does not exist or was deleted",
            content = @Content(mediaType = "application/problem+json", schema = @Schema(implementation = ApiProblem.class)))
    List<EventGuestResponse> listGuests(@PathVariable UUID id,
                                        @AuthenticationPrincipal(expression = USER_ID) UUID userId) {
        return eventGuestsService.listGuests(id, userId);
    }

    @PatchMapping("/me/events/{id}/guests/{guestId}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    @ApiResponse(responseCode = "204", description = "Banned from uploading to this event, or the ban lifted; its photos and quota stay as they are")
    @ApiResponse(responseCode = "400", description = "banned missing",
            content = @Content(mediaType = "application/problem+json", schema = @Schema(implementation = ApiProblem.class)))
    @ApiResponse(responseCode = "401", description = "Missing or invalid access token",
            content = @Content(mediaType = "application/problem+json", schema = @Schema(implementation = ApiProblem.class)))
    @ApiResponse(responseCode = "404", description = "No Accepted invitation to the event, or it does not exist or was deleted",
            content = @Content(mediaType = "application/problem+json", schema = @Schema(implementation = ApiProblem.class)))
    void updateGuest(@PathVariable UUID id,
                     @PathVariable UUID guestId,
                     @Valid @RequestBody UpdateGuestRequest request,
                     @AuthenticationPrincipal(expression = USER_ID) UUID userId) {
        eventGuestsService.setBanned(id, guestId, userId, request.banned());
    }
}
