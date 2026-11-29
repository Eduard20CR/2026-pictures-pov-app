package com.picturepov.api.image;

import com.picturepov.api.configuration.WebLayerTestConfiguration;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.webmvc.test.autoconfigure.WebMvcTest;
import org.springframework.context.annotation.Import;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.ResultActions;
import org.springframework.test.web.servlet.request.RequestPostProcessor;

import java.util.UUID;

import static org.mockito.Mockito.doThrow;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.jwt;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

/** The HTTP contract only; the deletion rules are in ImageDeletionServiceTest. */
@WebMvcTest(ImageDeletionController.class)
@Import(WebLayerTestConfiguration.class)
class ImageDeletionControllerTest {

    static final String PATH = "/me/events/{id}/images/{imageId}";

    @Autowired MockMvc mockMvc;
    @MockitoBean ImageDeletionService imageDeletionService;

    UUID eventId = UUID.randomUUID();
    UUID imageId = UUID.randomUUID();
    UUID userId = UUID.randomUUID();

    @Test
    void deletingAPhotoAnswers204() throws Exception {
        // Act
        ResultActions result = mockMvc.perform(delete(PATH, eventId, imageId).with(signedIn()));

        // Assert
        result.andExpect(status().isNoContent());
        verify(imageDeletionService).delete(eventId, imageId, userId);
    }

    @Test
    void moderatorGets403() throws Exception {
        // Arrange
        doThrow(new AccessDeniedException("Organizer only"))
                .when(imageDeletionService).delete(eventId, imageId, userId);

        // Act
        ResultActions result = mockMvc.perform(delete(PATH, eventId, imageId).with(signedIn()));

        // Assert
        result.andExpect(status().isForbidden());
    }

    @Test
    void anonymousCallerGets401() throws Exception {
        // Act
        ResultActions result = mockMvc.perform(delete(PATH, eventId, imageId));

        // Assert
        result.andExpect(status().isUnauthorized());
        verifyNoInteractions(imageDeletionService);
    }

    private RequestPostProcessor signedIn() {
        return jwt().jwt(token -> token.subject(userId.toString()));
    }
}
