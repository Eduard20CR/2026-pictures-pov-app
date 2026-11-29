package com.picturepov.api.guest;

import com.picturepov.api.configuration.WebLayerTestConfiguration;
import jakarta.servlet.http.Cookie;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.ValueSource;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.webmvc.test.autoconfigure.WebMvcTest;
import org.springframework.context.annotation.Import;
import org.springframework.http.MediaType;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.ResultActions;

import java.util.UUID;

import static org.mockito.Mockito.verifyNoInteractions;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

/** The HTTP contract only; the name rules are in GuestNameServiceTest. */
@WebMvcTest(GuestNameController.class)
@Import(WebLayerTestConfiguration.class)
class GuestNameControllerTest {

    @Autowired MockMvc mockMvc;
    @MockitoBean GuestNameService guestNameService;

    UUID guestId = UUID.randomUUID();

    @Test
    void nameIsAnsweredForTheGuestOfTheCookie() throws Exception {
        // Arrange
        when(guestNameService.getGuestName("abc", guestId)).thenReturn(new GuestNameResponse(null));

        // Act
        ResultActions result = mockMvc.perform(get("/events/{code}/guest-name", "abc").servletPath("/events/abc/guest-name")
                .cookie(new Cookie("guest_id", guestId.toString())));

        // Assert
        result.andExpect(status().isOk())
                .andExpect(jsonPath("$.name").isEmpty());
    }

    @Test
    void guestSavesTheirName() throws Exception {
        // Arrange
        when(guestNameService.saveGuestName("abc", guestId, "María")).thenReturn(new GuestNameResponse("María"));

        // Act
        ResultActions result = putName("{\"name\":\"María\"}");

        // Assert
        result.andExpect(status().isOk())
                .andExpect(jsonPath("$.name").value("María"));
    }

    @Test
    void theLimitCountsTheTrimmedName() throws Exception {
        // Arrange: 40 characters between spaces
        String name = "1234567890123456789012345678901234567890";
        when(guestNameService.saveGuestName("abc", guestId, name)).thenReturn(new GuestNameResponse(name));

        // Act
        ResultActions result = putName("{\"name\":\"  " + name + "  \"}");

        // Assert
        result.andExpect(status().isOk());
    }

    @ParameterizedTest
    @ValueSource(strings = {"{\"name\":\"   \"}", "{}", "{\"name\":\"12345678901234567890123456789012345678901\"}"})
    void invalidNameGets400(String body) throws Exception {
        // Act
        ResultActions result = putName(body);

        // Assert
        result.andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.code").value("VALIDATION_FAILED"));
        verifyNoInteractions(guestNameService);
    }

    private ResultActions putName(String body) throws Exception {
        return mockMvc.perform(put("/events/{code}/guest-name", "abc").servletPath("/events/abc/guest-name")
                .cookie(new Cookie("guest_id", guestId.toString()))
                .contentType(MediaType.APPLICATION_JSON)
                .content(body));
    }
}
