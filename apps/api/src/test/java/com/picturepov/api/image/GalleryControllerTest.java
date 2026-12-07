package com.picturepov.api.image;

import com.picturepov.api.common.error.ErrorCode;
import com.picturepov.api.common.error.NotFoundException;
import com.picturepov.api.configuration.WebLayerTestConfiguration;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.webmvc.test.autoconfigure.WebMvcTest;
import org.springframework.context.annotation.Import;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.ResultActions;
import org.springframework.test.web.servlet.request.RequestPostProcessor;

import java.util.List;
import java.util.UUID;

import static org.mockito.Mockito.verifyNoInteractions;
import static org.mockito.Mockito.when;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.jwt;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

/** The HTTP contract only; the gallery rules are in GalleryServiceTest. */
@WebMvcTest(GalleryController.class)
@Import(WebLayerTestConfiguration.class)
class GalleryControllerTest {

    @Autowired MockMvc mockMvc;
    @MockitoBean GalleryService galleryService;

    UUID eventId = UUID.randomUUID();
    UUID userId = UUID.randomUUID();

    @Test
    void galleryAnswers200WithItsPhotos() throws Exception {
        // Arrange
        UUID photo = UUID.randomUUID();
        when(galleryService.gallery(eventId, userId)).thenReturn(new GalleryResponse(List.of(new GalleryPhotoResponse(photo, "https://thumb"))));

        // Act
        ResultActions result = mockMvc.perform(get("/me/events/{id}/gallery", eventId).with(signedIn()));

        // Assert
        result.andExpect(status().isOk())
                .andExpect(jsonPath("$.items[0].id").value(photo.toString()))
                .andExpect(jsonPath("$.items[0].thumbnailUrl").value("https://thumb"));
    }

    @Test
    void eventWithoutAccessAnswers404() throws Exception {
        // Arrange
        when(galleryService.gallery(eventId, userId)).thenThrow(new NotFoundException(ErrorCode.EVENT_NOT_FOUND, "Event not found"));

        // Act
        ResultActions result = mockMvc.perform(get("/me/events/{id}/gallery", eventId).with(signedIn()));

        // Assert
        result.andExpect(status().isNotFound())
                .andExpect(jsonPath("$.code").value("EVENT_NOT_FOUND"));
    }

    @Test
    void anonymousCallerGets401() throws Exception {
        // Act
        ResultActions result = mockMvc.perform(get("/me/events/{id}/gallery", eventId));

        // Assert
        result.andExpect(status().isUnauthorized());
        verifyNoInteractions(galleryService);
    }

    private RequestPostProcessor signedIn() {
        return jwt().jwt(token -> token.subject(userId.toString()));
    }
}
