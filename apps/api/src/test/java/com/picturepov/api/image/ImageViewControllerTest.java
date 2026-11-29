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

import java.util.UUID;

import static org.mockito.Mockito.verifyNoInteractions;
import static org.mockito.Mockito.when;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.jwt;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

/** The HTTP contract only; the view rules are in ImageViewServiceTest. */
@WebMvcTest(ImageViewController.class)
@Import(WebLayerTestConfiguration.class)
class ImageViewControllerTest {

    static final String PATH = "/me/events/{id}/images/{imageId}/view";

    @Autowired MockMvc mockMvc;
    @MockitoBean ImageViewService imageViewService;

    UUID eventId = UUID.randomUUID();
    UUID imageId = UUID.randomUUID();
    UUID userId = UUID.randomUUID();

    @Test
    void signedInUserGets200WithTheSignedLink() throws Exception {
        // Arrange
        when(imageViewService.viewLink(eventId, imageId, userId)).thenReturn(new ImageViewResponse("https://signed"));

        // Act
        ResultActions result = mockMvc.perform(get(PATH, eventId, imageId).with(signedIn()));

        // Assert
        result.andExpect(status().isOk())
                .andExpect(jsonPath("$.url").value("https://signed"));
    }

    @Test
    void missingPhotoAnswers404WithItsCode() throws Exception {
        // Arrange
        when(imageViewService.viewLink(eventId, imageId, userId))
                .thenThrow(new NotFoundException(ErrorCode.IMAGE_NOT_FOUND, "Image not found"));

        // Act
        ResultActions result = mockMvc.perform(get(PATH, eventId, imageId).with(signedIn()));

        // Assert
        result.andExpect(status().isNotFound())
                .andExpect(jsonPath("$.code").value("IMAGE_NOT_FOUND"));
    }

    @Test
    void anonymousCallerGets401() throws Exception {
        // Act
        ResultActions result = mockMvc.perform(get(PATH, eventId, imageId));

        // Assert
        result.andExpect(status().isUnauthorized());
        verifyNoInteractions(imageViewService);
    }

    private RequestPostProcessor signedIn() {
        return jwt().jwt(token -> token.subject(userId.toString()));
    }
}
