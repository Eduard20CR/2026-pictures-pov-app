package com.picturepov.api.guest;

import com.picturepov.api.common.error.ErrorCode;
import com.picturepov.api.common.error.NotFoundException;
import com.picturepov.api.configuration.WebLayerTestConfiguration;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.webmvc.test.autoconfigure.WebMvcTest;
import org.springframework.context.annotation.Import;
import org.springframework.http.MediaType;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.ResultActions;
import org.springframework.test.web.servlet.request.MockHttpServletRequestBuilder;
import org.springframework.test.web.servlet.request.RequestPostProcessor;

import java.util.List;
import java.util.UUID;

import static org.mockito.Mockito.doThrow;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.mockito.Mockito.when;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.jwt;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

/** The HTTP contract only; access and grouping are in EventGuestsServiceTest and GuestLimitRepositoryTest. */
@WebMvcTest(EventGuestsController.class)
@Import(WebLayerTestConfiguration.class)
class EventGuestsControllerTest {

    @Autowired MockMvc mockMvc;
    @MockitoBean EventGuestsService eventGuestsService;

    UUID eventId = UUID.randomUUID();
    UUID userId = UUID.randomUUID();

    @Test
    void listsTheGuestsWith200() throws Exception {
        // Arrange
        UUID ana = UUID.randomUUID();
        UUID unnamed = UUID.randomUUID();
        when(eventGuestsService.listGuests(eventId, userId)).thenReturn(List.of(
                new EventGuestResponse(ana, "Ana", 3, true), new EventGuestResponse(unnamed, null, 1, false)));

        // Act
        ResultActions result = mockMvc.perform(get("/me/events/{id}/guests", eventId).with(signedIn()));

        // Assert
        result.andExpect(status().isOk())
                .andExpect(jsonPath("$[0].guestId").value(ana.toString()))
                .andExpect(jsonPath("$[0].name").value("Ana"))
                .andExpect(jsonPath("$[0].photoCount").value(3))
                .andExpect(jsonPath("$[1].name").isEmpty());
    }

    @Test
    void noAcceptedInvitationAnswers404() throws Exception {
        // Arrange
        when(eventGuestsService.listGuests(eventId, userId))
                .thenThrow(new NotFoundException(ErrorCode.EVENT_NOT_FOUND, "Event not found"));

        // Act
        ResultActions result = mockMvc.perform(get("/me/events/{id}/guests", eventId).with(signedIn()));

        // Assert
        result.andExpect(status().isNotFound())
                .andExpect(jsonPath("$.code").value("EVENT_NOT_FOUND"));
    }

    @Test
    void anonymousCallerGets401() throws Exception {
        // Act
        ResultActions result = mockMvc.perform(get("/me/events/{id}/guests", eventId));

        // Assert
        result.andExpect(status().isUnauthorized());
        verifyNoInteractions(eventGuestsService);
    }

    @Test
    void banningADeviceAnswers204() throws Exception {
        // Arrange
        UUID guestId = UUID.randomUUID();

        // Act
        ResultActions result = mockMvc.perform(patchGuest(guestId, "{\"banned\":true}").with(signedIn()));

        // Assert
        result.andExpect(status().isNoContent());
        verify(eventGuestsService).setBanned(eventId, guestId, userId, true);
    }

    @Test
    void missingBannedAnswers400() throws Exception {
        // Act
        ResultActions result = mockMvc.perform(patchGuest(UUID.randomUUID(), "{}").with(signedIn()));

        // Assert
        result.andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.code").value("VALIDATION_FAILED"));
        verifyNoInteractions(eventGuestsService);
    }

    @Test
    void banningWithoutAnAcceptedInvitationAnswers404() throws Exception {
        // Arrange
        UUID guestId = UUID.randomUUID();
        doThrow(new NotFoundException(ErrorCode.EVENT_NOT_FOUND, "Event not found"))
                .when(eventGuestsService).setBanned(eventId, guestId, userId, true);

        // Act
        ResultActions result = mockMvc.perform(patchGuest(guestId, "{\"banned\":true}").with(signedIn()));

        // Assert
        result.andExpect(status().isNotFound())
                .andExpect(jsonPath("$.code").value("EVENT_NOT_FOUND"));
    }

    @Test
    void anonymousCallerCannotBan() throws Exception {
        // Act
        ResultActions result = mockMvc.perform(patchGuest(UUID.randomUUID(), "{\"banned\":true}"));

        // Assert
        result.andExpect(status().isUnauthorized());
        verifyNoInteractions(eventGuestsService);
    }

    private MockHttpServletRequestBuilder patchGuest(UUID guestId, String body) {
        return patch("/me/events/{id}/guests/{guestId}", eventId, guestId)
                .contentType(MediaType.APPLICATION_JSON).content(body);
    }

    private RequestPostProcessor signedIn() {
        return jwt().jwt(token -> token.subject(userId.toString()));
    }
}
