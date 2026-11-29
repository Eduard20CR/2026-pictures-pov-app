package com.picturepov.api.image;

import com.picturepov.api.event.EventAccess;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Duration;
import java.util.UUID;

/** Viewing one photo's original at full size (RF-ORG-11, RF-MOD-02, RN-08). Originals keep their metadata (RF-SIS-03). */
@Service
class ImageViewService {

    private final EventAccess eventAccess;
    private final ReadyImages readyImages;
    private final PhotoLinkSigner photoLinkSigner;
    private final Duration originalUrlTtl;

    ImageViewService(EventAccess eventAccess,
                     ReadyImages readyImages,
                     PhotoLinkSigner photoLinkSigner,
                     @Value("${app.photos.original-url-ttl}") Duration originalUrlTtl) { // P-12
        this.eventAccess = eventAccess;
        this.readyImages = readyImages;
        this.photoLinkSigner = photoLinkSigner;
        this.originalUrlTtl = originalUrlTtl;
    }

    /** Organizer and moderator alike; 404 if the user holds no Accepted invitation or the photo is not the event's or is still processing. */
    @Transactional(readOnly = true)
    ImageViewResponse viewLink(UUID eventId, UUID imageId, UUID userId) {
        eventAccess.getUserRoleInEvent(eventId, userId);
        Image image = readyImages.require(eventId, imageId);
        return new ImageViewResponse(photoLinkSigner.viewLink(image.getS3Key(), originalUrlTtl));
    }
}
