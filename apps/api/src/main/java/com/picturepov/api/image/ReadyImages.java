package com.picturepov.api.image;

import com.picturepov.api.common.error.ErrorCode;
import com.picturepov.api.common.error.NotFoundException;
import org.springframework.stereotype.Component;

import java.util.UUID;

/** One rule for viewing, downloading and deleting a photo: it must be the event's and processed. */
@Component
class ReadyImages {

    private final ImageRepository imageRepository;

    ReadyImages(ImageRepository imageRepository) {
        this.imageRepository = imageRepository;
    }

    /** 404 if the photo is missing, belongs to another event or is still processing (its files may not be stored yet). */
    Image require(UUID eventId, UUID imageId) {
        return imageRepository.findByIdAndEventIdAndStatus(imageId, eventId, ImageStatus.READY)
                .orElseThrow(() -> new NotFoundException(ErrorCode.IMAGE_NOT_FOUND, "Image not found"));
    }
}
