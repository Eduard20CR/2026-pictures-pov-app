package com.picturepov.api.event;

import com.picturepov.api.common.error.ApiProblem;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.Schema;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.util.UUID;

@RestController
@RequestMapping("/admin/events")
class AdminEventController {

    private final AdminEventService adminEventService;

    AdminEventController(AdminEventService adminEventService) {
        this.adminEventService = adminEventService;
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    @ApiResponse(responseCode = "201", description = "Event created Open, with an OWNER invitation for the organizer email")
    @ApiResponse(responseCode = "400", description = "Invalid or missing fields", content = @Content(mediaType = "application/problem+json", schema = @Schema(implementation = ApiProblem.class)))
    @ApiResponse(responseCode = "401", description = "Not signed in", content = @Content(mediaType = "application/problem+json", schema = @Schema(implementation = ApiProblem.class)))
    @ApiResponse(responseCode = "403", description = "Not an administrator", content = @Content(mediaType = "application/problem+json", schema = @Schema(implementation = ApiProblem.class)))
    AdminEventResponse createEvent(@Valid @RequestBody CreateEventRequest request) {
        return adminEventService.createEvent(request);
    }


    @GetMapping
    @ApiResponse(responseCode = "200", description = "All events, newest event date first")
    @ApiResponse(responseCode = "400", description = "Invalid page or size", content = @Content(mediaType = "application/problem+json", schema = @Schema(implementation = ApiProblem.class)))
    @ApiResponse(responseCode = "401", description = "Not signed in", content = @Content(mediaType = "application/problem+json", schema = @Schema(implementation = ApiProblem.class)))
    @ApiResponse(responseCode = "403", description = "Not an administrator", content = @Content(mediaType = "application/problem+json", schema = @Schema(implementation = ApiProblem.class)))
    AdminEventPage listAllEvents(@RequestParam(defaultValue = "0") @Min(0) int page, @RequestParam(defaultValue = "20") @Min(1) @Max(100) int size) {
        return adminEventService.listAllEvents(page, size);
    }

    @GetMapping("/deleted")
    @ApiResponse(responseCode = "200", description = "Deleted events, newest deletion first; never their photos")
    @ApiResponse(responseCode = "400", description = "Invalid page or size", content = @Content(mediaType = "application/problem+json", schema = @Schema(implementation = ApiProblem.class)))
    @ApiResponse(responseCode = "401", description = "Not signed in", content = @Content(mediaType = "application/problem+json", schema = @Schema(implementation = ApiProblem.class)))
    @ApiResponse(responseCode = "403", description = "Not an administrator", content = @Content(mediaType = "application/problem+json", schema = @Schema(implementation = ApiProblem.class)))
    DeletedEventPage listDeletedEvents(@RequestParam(defaultValue = "0") @Min(0) int page, @RequestParam(defaultValue = "20") @Min(1) @Max(100) int size) {
        return adminEventService.listDeletedEvents(page, size);
    }

    @GetMapping("/{eventId}")
    @ApiResponse(responseCode = "200", description = "The event's data with its organizer email, Deleted ones included (read-only); never its photos")
    @ApiResponse(responseCode = "401", description = "Not signed in", content = @Content(mediaType = "application/problem+json", schema = @Schema(implementation = ApiProblem.class)))
    @ApiResponse(responseCode = "403", description = "Not an administrator", content = @Content(mediaType = "application/problem+json", schema = @Schema(implementation = ApiProblem.class)))
    @ApiResponse(responseCode = "404", description = "Event does not exist", content = @Content(mediaType = "application/problem+json", schema = @Schema(implementation = ApiProblem.class)))
    AdminEventResponse getEvent(@PathVariable UUID eventId) {
        return adminEventService.getEvent(eventId);
    }

    @GetMapping("/{eventId}/usage")
    @ApiResponse(responseCode = "200", description = "Processed photos, hidden or not, and their originals' total size, counted now (RF-ADM-08)")
    @ApiResponse(responseCode = "401", description = "Not signed in", content = @Content(mediaType = "application/problem+json", schema = @Schema(implementation = ApiProblem.class)))
    @ApiResponse(responseCode = "403", description = "Not an administrator", content = @Content(mediaType = "application/problem+json", schema = @Schema(implementation = ApiProblem.class)))
    @ApiResponse(responseCode = "404", description = "Event does not exist or was deleted", content = @Content(mediaType = "application/problem+json", schema = @Schema(implementation = ApiProblem.class)))
    EventUsageResponse getUsage(@PathVariable UUID eventId) {
        return adminEventService.getUsage(eventId);
    }

    @PatchMapping("/{eventId}")
    @ApiResponse(responseCode = "200", description = "The event with its new data; send every editable field, a null expectedGuests clears it")
    @ApiResponse(responseCode = "400", description = "Empty name, invalid date, limit outside 1-100 or expected guests below 1", content = @Content(mediaType = "application/problem+json", schema = @Schema(implementation = ApiProblem.class)))
    @ApiResponse(responseCode = "401", description = "Not signed in", content = @Content(mediaType = "application/problem+json", schema = @Schema(implementation = ApiProblem.class)))
    @ApiResponse(responseCode = "403", description = "Not an administrator", content = @Content(mediaType = "application/problem+json", schema = @Schema(implementation = ApiProblem.class)))
    @ApiResponse(responseCode = "404", description = "Event does not exist or was deleted", content = @Content(mediaType = "application/problem+json", schema = @Schema(implementation = ApiProblem.class)))
    AdminEventResponse editEvent(@PathVariable UUID eventId, @Valid @RequestBody EditEventRequest request) {
        return adminEventService.editEvent(eventId, request);
    }

    @PutMapping("/{eventId}/owner")
    @ApiResponse(responseCode = "200", description = "The event with its new organizer email, whose OWNER invitation is Pending; the current email changes nothing")
    @ApiResponse(responseCode = "400", description = "Invalid or missing email", content = @Content(mediaType = "application/problem+json", schema = @Schema(implementation = ApiProblem.class)))
    @ApiResponse(responseCode = "401", description = "Not signed in", content = @Content(mediaType = "application/problem+json", schema = @Schema(implementation = ApiProblem.class)))
    @ApiResponse(responseCode = "403", description = "Not an administrator", content = @Content(mediaType = "application/problem+json", schema = @Schema(implementation = ApiProblem.class)))
    @ApiResponse(responseCode = "404", description = "Event does not exist or was deleted", content = @Content(mediaType = "application/problem+json", schema = @Schema(implementation = ApiProblem.class)))
    @ApiResponse(responseCode = "409", description = "The email holds a MODERATOR invitation to the event; remove it first", content = @Content(mediaType = "application/problem+json", schema = @Schema(implementation = ApiProblem.class)))
    AdminEventResponse reassignEvent(@PathVariable UUID eventId, @Valid @RequestBody ReassignEventRequest request) {
        return adminEventService.reassignEvent(eventId, request.organizerEmail());
    }

    @PutMapping("/{eventId}/status")
    @ApiResponse(responseCode = "200", description = "The event in the requested state; setting its current state changes nothing")
    @ApiResponse(responseCode = "400", description = "Status missing or not OPEN or CLOSED", content = @Content(mediaType = "application/problem+json", schema = @Schema(implementation = ApiProblem.class)))
    @ApiResponse(responseCode = "401", description = "Not signed in", content = @Content(mediaType = "application/problem+json", schema = @Schema(implementation = ApiProblem.class)))
    @ApiResponse(responseCode = "403", description = "Not an administrator", content = @Content(mediaType = "application/problem+json", schema = @Schema(implementation = ApiProblem.class)))
    @ApiResponse(responseCode = "404", description = "Event does not exist or was deleted", content = @Content(mediaType = "application/problem+json", schema = @Schema(implementation = ApiProblem.class)))
    AdminEventResponse changeStatus(@PathVariable UUID eventId, @Valid @RequestBody ChangeEventStatusRequest request) {
        return adminEventService.changeStatus(eventId, request.status());
    }

    @DeleteMapping("/{eventId}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    @ApiResponse(responseCode = "204", description = "Event is Deleted for good (RN-06); its files are purged after P-04")
    @ApiResponse(responseCode = "401", description = "Not signed in", content = @Content(mediaType = "application/problem+json", schema = @Schema(implementation = ApiProblem.class)))
    @ApiResponse(responseCode = "403", description = "Not an administrator", content = @Content(mediaType = "application/problem+json", schema = @Schema(implementation = ApiProblem.class)))
    @ApiResponse(responseCode = "404", description = "Event does not exist or was already deleted", content = @Content(mediaType = "application/problem+json", schema = @Schema(implementation = ApiProblem.class)))
    void deleteEvent(@PathVariable UUID eventId) {
        adminEventService.deleteEvent(eventId);
    }
}
