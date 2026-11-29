package com.picturepov.api.guest;

import com.picturepov.api.event.GuestEventService;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.UUID;

/** guest_limits in memory (names included), with the SQL's rule: a slot is reserved while the count is below the limit (GuestLimitRepositoryTest). */
public class InMemoryGuestLimits extends GuestLimitRepository {

    private final Map<List<UUID>, Integer> counts = new HashMap<>();
    private final Map<List<UUID>, String> names = new HashMap<>();

    public InMemoryGuestLimits() {
        super(null);
    }

    public GuestQuotaService guestQuotaService(GuestEventService guestEventService) {
        return new GuestQuotaService(this, guestEventService);
    }

    public GuestNameService guestNameService(GuestEventService guestEventService) {
        return new GuestNameService(this, guestEventService);
    }

    /** The guest gave a name for the event. */
    public void name(UUID eventId, UUID guestId) {
        saveGuestName(eventId, guestId, "Guest");
    }

    @Override
    boolean tryReserveUploadSlot(UUID eventId, UUID guestId, int limit) {
        int used = countUploadsByGuest(eventId, guestId);
        if (used >= limit) {
            return false;
        }
        counts.put(List.of(eventId, guestId), used + 1);
        return true;
    }

    @Override
    int countUploadsByGuest(UUID eventId, UUID guestId) {
        return counts.getOrDefault(List.of(eventId, guestId), 0);
    }

    @Override
    Optional<String> findGuestName(UUID eventId, UUID guestId) {
        return Optional.ofNullable(names.get(List.of(eventId, guestId)));
    }

    @Override
    void saveGuestName(UUID eventId, UUID guestId, String name) {
        names.put(List.of(eventId, guestId), name);
    }
}
