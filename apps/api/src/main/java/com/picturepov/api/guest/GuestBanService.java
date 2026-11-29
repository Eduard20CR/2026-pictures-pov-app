package com.picturepov.api.guest;

import com.picturepov.api.event.Event;
import com.picturepov.api.event.GuestEventService;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.UUID;

/** Tells a guest's device whether it was banned from the event (RF-ORG-25, RN-11). */
@Service
class GuestBanService {

    private final GuestLimitRepository guestLimitRepository;
    private final GuestEventService guestEventService;

    GuestBanService(GuestLimitRepository guestLimitRepository, GuestEventService guestEventService) {
        this.guestLimitRepository = guestLimitRepository;
        this.guestEventService = guestEventService;
    }

    @Transactional(readOnly = true)
    GuestBanResponse getBan(String publicCode, UUID guestId) {
        Event event = guestEventService.getOpenEvent(publicCode);
        return new GuestBanResponse(guestLimitRepository.isBanned(event.getId(), guestId));
    }
}
