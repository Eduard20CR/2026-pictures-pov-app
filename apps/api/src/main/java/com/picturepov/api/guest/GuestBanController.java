package com.picturepov.api.guest;

import com.picturepov.api.common.error.ApiProblem;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.Schema;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestAttribute;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.UUID;

@RestController
@RequestMapping("/events")
class GuestBanController {
    private final GuestBanService guestBanService;

    GuestBanController(GuestBanService guestBanService) {
        this.guestBanService = guestBanService;
    }

    @GetMapping("/{publicCode}/guest-ban")
    @ApiResponse(responseCode = "200", description = "Whether the current device was banned from uploading to the event")
    @ApiResponse(responseCode = "404", description = "Event does not exist, is archived or was deleted", content = @Content(mediaType = "application/problem+json", schema = @Schema(implementation = ApiProblem.class)))
    @ApiResponse(responseCode = "409", description = "Event is closed and no longer accepts photos", content = @Content(mediaType = "application/problem+json", schema = @Schema(implementation = ApiProblem.class)))
    GuestBanResponse getBan(@PathVariable String publicCode, @RequestAttribute(GuestIdFilter.ATTRIBUTE) UUID guestId) {
        return guestBanService.getBan(publicCode, guestId);
    }
}
