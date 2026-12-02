package com.picturepov.api.user;

import com.picturepov.api.configuration.WebLayerTestConfiguration;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.webmvc.test.autoconfigure.WebMvcTest;
import org.springframework.context.annotation.Import;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.ResultActions;

import java.time.Instant;
import java.util.List;
import java.util.UUID;

import static org.mockito.Mockito.verifyNoInteractions;
import static org.mockito.Mockito.when;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.jwt;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

/** The HTTP contract only; the listing rules are in AdminUserServiceTest. */
@WebMvcTest(AdminUserController.class)
@Import(WebLayerTestConfiguration.class)
class AdminUserControllerTest {

    @Autowired MockMvc mockMvc;
    @MockitoBean AdminUserService adminUserService;

    @Test
    void listingAnswers200WithTheRequestedPageOfMatchingUsers() throws Exception {
        // Arrange
        AdminUserResponse ana = new AdminUserResponse(UUID.randomUUID(), "ana@example.com", Instant.parse("2026-11-02T10:00:00Z"), true);
        when(adminUserService.listUsers("ana", 1, 5)).thenReturn(new AdminUserPage(List.of(ana), 1, 5, 6, 2));

        // Act
        ResultActions result = mockMvc.perform(get("/admin/users")
                .with(jwt().authorities(new SimpleGrantedAuthority("ROLE_admins")))
                .param("email", "ana").param("page", "1").param("size", "5"));

        // Assert
        result.andExpect(status().isOk())
                .andExpect(jsonPath("$.items[0].email").value("ana@example.com"))
                .andExpect(jsonPath("$.items[0].createdAt").value("2026-11-02T10:00:00Z"))
                .andExpect(jsonPath("$.items[0].admin").value(true))
                .andExpect(jsonPath("$.totalItems").value(6))
                .andExpect(jsonPath("$.totalPages").value(2));
    }

    @ParameterizedTest
    @CsvSource({"-1, 20", "0, 0", "0, 101"})
    void invalidPageOrSizeAnswers400(String page, String size) throws Exception {
        // Act
        ResultActions result = mockMvc.perform(get("/admin/users")
                .with(jwt().authorities(new SimpleGrantedAuthority("ROLE_admins")))
                .param("page", page).param("size", size));

        // Assert
        result.andExpect(status().isBadRequest());
        verifyNoInteractions(adminUserService);
    }

    @Test
    void nonAdminCannotListUsers() throws Exception {
        // Act
        ResultActions result = mockMvc.perform(get("/admin/users").with(jwt()));

        // Assert
        result.andExpect(status().isForbidden());
        verifyNoInteractions(adminUserService);
    }
}
