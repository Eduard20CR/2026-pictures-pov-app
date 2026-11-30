package com.picturepov.api.guest;

import com.picturepov.api.common.error.ConflictException;
import com.picturepov.api.common.error.ErrorCode;
import com.picturepov.api.event.Event;
import com.picturepov.api.event.GuestEventService;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Collection;
import java.util.Map;
import java.util.UUID;

/** The name a guest gives per event and device (RF-INV-06); not verified (RN-02). */
@Service
public class GuestNameService {

    static final int NAME_MAX_LENGTH = 40;

    private final GuestLimitRepository guestLimitRepository;
    private final GuestEventService guestEventService;

    GuestNameService(GuestLimitRepository guestLimitRepository, GuestEventService guestEventService) {
        this.guestLimitRepository = guestLimitRepository;
        this.guestEventService = guestEventService;
    }

    /** A guest uploads only once they gave their name for the event. */
    @Transactional(readOnly = true)
    public void requireName(UUID eventId, UUID guestId) {
        if (guestLimitRepository.findGuestName(eventId, guestId).isEmpty()) {
            throw new ConflictException(ErrorCode.GUEST_NAME_REQUIRED, "Give your name before uploading photos");
        }
    }

    /** The current name of each given device in the event, for the review (RF-ORG-10, RF-MOD-02, RF-INV-06); devices that gave none are left out. */
    @Transactional(readOnly = true)
    public Map<UUID, String> findNames(UUID eventId, Collection<UUID> guestIds) {
        return guestLimitRepository.findGuestNames(eventId, guestIds);
    }

    @Transactional(readOnly = true)
    GuestNameResponse getGuestName(String publicCode, UUID guestId) {
        Event event = guestEventService.getOpenEvent(publicCode);
        return new GuestNameResponse(guestLimitRepository.findGuestName(event.getId(), guestId).orElse(null));
    }

    @Transactional
    GuestNameResponse saveGuestName(String publicCode, UUID guestId, String name) {
        Event event = guestEventService.getOpenEvent(publicCode);
        String trimmed = name.trim();
        guestLimitRepository.saveGuestName(event.getId(), guestId, trimmed);
        return new GuestNameResponse(trimmed);
    }
}
