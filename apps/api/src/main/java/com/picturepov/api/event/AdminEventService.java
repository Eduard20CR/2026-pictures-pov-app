package com.picturepov.api.event;

import com.picturepov.api.common.error.ErrorCode;
import com.picturepov.api.common.error.NotFoundException;
import com.picturepov.api.invitation.Invitation;
import com.picturepov.api.invitation.InvitationService;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.UUID;

/** Events as the administrator manages them: create, list (deleted ones apart), view, count photo usage, edit, reassign, open or close, and delete. */
@Service
class AdminEventService {

    private static final Sort NEWEST_FIRST =
            Sort.by(Sort.Order.desc("eventDate"), Sort.Order.desc("id"));

    private final EventRepository eventRepository;
    private final PublicCodeGenerator publicCodeGenerator;
    private final InvitationService invitationService;

    AdminEventService(EventRepository eventRepository,
                      PublicCodeGenerator publicCodeGenerator,
                      InvitationService invitationService) {
        this.eventRepository = eventRepository;
        this.publicCodeGenerator = publicCodeGenerator;
        this.invitationService = invitationService;
    }

    @Transactional
    AdminEventResponse createEvent(CreateEventRequest request) {
        Event event = eventRepository.save(Event.createOpen(request.name(), request.eventDate(), publicCodeGenerator.generate()));
        Invitation ownerInvitation = invitationService.createOwnerInvitation(event.getId(), request.organizerEmail());
        return AdminEventResponse.from(event, ownerInvitation);
    }

    @Transactional(readOnly = true)
    AdminEventPage listAllEvents(int page, int size) {
        return AdminEventPage.from(eventRepository.findAllWithOrganizerEmail(PageRequest.of(page, size, NEWEST_FIRST)));
    }

    /** RF-ADM-15: newest deletion first, as the query orders them. */
    @Transactional(readOnly = true)
    DeletedEventPage listDeletedEvents(int page, int size) {
        return DeletedEventPage.from(eventRepository.findDeletedWithOrganizerEmail(PageRequest.of(page, size)));
    }

    /** Deleted events too, to read only (RF-ADM-15): every change loads the event through the soft-delete filter. */
    @Transactional(readOnly = true)
    AdminEventResponse getEvent(UUID eventId) {
        return eventRepository.findWithOrganizerEmail(eventId).orElseThrow(AdminEventService::eventNotFound);
    }

    /** RF-ADM-08: counted live on every request, never stored; a Deleted event is filtered out, so it is a 404. */
    @Transactional(readOnly = true)
    EventUsageResponse getUsage(UUID eventId) {
        eventRepository.findById(eventId).orElseThrow(AdminEventService::eventNotFound);
        return eventRepository.findUsage(eventId);
    }

    /** Opens or closes guest uploads (RF-ADM-14); a Deleted event is filtered out, so it is a 404. */
    @Transactional
    AdminEventResponse changeStatus(UUID eventId, ChangeableEventStatus status) {
        eventRepository.findById(eventId).orElseThrow(AdminEventService::eventNotFound).changeStatus(status);
        return getEvent(eventId);
    }

    /** RF-ADM-03: any state but Deleted, which is filtered out and so a 404. */
    @Transactional
    AdminEventResponse editEvent(UUID eventId, EditEventRequest request) {
        eventRepository.findById(eventId).orElseThrow(AdminEventService::eventNotFound)
                .edit(request.name(), request.eventDate(), request.imagesPerUser(), request.expectedGuests());
        return getEvent(eventId);
    }

    /** RF-ADM-03: the new email gets a Pending OWNER invitation (RF-AUT-05); a Deleted event is a 404. */
    @Transactional
    AdminEventResponse reassignEvent(UUID eventId, String organizerEmail) {
        eventRepository.findById(eventId).orElseThrow(AdminEventService::eventNotFound);
        invitationService.replaceOwnerInvitation(eventId, organizerEmail);
        return getEvent(eventId);
    }

    /** A Deleted event is filtered out, so deleting it again is a 404 like any missing event. */
    @Transactional
    void deleteEvent(UUID eventId) {
        eventRepository.findById(eventId).orElseThrow(AdminEventService::eventNotFound).delete();
    }

    private static NotFoundException eventNotFound() {
        return new NotFoundException(ErrorCode.EVENT_NOT_FOUND, "Event not found");
    }
}
