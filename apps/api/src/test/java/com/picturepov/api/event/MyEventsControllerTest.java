package com.picturepov.api.event;

import com.picturepov.api.common.error.ErrorCode;
import com.picturepov.api.common.error.NotFoundException;
import com.picturepov.api.configuration.WebLayerTestConfiguration;
import com.picturepov.api.invitation.InvitationRole;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.webmvc.test.autoconfigure.WebMvcTest;
import org.springframework.context.annotation.Import;
import org.springframework.http.MediaType;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.ResultActions;
import org.springframework.test.web.servlet.request.RequestPostProcessor;

import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

import static org.mockito.Mockito.verifyNoInteractions;
import static org.mockito.Mockito.when;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.jwt;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

/** The HTTP contract only; the access rules are in MyEventsServiceTest and EventAccessTest. */
@WebMvcTest(MyEventsController.class)
@Import(WebLayerTestConfiguration.class)
class MyEventsControllerTest {

    @Autowired MockMvc mockMvc;
    @MockitoBean MyEventsService myEventsService;

    UUID userId = UUID.randomUUID();
    MyEventResponse event = new MyEventResponse(UUID.randomUUID(), "bodaAnaYLuis0000000000", "Boda Ana y Luis",
            LocalDate.of(2099, 12, 12), EventStatus.OPEN, InvitationRole.OWNER, 10, null, "#E11D48");

    @Test
    void listingAnswers200WithTheSignedInUsersEvents() throws Exception {
        // Arrange
        when(myEventsService.listMyEvents(userId)).thenReturn(List.of(event));

        // Act
        ResultActions result = mockMvc.perform(get("/me/events").with(signedIn()));

        // Assert
        result.andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(1))
                .andExpect(jsonPath("$[0].id").value(event.id().toString()))
                .andExpect(jsonPath("$[0].eventDate").value("2099-12-12"))
                .andExpect(jsonPath("$[0].role").value("OWNER"));
    }

    @Test
    void openingAnEventAnswers200WithIt() throws Exception {
        // Arrange
        when(myEventsService.getMyEvent(event.id(), userId)).thenReturn(event);

        // Act
        ResultActions result = mockMvc.perform(get("/me/events/{id}", event.id()).with(signedIn()));

        // Assert
        result.andExpect(status().isOk())
                .andExpect(jsonPath("$.name").value("Boda Ana y Luis"))
                .andExpect(jsonPath("$.status").value("OPEN"))
                .andExpect(jsonPath("$.role").value("OWNER"))
                .andExpect(jsonPath("$.color").value("#E11D48"));
    }

    @Test
    void eventOutOfReachAnswers404WithItsCode() throws Exception {
        // Arrange
        UUID eventId = UUID.randomUUID();
        when(myEventsService.getMyEvent(eventId, userId))
                .thenThrow(new NotFoundException(ErrorCode.EVENT_NOT_FOUND, "Event not found"));

        // Act
        ResultActions result = mockMvc.perform(get("/me/events/{id}", eventId).with(signedIn()));

        // Assert
        result.andExpect(status().isNotFound())
                .andExpect(jsonPath("$.code").value("EVENT_NOT_FOUND"));
    }

    @Test
    void renamingAnEventAnswers200WithIt() throws Exception {
        // Arrange
        when(myEventsService.editEvent(event.id(), userId, "Boda Ana y Luis", null)).thenReturn(event);

        // Act
        ResultActions result = rename(event.id(), "Boda Ana y Luis");

        // Assert
        result.andExpect(status().isOk())
                .andExpect(jsonPath("$.name").value("Boda Ana y Luis"))
                .andExpect(jsonPath("$.role").value("OWNER"));
    }

    @Test
    void blankOrTooLongNameAnswers400AndRenamesNothing() throws Exception {
        // Act
        ResultActions blank = rename(event.id(), "   ");
        ResultActions tooLong = rename(event.id(), "a".repeat(101));

        // Assert
        blank.andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.code").value("VALIDATION_FAILED"))
                .andExpect(jsonPath("$.errors[0].field").value("name"));
        tooLong.andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.errors[0].field").value("name"));
        verifyNoInteractions(myEventsService);
    }

    @Test
    void changingTheColorAnswers200WithIt() throws Exception {
        // Arrange
        when(myEventsService.editEvent(event.id(), userId, null, "#E11D48")).thenReturn(event);

        // Act
        ResultActions result = edit(event.id(), "{\"color\": \"#E11D48\"}");

        // Assert
        result.andExpect(status().isOk())
                .andExpect(jsonPath("$.color").value("#E11D48"));
    }

    @Test
    void anyReadableColorAnswers200() throws Exception {
        // Arrange
        when(myEventsService.editEvent(event.id(), userId, null, "#1e3a8a")).thenReturn(event);

        // Act
        ResultActions result = edit(event.id(), "{\"color\": \"#1e3a8a\"}");

        // Assert
        result.andExpect(status().isOk());
    }

    @Test
    void colorUnreadableWithWhiteTextOrMalformedAnswers400AndChangesNothing() throws Exception {
        // Act
        ResultActions yellow = edit(event.id(), "{\"color\": \"#FFFF00\"}");
        ResultActions named = edit(event.id(), "{\"color\": \"red\"}");
        ResultActions shortHex = edit(event.id(), "{\"color\": \"#123\"}");

        // Assert
        yellow.andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.code").value("VALIDATION_FAILED"))
                .andExpect(jsonPath("$.errors[0].field").value("color"));
        named.andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.errors[0].field").value("color"));
        shortHex.andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.errors[0].field").value("color"));
        verifyNoInteractions(myEventsService);
    }

    @Test
    void emptyEditAnswers400() throws Exception {
        // Act
        ResultActions result = edit(event.id(), "{}");

        // Assert
        result.andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.code").value("VALIDATION_FAILED"));
        verifyNoInteractions(myEventsService);
    }

    @Test
    void moderatorRenamingAnswers403() throws Exception {
        // Arrange
        when(myEventsService.editEvent(event.id(), userId, "Boda de Ana", null))
                .thenThrow(new AccessDeniedException("Organizer only"));

        // Act
        ResultActions result = rename(event.id(), "Boda de Ana");

        // Assert
        result.andExpect(status().isForbidden())
                .andExpect(jsonPath("$.code").value("FORBIDDEN"));
    }

    @Test
    void anonymousCallerGets401() throws Exception {
        // Act
        ResultActions list = mockMvc.perform(get("/me/events"));
        ResultActions open = mockMvc.perform(get("/me/events/{id}", UUID.randomUUID()));
        ResultActions rename = mockMvc.perform(patch("/me/events/{id}", UUID.randomUUID())
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"name\": \"Boda de Ana\"}"));

        // Assert
        list.andExpect(status().isUnauthorized());
        open.andExpect(status().isUnauthorized());
        rename.andExpect(status().isUnauthorized());
        verifyNoInteractions(myEventsService);
    }

    private ResultActions rename(UUID eventId, String name) throws Exception {
        return edit(eventId, "{\"name\": \"" + name + "\"}");
    }

    private ResultActions edit(UUID eventId, String body) throws Exception {
        return mockMvc.perform(patch("/me/events/{id}", eventId)
                .with(signedIn())
                .contentType(MediaType.APPLICATION_JSON)
                .content(body));
    }

    private RequestPostProcessor signedIn() {
        return jwt().jwt(token -> token.subject(userId.toString()));
    }
}
