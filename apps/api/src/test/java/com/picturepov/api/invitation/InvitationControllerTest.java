package com.picturepov.api.invitation;

import com.picturepov.api.common.error.ConflictException;
import com.picturepov.api.common.error.ErrorCode;
import com.picturepov.api.common.error.NotFoundException;
import com.picturepov.api.configuration.WebLayerTestConfiguration;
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

import java.util.List;
import java.util.UUID;

import static org.mockito.Mockito.doThrow;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.mockito.Mockito.when;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.jwt;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

/** The HTTP contract only; the invitation rules are in InvitationServiceTest. */
@WebMvcTest(InvitationController.class)
@Import(WebLayerTestConfiguration.class)
class InvitationControllerTest {

    @Autowired MockMvc mockMvc;
    @MockitoBean InvitationService invitationService;

    UUID eventId = UUID.randomUUID();
    UUID userId = UUID.randomUUID();

    @Test
    void invitingAnswers201WithThePendingInvitation() throws Exception {
        // Arrange
        UUID invitationId = UUID.randomUUID();
        when(invitationService.inviteModerator(eventId, userId, "Beto@Example.com")).thenReturn(
                new InvitationResponse(invitationId, "beto@example.com", InvitationRole.MODERATOR, InvitationStatus.PENDING));

        // Act
        ResultActions result = invite("Beto@Example.com");

        // Assert
        result.andExpect(status().isCreated())
                .andExpect(jsonPath("$.id").value(invitationId.toString()))
                .andExpect(jsonPath("$.email").value("beto@example.com"))
                .andExpect(jsonPath("$.role").value("MODERATOR"))
                .andExpect(jsonPath("$.status").value("PENDING"));
    }

    @Test
    void invalidEmailAnswers400AndInvitesNobody() throws Exception {
        // Act
        ResultActions result = invite("not-an-email");

        // Assert
        result.andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.code").value("VALIDATION_FAILED"))
                .andExpect(jsonPath("$.errors[0].field").value("email"));
        verifyNoInteractions(invitationService);
    }

    @Test
    void duplicateInvitationAnswers409WithItsCode() throws Exception {
        // Arrange
        when(invitationService.inviteModerator(eventId, userId, "beto@example.com"))
                .thenThrow(new ConflictException(ErrorCode.INVITATION_ALREADY_EXISTS, "Already invited"));

        // Act
        ResultActions result = invite("beto@example.com");

        // Assert
        result.andExpect(status().isConflict())
                .andExpect(jsonPath("$.code").value("INVITATION_ALREADY_EXISTS"));
    }

    @Test
    void anonymousCallerGets401() throws Exception {
        // Act
        ResultActions result = mockMvc.perform(post("/me/events/{id}/invitations", eventId)
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"email\": \"beto@example.com\"}"));

        // Assert
        result.andExpect(status().isUnauthorized());
        verifyNoInteractions(invitationService);
    }

    @Test
    void listingAnswers200WithTheModeratorsAndTheirStatus() throws Exception {
        // Arrange
        UUID invitationId = UUID.randomUUID();
        when(invitationService.listModerators(eventId, userId)).thenReturn(List.of(
                new InvitationResponse(invitationId, "beto@example.com", InvitationRole.MODERATOR, InvitationStatus.ACCEPTED)));

        // Act
        ResultActions result = mockMvc.perform(get("/me/events/{id}/invitations", eventId).with(signedIn()));

        // Assert
        result.andExpect(status().isOk())
                .andExpect(jsonPath("$[0].id").value(invitationId.toString()))
                .andExpect(jsonPath("$[0].email").value("beto@example.com"))
                .andExpect(jsonPath("$[0].status").value("ACCEPTED"));
    }

    @Test
    void removingAnswers204() throws Exception {
        // Arrange
        UUID invitationId = UUID.randomUUID();

        // Act
        ResultActions result = mockMvc.perform(
                delete("/me/events/{id}/invitations/{invitationId}", eventId, invitationId).with(signedIn()));

        // Assert
        result.andExpect(status().isNoContent());
        verify(invitationService).removeModerator(eventId, invitationId, userId);
    }

    @Test
    void removingAnUnknownInvitationAnswers404WithItsCode() throws Exception {
        // Arrange
        UUID invitationId = UUID.randomUUID();
        doThrow(new NotFoundException(ErrorCode.INVITATION_NOT_FOUND, "Invitation not found"))
                .when(invitationService).removeModerator(eventId, invitationId, userId);

        // Act
        ResultActions result = mockMvc.perform(
                delete("/me/events/{id}/invitations/{invitationId}", eventId, invitationId).with(signedIn()));

        // Assert
        result.andExpect(status().isNotFound())
                .andExpect(jsonPath("$.code").value("INVITATION_NOT_FOUND"));
    }

    @Test
    void moderatorRemovingAnswers403() throws Exception {
        // Arrange
        UUID invitationId = UUID.randomUUID();
        doThrow(new AccessDeniedException("Organizer only"))
                .when(invitationService).removeModerator(eventId, invitationId, userId);

        // Act
        ResultActions result = mockMvc.perform(
                delete("/me/events/{id}/invitations/{invitationId}", eventId, invitationId).with(signedIn()));

        // Assert
        result.andExpect(status().isForbidden());
    }

    private RequestPostProcessor signedIn() {
        return jwt().jwt(token -> token.subject(userId.toString()));
    }

    private ResultActions invite(String email) throws Exception {
        return mockMvc.perform(post("/me/events/{id}/invitations", eventId)
                .with(signedIn())
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"email\": \"" + email + "\"}"));
    }
}
