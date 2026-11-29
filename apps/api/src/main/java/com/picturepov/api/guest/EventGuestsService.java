package com.picturepov.api.guest;

import com.picturepov.api.event.EventAccess;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;

/** The devices that uploaded photos to an event, for the review grouped by guest (RF-ORG-12, RF-MOD-03), and banning them (RF-ORG-25, RF-MOD-08). */
@Service
class EventGuestsService {

    private final EventAccess eventAccess;
    private final GuestLimitRepository guestLimitRepository;

    EventGuestsService(EventAccess eventAccess, GuestLimitRepository guestLimitRepository) {
        this.eventAccess = eventAccess;
        this.guestLimitRepository = guestLimitRepository;
    }

    @Transactional(readOnly = true)
    List<EventGuestResponse> listGuests(UUID eventId, UUID userId) {
        eventAccess.getUserRoleInEvent(eventId, userId);
        return guestLimitRepository.findGuestsWithPhotos(eventId);
    }

    /** Organizer and moderator alike; this event only, quota untouched (RN-03). 404 without an Accepted invitation. */
    @Transactional
    void setBanned(UUID eventId, UUID guestId, UUID userId, boolean banned) {
        eventAccess.getUserRoleInEvent(eventId, userId);
        guestLimitRepository.setBanned(eventId, guestId, banned);
    }
}
