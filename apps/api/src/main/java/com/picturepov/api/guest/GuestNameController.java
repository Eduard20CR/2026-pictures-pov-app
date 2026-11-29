package com.picturepov.api.guest;

import com.picturepov.api.common.error.ApiProblem;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.Schema;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;

import java.util.UUID;

@RestController
@RequestMapping("/events")
class GuestNameController {
    private final GuestNameService guestNameService;

    GuestNameController(GuestNameService guestNameService) {
        this.guestNameService = guestNameService;
    }

    @GetMapping("/{publicCode}/guest-name")
    @ApiResponse(responseCode = "200", description = "Name the current device gave for the event")
    @ApiResponse(responseCode = "404", description = "Event does not exist, is archived or was deleted", content = @Content(mediaType = "application/problem+json", schema = @Schema(implementation = ApiProblem.class)))
    @ApiResponse(responseCode = "409", description = "Event is closed and no longer accepts photos", content = @Content(mediaType = "application/problem+json", schema = @Schema(implementation = ApiProblem.class)))
    GuestNameResponse getGuestName(@PathVariable String publicCode, @RequestAttribute(GuestIdFilter.ATTRIBUTE) UUID guestId) {
        return guestNameService.getGuestName(publicCode, guestId);
    }

    @PutMapping("/{publicCode}/guest-name")
    @ApiResponse(responseCode = "200", description = "The name saved for the current device, trimmed")
    @ApiResponse(responseCode = "400", description = "Name blank or longer than " + GuestNameService.NAME_MAX_LENGTH + " characters", content = @Content(mediaType = "application/problem+json", schema = @Schema(implementation = ApiProblem.class)))
    @ApiResponse(responseCode = "404", description = "Event does not exist, is archived or was deleted", content = @Content(mediaType = "application/problem+json", schema = @Schema(implementation = ApiProblem.class)))
    @ApiResponse(responseCode = "409", description = "Event is closed and no longer accepts photos", content = @Content(mediaType = "application/problem+json", schema = @Schema(implementation = ApiProblem.class)))
    GuestNameResponse saveGuestName(@PathVariable String publicCode,
                                    @Valid @RequestBody GuestNameRequest request,
                                    @RequestAttribute(GuestIdFilter.ATTRIBUTE) UUID guestId) {
        return guestNameService.saveGuestName(publicCode, guestId, request.name());
    }
}
