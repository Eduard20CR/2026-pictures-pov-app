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

/** Events as the administrator manages them: create, list, view, open or close, and delete. */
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

    @Transactional(readOnly = true)
    AdminEventResponse getEvent(UUID eventId) {
        return eventRepository.findWithOrganizerEmail(eventId).orElseThrow(AdminEventService::eventNotFound);
    }

    /** Opens or closes guest uploads (RF-ADM-14); a Deleted event is filtered out, so it is a 404. */
    @Transactional
    AdminEventResponse changeStatus(UUID eventId, ChangeableEventStatus status) {
        eventRepository.findById(eventId).orElseThrow(AdminEventService::eventNotFound).changeStatus(status);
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
