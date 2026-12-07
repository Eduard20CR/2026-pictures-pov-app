package com.picturepov.api.image;

import com.picturepov.api.event.EventAccess;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.data.domain.Limit;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Duration;
import java.util.UUID;

/** The gallery: an event's latest visible photos, for organizers and moderators (RF-ORG-24, RF-MOD-02). */
@Service
class GalleryService {

    /** P-14: the gallery shows at most this many photos. */
    static final int GALLERY_SIZE = 200;

    private final EventAccess eventAccess;
    private final ImageRepository imageRepository;
    private final PhotoLinkSigner photoLinkSigner;
    private final Duration thumbnailUrlTtl;

    GalleryService(EventAccess eventAccess,
                   ImageRepository imageRepository,
                   PhotoLinkSigner photoLinkSigner,
                   @Value("${app.photos.thumbnail-url-ttl}") Duration thumbnailUrlTtl) {
        this.eventAccess = eventAccess;
        this.imageRepository = imageRepository;
        this.photoLinkSigner = photoLinkSigner;
        this.thumbnailUrlTtl = thumbnailUrlTtl;
    }

    @Transactional(readOnly = true)
    GalleryResponse gallery(UUID eventId, UUID userId) {
        eventAccess.getUserRoleInEvent(eventId, userId);
        return photosOf(eventId);
    }

    /** Without an access check: the caller has already proved access (a gallery link, #368, will too). */
    private GalleryResponse photosOf(UUID eventId) {
        return new GalleryResponse(imageRepository.findGallery(eventId, Limit.of(GALLERY_SIZE)).stream()
                .map(image -> new GalleryPhotoResponse(image.getId(), photoLinkSigner.viewLink(image.getThumbKey(), thumbnailUrlTtl)))
                .toList());
    }
}
