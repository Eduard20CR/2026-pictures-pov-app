package com.picturepov.api.image;

import com.picturepov.api.common.error.ErrorCode;
import com.picturepov.api.common.error.NotFoundException;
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
    private final ImageRepository imageRepository;
    private final PhotoLinkSigner photoLinkSigner;
    private final Duration viewUrlTtl;

    // A single-photo link, as the download (P-12).
    ImageViewService(EventAccess eventAccess,
                     ImageRepository imageRepository,
                     PhotoLinkSigner photoLinkSigner,
                     @Value("${app.photos.download-url-ttl}") Duration viewUrlTtl) {
        this.eventAccess = eventAccess;
        this.imageRepository = imageRepository;
        this.photoLinkSigner = photoLinkSigner;
        this.viewUrlTtl = viewUrlTtl;
    }

    /** Organizer and moderator alike; 404 if the user holds no Accepted invitation or the photo is not the event's or is still processing. */
    @Transactional(readOnly = true)
    ImageViewResponse viewLink(UUID eventId, UUID imageId, UUID userId) {
        eventAccess.getUserRoleInEvent(eventId, userId);
        Image image = imageRepository.findByIdAndEventIdAndStatus(imageId, eventId, ImageStatus.READY)
                .orElseThrow(() -> new NotFoundException(ErrorCode.IMAGE_NOT_FOUND, "Image not found"));
        return new ImageViewResponse(photoLinkSigner.viewLink(image.getS3Key(), viewUrlTtl));
    }
}
