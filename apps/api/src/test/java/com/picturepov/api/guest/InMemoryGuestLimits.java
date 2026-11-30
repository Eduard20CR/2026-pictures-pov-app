package com.picturepov.api.guest;

import com.picturepov.api.event.GuestEventService;

import java.util.Collection;
import java.util.HashMap;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.Set;
import java.util.UUID;

/** guest_limits in memory (names and bans included), with the SQL's rule: a slot is reserved while the count is below the limit (GuestLimitRepositoryTest). */
public class InMemoryGuestLimits extends GuestLimitRepository {

    private final Map<List<UUID>, Integer> counts = new HashMap<>();
    private final Map<List<UUID>, String> names = new HashMap<>();
    private final Set<List<UUID>> bans = new HashSet<>();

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
        name(eventId, guestId, "Guest");
    }

    /** The guest gave this name for the event. */
    public void name(UUID eventId, UUID guestId, String name) {
        saveGuestName(eventId, guestId, name);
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
    Map<UUID, String> findGuestNames(UUID eventId, Collection<UUID> guestIds) {
        Map<UUID, String> found = new HashMap<>();
        guestIds.forEach(guestId -> findGuestName(eventId, guestId).ifPresent(name -> found.put(guestId, name)));
        return found;
    }

    @Override
    void saveGuestName(UUID eventId, UUID guestId, String name) {
        names.put(List.of(eventId, guestId), name);
    }

    @Override
    boolean isBanned(UUID eventId, UUID guestId) {
        return bans.contains(List.of(eventId, guestId));
    }

    @Override
    void setBanned(UUID eventId, UUID guestId, boolean banned) {
        if (banned) {
            bans.add(List.of(eventId, guestId));
        } else {
            bans.remove(List.of(eventId, guestId));
        }
    }
}
