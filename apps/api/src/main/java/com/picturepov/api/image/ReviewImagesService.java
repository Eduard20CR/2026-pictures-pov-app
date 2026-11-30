package com.picturepov.api.image;

import com.picturepov.api.event.EventAccess;
import com.picturepov.api.guest.GuestNameService;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.data.domain.Limit;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Duration;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.UUID;
import java.util.stream.Collectors;

/** The review: every photo of an event, hidden ones included (RF-ORG-10, RF-MOD-02). */
@Service
class ReviewImagesService {

    private final EventAccess eventAccess;
    private final ImageRepository imageRepository;
    private final GuestNameService guestNameService;
    private final PhotoLinkSigner photoLinkSigner;
    private final Duration thumbnailUrlTtl;

    ReviewImagesService(EventAccess eventAccess,
                        ImageRepository imageRepository,
                        GuestNameService guestNameService,
                        PhotoLinkSigner photoLinkSigner,
                        @Value("${app.photos.thumbnail-url-ttl}") Duration thumbnailUrlTtl) {
        this.eventAccess = eventAccess;
        this.imageRepository = imageRepository;
        this.guestNameService = guestNameService;
        this.photoLinkSigner = photoLinkSigner;
        this.thumbnailUrlTtl = thumbnailUrlTtl;
    }

    /** cursor is null for the first page; guestId null for every device, else that device's photos only (RF-ORG-12, RF-MOD-03). */
    @Transactional(readOnly = true)
    ReviewImagePage listImages(UUID eventId, UUID userId, int limit, String cursor, UUID guestId) {
        ImageCursor after = cursor == null ? null : ImageCursor.decode(cursor);
        eventAccess.getUserRoleInEvent(eventId, userId);

        // One extra row says whether another page follows.
        Limit fetch = Limit.of(limit + 1);
        List<Image> images = guestId == null ? eventPage(eventId, after, fetch) : guestPage(eventId, guestId, after, fetch);

        List<Image> page = images.subList(0, Math.min(limit, images.size()));
        String nextCursor = images.size() > limit ? ImageCursor.after(page.getLast()).encode() : null;
        // Read now, not copied at upload, so a renamed guest shows their new name.
        Set<UUID> guestIds = page.stream().map(Image::getGuestId).collect(Collectors.toSet());
        Map<UUID, String> names = guestNameService.findNames(eventId, guestIds);
        List<ReviewImageResponse> items = page.stream()
                .map(image -> new ReviewImageResponse(image.getId(), thumbnailUrl(image), image.isHidden(), image.getCreatedAt(),
                        names.get(image.getGuestId())))
                .toList();
        return new ReviewImagePage(items, nextCursor);
    }

    private List<Image> eventPage(UUID eventId, ImageCursor after, Limit fetch) {
        return after == null
                ? imageRepository.findByEventIdOrderByCreatedAtDescIdDesc(eventId, fetch)
                : imageRepository.findPageAfter(eventId, after.createdAt(), after.id(), fetch);
    }

    private List<Image> guestPage(UUID eventId, UUID guestId, ImageCursor after, Limit fetch) {
        return after == null
                ? imageRepository.findByEventIdAndGuestIdOrderByCreatedAtDescIdDesc(eventId, guestId, fetch)
                : imageRepository.findGuestPageAfter(eventId, guestId, after.createdAt(), after.id(), fetch);
    }

    /** null while the thumbnail is not generated yet. */
    private String thumbnailUrl(Image image) {
        if (image.getThumbKey() == null) {
            return null;
        }
        return photoLinkSigner.viewLink(image.getThumbKey(), thumbnailUrlTtl);
    }
}
