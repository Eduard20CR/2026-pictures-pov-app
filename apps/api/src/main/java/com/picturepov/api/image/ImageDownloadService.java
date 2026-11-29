package com.picturepov.api.image;

import com.picturepov.api.event.EventAccess;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Duration;
import java.util.UUID;

/** Downloading one photo's original (RF-ORG-13, RN-08). */
@Service
class ImageDownloadService {

    private final EventAccess eventAccess;
    private final ReadyImages readyImages;
    private final PhotoLinkSigner photoLinkSigner;
    private final Duration originalUrlTtl;

    ImageDownloadService(EventAccess eventAccess,
                         ReadyImages readyImages,
                         PhotoLinkSigner photoLinkSigner,
                         @Value("${app.photos.original-url-ttl}") Duration originalUrlTtl) {
        this.eventAccess = eventAccess;
        this.readyImages = readyImages;
        this.photoLinkSigner = photoLinkSigner;
        this.originalUrlTtl = originalUrlTtl;
    }

    /** 404 if the user holds no Accepted invitation or the photo is not the event's or is still processing; 403 for a moderator (RN-05). */
    @Transactional(readOnly = true)
    ImageDownloadResponse downloadLink(UUID eventId, UUID imageId, UUID userId) {
        eventAccess.requireOrganizer(eventId, userId);
        Image image = readyImages.require(eventId, imageId);
        return new ImageDownloadResponse(photoLinkSigner.downloadLink(image.getS3Key(), fileName(image), originalUrlTtl));
    }

    private static String fileName(Image image) {
        return image.getId() + ImageTypes.extension(image.getContentType());
    }
}
