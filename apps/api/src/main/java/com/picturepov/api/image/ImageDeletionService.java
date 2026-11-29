package com.picturepov.api.image;

import com.picturepov.api.common.error.ErrorCode;
import com.picturepov.api.common.error.NotFoundException;
import com.picturepov.api.event.EventAccess;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import software.amazon.awssdk.services.s3.S3Client;
import software.amazon.awssdk.services.s3.model.DeleteObjectRequest;

import java.util.UUID;

/** Deleting a photo (RF-ORG-18): original, thumbnail and record go at once (RN-07). Quota is untouched (RN-03). */
@Service
class ImageDeletionService {

    private final EventAccess eventAccess;
    private final ImageRepository imageRepository;
    private final S3Client s3Client;
    private final String bucket;

    ImageDeletionService(EventAccess eventAccess, ImageRepository imageRepository, S3Client s3Client,
                         @Value("${app.photos.bucket}") String bucket) {
        this.eventAccess = eventAccess;
        this.imageRepository = imageRepository;
        this.s3Client = s3Client;
        this.bucket = bucket;
    }

    /**
     * Organizer only: 403 for a moderator (RN-05). 404 if the photo is not the event's or is still
     * processing: image-processor would write its thumbnail after the delete.
     */
    @Transactional
    void delete(UUID eventId, UUID imageId, UUID userId) {
        eventAccess.requireOrganizer(eventId, userId);
        Image image = imageRepository.findByIdAndEventIdAndStatus(imageId, eventId, ImageStatus.READY)
                .orElseThrow(() -> new NotFoundException(ErrorCode.IMAGE_NOT_FOUND, "Image not found"));
        imageRepository.delete(image);
        // Inside the transaction: if S3 fails, the record stays and the organizer can retry. S3 deletes are idempotent.
        deleteObject(image.getS3Key());
        deleteObject(image.getThumbKey());
    }

    private void deleteObject(String key) {
        s3Client.deleteObject(DeleteObjectRequest.builder().bucket(bucket).key(key).build());
    }
}
