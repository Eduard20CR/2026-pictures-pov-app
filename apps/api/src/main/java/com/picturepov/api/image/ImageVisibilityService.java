package com.picturepov.api.image;

import com.picturepov.api.common.error.ErrorCode;
import com.picturepov.api.common.error.NotFoundException;
import com.picturepov.api.event.EventAccess;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.UUID;

/** Hiding a photo from the gallery and showing it again (RF-ORG-16, RF-ORG-17, RF-MOD-06). Quota is untouched (RN-03). */
@Service
class ImageVisibilityService {

    private final EventAccess eventAccess;
    private final ImageRepository imageRepository;

    ImageVisibilityService(EventAccess eventAccess, ImageRepository imageRepository) {
        this.eventAccess = eventAccess;
        this.imageRepository = imageRepository;
    }

    /** Organizer and moderator alike; 404 if the user holds no Accepted invitation or the photo is not the event's. */
    @Transactional
    void setHidden(UUID eventId, UUID imageId, UUID userId, boolean hidden) {
        eventAccess.getUserRoleInEvent(eventId, userId);
        // Any status: a photo hidden while processing stays hidden once ready.
        Image image = imageRepository.findByIdAndEventId(imageId, eventId)
                .orElseThrow(() -> new NotFoundException(ErrorCode.IMAGE_NOT_FOUND, "Image not found"));
        image.setHidden(hidden);
    }
}
