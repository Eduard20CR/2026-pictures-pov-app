package com.picturepov.api.image;

import com.picturepov.api.configuration.WebLayerTestConfiguration;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.webmvc.test.autoconfigure.WebMvcTest;
import org.springframework.context.annotation.Import;
import org.springframework.http.MediaType;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.ResultActions;
import org.springframework.test.web.servlet.request.RequestPostProcessor;

import java.util.UUID;

import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.jwt;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

/** The HTTP contract only; the hiding rules are in ImageVisibilityServiceTest. */
@WebMvcTest(ImageVisibilityController.class)
@Import(WebLayerTestConfiguration.class)
class ImageVisibilityControllerTest {

    static final String PATH = "/me/events/{id}/images/{imageId}";
    static final String GUEST_PATH = "/me/events/{id}/guests/{guestId}/images";

    @Autowired MockMvc mockMvc;
    @MockitoBean ImageVisibilityService imageVisibilityService;

    UUID eventId = UUID.randomUUID();
    UUID imageId = UUID.randomUUID();
    UUID userId = UUID.randomUUID();

    @Test
    void hidingAPhotoAnswers204() throws Exception {
        // Act
        ResultActions result = mockMvc.perform(patch(PATH, eventId, imageId).with(signedIn())
                .contentType(MediaType.APPLICATION_JSON).content("{\"hidden\":true}"));

        // Assert
        result.andExpect(status().isNoContent());
        verify(imageVisibilityService).setHidden(eventId, imageId, userId, true);
    }

    @Test
    void missingHiddenAnswers400() throws Exception {
        // Act
        ResultActions result = mockMvc.perform(patch(PATH, eventId, imageId).with(signedIn())
                .contentType(MediaType.APPLICATION_JSON).content("{}"));

        // Assert
        result.andExpect(status().isBadRequest());
        verifyNoInteractions(imageVisibilityService);
    }

    @Test
    void anonymousCallerGets401() throws Exception {
        // Act
        ResultActions result = mockMvc.perform(patch(PATH, eventId, imageId)
                .contentType(MediaType.APPLICATION_JSON).content("{\"hidden\":true}"));

        // Assert
        result.andExpect(status().isUnauthorized());
        verifyNoInteractions(imageVisibilityService);
    }

    @Test
    void hidingAllOfADevicesPhotosAnswers204() throws Exception {
        // Arrange
        UUID guestId = UUID.randomUUID();

        // Act
        ResultActions result = mockMvc.perform(patch(GUEST_PATH, eventId, guestId).with(signedIn())
                .contentType(MediaType.APPLICATION_JSON).content("{\"hidden\":true}"));

        // Assert
        result.andExpect(status().isNoContent());
        verify(imageVisibilityService).hideGuestImages(eventId, guestId, userId);
    }

    @Test
    void showingAllOfADevicesPhotosAnswers400() throws Exception {
        // Act
        ResultActions result = mockMvc.perform(patch(GUEST_PATH, eventId, UUID.randomUUID()).with(signedIn())
                .contentType(MediaType.APPLICATION_JSON).content("{\"hidden\":false}"));

        // Assert
        result.andExpect(status().isBadRequest());
        verifyNoInteractions(imageVisibilityService);
    }

    @Test
    void hidingAllWithoutHiddenAnswers400() throws Exception {
        // Act
        ResultActions result = mockMvc.perform(patch(GUEST_PATH, eventId, UUID.randomUUID()).with(signedIn())
                .contentType(MediaType.APPLICATION_JSON).content("{}"));

        // Assert
        result.andExpect(status().isBadRequest());
        verifyNoInteractions(imageVisibilityService);
    }

    private RequestPostProcessor signedIn() {
        return jwt().jwt(token -> token.subject(userId.toString()));
    }
}
