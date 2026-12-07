package com.picturepov.api.event;

import com.fasterxml.jackson.annotation.JsonIgnore;
import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.AssertTrue;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

/** The organizer's edit (RF-ORG-06, RF-ORG-08): send at least one field; a missing field stays as it is. */
public record EditMyEventRequest(
        @Schema(description = "New name, trimmed; not blank", example = "Boda Ana y Luis")
        @Pattern(regexp = "[\\s\\S]*\\S[\\s\\S]*", message = "must not be blank") @Size(max = Event.NAME_MAX_LENGTH) String name,

        @Schema(description = "New event color, from the palette", allowableValues = {
                EventColor.ROSE, EventColor.VIOLET, EventColor.TEAL, EventColor.ORANGE, EventColor.BLUE, EventColor.PINK})
        @Pattern(regexp = EventColor.PATTERN, message = "must be a palette color") String color
) {
    @JsonIgnore
    @Schema(hidden = true)
    @AssertTrue(message = "send name, color or both")
    boolean isAnyFieldSet() {
        return name != null || color != null;
    }
}
