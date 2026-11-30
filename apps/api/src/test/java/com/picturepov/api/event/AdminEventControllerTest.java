package com.picturepov.api.event;

import com.picturepov.api.common.error.ConflictException;
import com.picturepov.api.common.error.ErrorCode;
import com.picturepov.api.common.error.NotFoundException;
import com.picturepov.api.configuration.WebLayerTestConfiguration;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.ValueSource;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.webmvc.test.autoconfigure.WebMvcTest;
import org.springframework.context.annotation.Import;
import org.springframework.http.MediaType;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.ResultActions;
import org.springframework.test.web.servlet.request.MockHttpServletRequestBuilder;
import org.springframework.test.web.servlet.request.RequestPostProcessor;

import java.time.Instant;
import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.mockito.Mockito.when;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.jwt;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

/** The HTTP contract only; the event rules are in AdminEventServiceTest. */
@WebMvcTest(AdminEventController.class)
@Import(WebLayerTestConfiguration.class)
class AdminEventControllerTest {

    @Autowired MockMvc mockMvc;
    @MockitoBean AdminEventService adminEventService;

    AdminEventResponse event = new AdminEventResponse(UUID.randomUUID(), "bodaAnaYLuis0000000000", "Boda Ana y Luis",
            LocalDate.of(2099, 12, 20), EventStatus.OPEN, "ana@example.com", 10, null, null);

    @Test
    void creatingAnEventAnswers201WithTheEvent() throws Exception {
        // Arrange
        when(adminEventService.createEvent(new CreateEventRequest("Boda Ana y Luis", LocalDate.of(2099, 12, 20), "ana@example.com")))
                .thenReturn(event);

        // Act
        ResultActions result = mockMvc.perform(post("/admin/events").with(asAdmin())
                .contentType(MediaType.APPLICATION_JSON)
                .content("""
                        { "name": "Boda Ana y Luis", "eventDate": "2099-12-20", "organizerEmail": "ana@example.com" }
                        """));

        // Assert
        result.andExpect(status().isCreated())
                .andExpect(jsonPath("$.id").value(event.id().toString()))
                .andExpect(jsonPath("$.publicCode").value("bodaAnaYLuis0000000000"))
                .andExpect(jsonPath("$.status").value("OPEN"))
                .andExpect(jsonPath("$.organizerEmail").value("ana@example.com"));
    }

    @Test
    void invalidFieldsAnswer400WithEachFieldAndCreateNothing() throws Exception {
        // Act
        ResultActions result = mockMvc.perform(post("/admin/events").with(asAdmin())
                .contentType(MediaType.APPLICATION_JSON)
                .content("""
                        { "name": "", "organizerEmail": "not-an-email" }
                        """));

        // Assert
        result.andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.code").value("VALIDATION_FAILED"))
                .andExpect(jsonPath("$.errors.length()").value(3));
        verifyNoInteractions(adminEventService);
    }

    @Test
    void listingAnswers200WithTheRequestedPage() throws Exception {
        // Arrange
        when(adminEventService.listAllEvents(1, 5)).thenReturn(new AdminEventPage(List.of(event), 1, 5, 6, 2));

        // Act
        ResultActions result = mockMvc.perform(get("/admin/events").with(asAdmin()).param("page", "1").param("size", "5"));

        // Assert
        result.andExpect(status().isOk())
                .andExpect(jsonPath("$.items[0].name").value("Boda Ana y Luis"))
                .andExpect(jsonPath("$.page").value(1))
                .andExpect(jsonPath("$.totalItems").value(6))
                .andExpect(jsonPath("$.totalPages").value(2));
    }

    @Test
    void listingDeletedEventsAnswers200WithTheRequestedPage() throws Exception {
        // Arrange
        DeletedEventResponse deleted = new DeletedEventResponse(UUID.randomUUID(), "Boda Ana y Luis",
                LocalDate.of(2099, 12, 20), "ana@example.com", Instant.parse("2026-11-20T10:00:00Z"));
        when(adminEventService.listDeletedEvents(1, 5)).thenReturn(new DeletedEventPage(List.of(deleted), 1, 5, 6, 2));

        // Act
        ResultActions result = mockMvc.perform(get("/admin/events/deleted").with(asAdmin()).param("page", "1").param("size", "5"));

        // Assert
        result.andExpect(status().isOk())
                .andExpect(jsonPath("$.items[0].name").value("Boda Ana y Luis"))
                .andExpect(jsonPath("$.items[0].organizerEmail").value("ana@example.com"))
                .andExpect(jsonPath("$.items[0].deletedAt").value("2026-11-20T10:00:00Z"))
                .andExpect(jsonPath("$.page").value(1))
                .andExpect(jsonPath("$.totalPages").value(2));
    }

    @Test
    void nonAdminListingDeletedEventsGets403() throws Exception {
        // Act
        ResultActions result = mockMvc.perform(get("/admin/events/deleted").with(jwt()));

        // Assert
        result.andExpect(status().isForbidden());
        verifyNoInteractions(adminEventService);
    }

    @Test
    void pageSizeOver100Answers400() throws Exception {
        // Act
        ResultActions result = mockMvc.perform(get("/admin/events").with(asAdmin()).param("size", "101"));

        // Assert
        result.andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.code").value("VALIDATION_FAILED"))
                .andExpect(jsonPath("$.errors[0].field").value("size"));
        verifyNoInteractions(adminEventService);
    }

    @Test
    void gettingAnEventAnswers200WithIt() throws Exception {
        // Arrange
        when(adminEventService.getEvent(event.id())).thenReturn(event);

        // Act
        ResultActions result = mockMvc.perform(get("/admin/events/{id}", event.id()).with(asAdmin()));

        // Assert
        result.andExpect(status().isOk())
                .andExpect(jsonPath("$.name").value("Boda Ana y Luis"))
                .andExpect(jsonPath("$.organizerEmail").value("ana@example.com"));
    }

    @Test
    void gettingAMissingEventAnswers404() throws Exception {
        // Arrange
        when(adminEventService.getEvent(event.id())).thenThrow(new NotFoundException(ErrorCode.EVENT_NOT_FOUND, "Event not found"));

        // Act
        ResultActions result = mockMvc.perform(get("/admin/events/{id}", event.id()).with(asAdmin()));

        // Assert
        result.andExpect(status().isNotFound())
                .andExpect(jsonPath("$.code").value("EVENT_NOT_FOUND"));
    }

    @Test
    void gettingTheUsageAnswers200WithCountAndBytes() throws Exception {
        // Arrange
        when(adminEventService.getUsage(event.id())).thenReturn(new EventUsageResponse(2, 5_000_000_000L));

        // Act
        ResultActions result = mockMvc.perform(get("/admin/events/{id}/usage", event.id()).with(asAdmin()));

        // Assert
        result.andExpect(status().isOk())
                .andExpect(jsonPath("$.photoCount").value(2))
                .andExpect(jsonPath("$.totalBytes").value(5_000_000_000L));
    }

    @Test
    void usageOfAMissingOrDeletedEventAnswers404() throws Exception {
        // Arrange
        when(adminEventService.getUsage(event.id())).thenThrow(new NotFoundException(ErrorCode.EVENT_NOT_FOUND, "Event not found"));

        // Act
        ResultActions result = mockMvc.perform(get("/admin/events/{id}/usage", event.id()).with(asAdmin()));

        // Assert
        result.andExpect(status().isNotFound())
                .andExpect(jsonPath("$.code").value("EVENT_NOT_FOUND"));
    }

    @Test
    void nonAdminCannotGetTheUsage() throws Exception {
        // Act
        ResultActions result = mockMvc.perform(get("/admin/events/{id}/usage", event.id()).with(jwt()));

        // Assert
        result.andExpect(status().isForbidden());
        verifyNoInteractions(adminEventService);
    }

    @Test
    void deletingAnEventAnswers204() throws Exception {
        // Act
        ResultActions result = mockMvc.perform(delete("/admin/events/{id}", event.id()).with(asAdmin()));

        // Assert
        result.andExpect(status().isNoContent());
        verify(adminEventService).deleteEvent(event.id());
    }

    @Test
    void nonAdminCannotDeleteAnEvent() throws Exception {
        // Act
        ResultActions result = mockMvc.perform(delete("/admin/events/{id}", event.id()).with(jwt()));

        // Assert
        result.andExpect(status().isForbidden());
        verifyNoInteractions(adminEventService);
    }

    @Test
    void closingAnEventAnswers200WithTheEvent() throws Exception {
        // Arrange
        AdminEventResponse closed = new AdminEventResponse(event.id(), event.publicCode(), event.name(),
                event.eventDate(), EventStatus.CLOSED, event.organizerEmail(), 10, null, null);
        when(adminEventService.changeStatus(event.id(), ChangeableEventStatus.CLOSED)).thenReturn(closed);

        // Act
        ResultActions result = mockMvc.perform(changeStatus("{ \"status\": \"CLOSED\" }").with(asAdmin()));

        // Assert
        result.andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("CLOSED"))
                .andExpect(jsonPath("$.organizerEmail").value("ana@example.com"));
    }

    @ParameterizedTest
    @ValueSource(strings = {"{ \"status\": \"DELETED\" }", "{ \"status\": \"ARCHIVED\" }", "{}"})
    void aStatusOtherThanOpenOrClosedAnswers400(String body) throws Exception {
        // Act
        ResultActions result = mockMvc.perform(changeStatus(body).with(asAdmin()));

        // Assert
        result.andExpect(status().isBadRequest());
        verifyNoInteractions(adminEventService);
    }

    @Test
    void changingTheStatusOfAMissingEventAnswers404() throws Exception {
        // Arrange
        when(adminEventService.changeStatus(event.id(), ChangeableEventStatus.OPEN))
                .thenThrow(new NotFoundException(ErrorCode.EVENT_NOT_FOUND, "Event not found"));

        // Act
        ResultActions result = mockMvc.perform(changeStatus("{ \"status\": \"OPEN\" }").with(asAdmin()));

        // Assert
        result.andExpect(status().isNotFound())
                .andExpect(jsonPath("$.code").value("EVENT_NOT_FOUND"));
    }

    @Test
    void nonAdminCannotChangeTheStatus() throws Exception {
        // Act
        ResultActions result = mockMvc.perform(changeStatus("{ \"status\": \"CLOSED\" }").with(jwt()));

        // Assert
        result.andExpect(status().isForbidden());
        verifyNoInteractions(adminEventService);
    }

    @Test
    void editingAnEventAnswers200WithTheEvent() throws Exception {
        // Arrange
        AdminEventResponse edited = new AdminEventResponse(event.id(), event.publicCode(), "Boda civil",
                LocalDate.of(2020, 1, 31), EventStatus.OPEN, event.organizerEmail(), 25, null, null);
        when(adminEventService.editEvent(event.id(), new EditEventRequest("Boda civil", LocalDate.of(2020, 1, 31), 25, null)))
                .thenReturn(edited);

        // Act
        ResultActions result = mockMvc.perform(editEvent("""
                { "name": "Boda civil", "eventDate": "2020-01-31", "imagesPerUser": 25, "expectedGuests": null }
                """).with(asAdmin()));

        // Assert
        result.andExpect(status().isOk())
                .andExpect(jsonPath("$.name").value("Boda civil"))
                .andExpect(jsonPath("$.imagesPerUser").value(25));
    }

    @ParameterizedTest
    @ValueSource(strings = {
            "{ \"name\": \" \", \"eventDate\": \"2099-12-20\", \"imagesPerUser\": 10 }",
            "{ \"name\": \"Boda\", \"eventDate\": \"2099-02-30\", \"imagesPerUser\": 10 }",
            "{ \"name\": \"Boda\", \"eventDate\": \"2099-12-20\", \"imagesPerUser\": 0 }",
            "{ \"name\": \"Boda\", \"eventDate\": \"2099-12-20\", \"imagesPerUser\": 101 }",
            "{ \"name\": \"Boda\", \"eventDate\": \"2099-12-20\", \"imagesPerUser\": 10, \"expectedGuests\": 0 }",
            "{ \"name\": \"Boda\", \"eventDate\": \"2099-12-20\" }"})
    void invalidEventDataAnswers400AndChangesNothing(String body) throws Exception {
        // Act
        ResultActions result = mockMvc.perform(editEvent(body).with(asAdmin()));

        // Assert
        result.andExpect(status().isBadRequest());
        verifyNoInteractions(adminEventService);
    }

    @Test
    void editingAMissingEventAnswers404() throws Exception {
        // Arrange
        when(adminEventService.editEvent(any(), any()))
                .thenThrow(new NotFoundException(ErrorCode.EVENT_NOT_FOUND, "Event not found"));

        // Act
        ResultActions result = mockMvc.perform(editEvent("""
                { "name": "Boda", "eventDate": "2099-12-20", "imagesPerUser": 10 }
                """).with(asAdmin()));

        // Assert
        result.andExpect(status().isNotFound())
                .andExpect(jsonPath("$.code").value("EVENT_NOT_FOUND"));
    }

    @Test
    void nonAdminCannotEditAnEvent() throws Exception {
        // Act
        ResultActions result = mockMvc.perform(editEvent("""
                { "name": "Boda", "eventDate": "2099-12-20", "imagesPerUser": 10 }
                """).with(jwt()));

        // Assert
        result.andExpect(status().isForbidden());
        verifyNoInteractions(adminEventService);
    }

    @Test
    void reassigningAnEventAnswers200WithTheNewOrganizer() throws Exception {
        // Arrange
        AdminEventResponse reassigned = new AdminEventResponse(event.id(), event.publicCode(), event.name(),
                event.eventDate(), EventStatus.OPEN, "luis@example.com", 10, null, null);
        when(adminEventService.reassignEvent(event.id(), "luis@example.com")).thenReturn(reassigned);

        // Act
        ResultActions result = mockMvc.perform(reassign("{ \"organizerEmail\": \"luis@example.com\" }").with(asAdmin()));

        // Assert
        result.andExpect(status().isOk())
                .andExpect(jsonPath("$.organizerEmail").value("luis@example.com"));
    }

    @ParameterizedTest
    @ValueSource(strings = {"{ \"organizerEmail\": \"not-an-email\" }", "{}"})
    void invalidOrganizerEmailAnswers400(String body) throws Exception {
        // Act
        ResultActions result = mockMvc.perform(reassign(body).with(asAdmin()));

        // Assert
        result.andExpect(status().isBadRequest());
        verifyNoInteractions(adminEventService);
    }

    @Test
    void reassigningToAModeratorAnswers409() throws Exception {
        // Arrange
        when(adminEventService.reassignEvent(event.id(), "mod@example.com"))
                .thenThrow(new ConflictException(ErrorCode.INVITATION_ALREADY_EXISTS, "The email already has an invitation"));

        // Act
        ResultActions result = mockMvc.perform(reassign("{ \"organizerEmail\": \"mod@example.com\" }").with(asAdmin()));

        // Assert
        result.andExpect(status().isConflict())
                .andExpect(jsonPath("$.code").value("INVITATION_ALREADY_EXISTS"));
    }

    @Test
    void nonAdminCannotReassignAnEvent() throws Exception {
        // Act
        ResultActions result = mockMvc.perform(reassign("{ \"organizerEmail\": \"luis@example.com\" }").with(jwt()));

        // Assert
        result.andExpect(status().isForbidden());
        verifyNoInteractions(adminEventService);
    }

    @Test
    void signedInUserWhoIsNotAnAdminGets403() throws Exception {
        // Act
        ResultActions result = mockMvc.perform(post("/admin/events").with(jwt())
                .contentType(MediaType.APPLICATION_JSON)
                .content("{}"));

        // Assert
        result.andExpect(status().isForbidden());
        verifyNoInteractions(adminEventService);
    }

    @Test
    void anonymousCallerGets401() throws Exception {
        // Act
        ResultActions result = mockMvc.perform(get("/admin/events"));

        // Assert
        result.andExpect(status().isUnauthorized());
        verifyNoInteractions(adminEventService);
    }

    private static RequestPostProcessor asAdmin() {
        return jwt().authorities(new SimpleGrantedAuthority("ROLE_admins"));
    }

    private MockHttpServletRequestBuilder changeStatus(String body) {
        return put("/admin/events/{id}/status", event.id()).contentType(MediaType.APPLICATION_JSON).content(body);
    }

    private MockHttpServletRequestBuilder editEvent(String body) {
        return patch("/admin/events/{id}", event.id()).contentType(MediaType.APPLICATION_JSON).content(body);
    }

    private MockHttpServletRequestBuilder reassign(String body) {
        return put("/admin/events/{id}/owner", event.id()).contentType(MediaType.APPLICATION_JSON).content(body);
    }
}
