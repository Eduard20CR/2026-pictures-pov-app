package com.picturepov.api.guest;

import com.picturepov.api.configuration.WebLayerTestConfiguration;
import jakarta.servlet.http.Cookie;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.webmvc.test.autoconfigure.WebMvcTest;
import org.springframework.context.annotation.Import;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.ResultActions;

import java.util.UUID;

import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

/** The HTTP contract only; the ban rules are in GuestBanServiceTest. */
@WebMvcTest(GuestBanController.class)
@Import(WebLayerTestConfiguration.class)
class GuestBanControllerTest {

    @Autowired MockMvc mockMvc;
    @MockitoBean GuestBanService guestBanService;

    UUID guestId = UUID.randomUUID();

    @Test
    void banIsAnsweredForTheGuestOfTheCookie() throws Exception {
        // Arrange
        when(guestBanService.getBan("abc", guestId)).thenReturn(new GuestBanResponse(true));

        // Act
        ResultActions result = mockMvc.perform(get("/events/{code}/guest-ban", "abc").servletPath("/events/abc/guest-ban")
                .cookie(new Cookie("guest_id", guestId.toString())));

        // Assert
        result.andExpect(status().isOk())
                .andExpect(jsonPath("$.banned").value(true));
    }
}
