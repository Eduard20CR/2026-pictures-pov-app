package com.picturepov.api.image;

import com.picturepov.api.common.error.ErrorCode;
import com.picturepov.api.common.error.NotFoundException;
import com.picturepov.api.event.EventFixtures;
import com.picturepov.api.invitation.InvitationRole;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.access.AccessDeniedException;
import software.amazon.awssdk.services.s3.S3Client;
import software.amazon.awssdk.services.s3.model.DeleteObjectRequest;

import java.time.Instant;
import java.util.Optional;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.catchThrowable;
import static org.mockito.Mockito.times;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class ImageDeletionServiceTest {

    @Mock ImageRepository imageRepository;
    @Mock S3Client s3Client;

    UUID eventId = UUID.randomUUID();
    UUID userId = UUID.randomUUID();

    @Test
    void organizerDeletesThePhotoItsThumbnailAndItsRecord() {
        // Arrange
        ImageDeletionService sut = serviceFor(InvitationRole.OWNER);
        Image photo = ImageFixtures.readyPhoto(eventId, Instant.now());
        when(imageRepository.findByIdAndEventIdAndStatus(photo.getId(), eventId, ImageStatus.READY))
                .thenReturn(Optional.of(photo));

        // Act
        sut.delete(eventId, photo.getId(), userId);

        // Assert
        ArgumentCaptor<DeleteObjectRequest> deleted = ArgumentCaptor.forClass(DeleteObjectRequest.class);
        verify(s3Client, times(2)).deleteObject(deleted.capture());
        assertThat(deleted.getAllValues()).extracting(DeleteObjectRequest::bucket)
                .containsOnly(ImageFixtures.BUCKET);
        assertThat(deleted.getAllValues()).extracting(DeleteObjectRequest::key)
                .containsExactly(photo.getS3Key(), photo.getThumbKey());
        verify(imageRepository).delete(photo);
    }

    @Test
    void moderatorCannotDeleteAPhoto() {
        // Arrange
        ImageDeletionService sut = serviceFor(InvitationRole.MODERATOR);

        // Act
        Throwable thrown = catchThrowable(() -> sut.delete(eventId, UUID.randomUUID(), userId));

        // Assert
        assertThat(thrown).isInstanceOf(AccessDeniedException.class);
        verifyNoInteractions(imageRepository, s3Client);
    }

    @Test
    void photoThatIsMissingFromAnotherEventOrStillProcessingGets404() {
        // Arrange
        ImageDeletionService sut = serviceFor(InvitationRole.OWNER);
        UUID imageId = UUID.randomUUID();
        when(imageRepository.findByIdAndEventIdAndStatus(imageId, eventId, ImageStatus.READY))
                .thenReturn(Optional.empty());

        // Act
        Throwable thrown = catchThrowable(() -> sut.delete(eventId, imageId, userId));

        // Assert
        assertThat(thrown).isInstanceOf(NotFoundException.class)
                .extracting("code").isEqualTo(ErrorCode.IMAGE_NOT_FOUND);
        verifyNoInteractions(s3Client);
    }

    /** userId holds the role on eventId; anyone else has no access. */
    private ImageDeletionService serviceFor(InvitationRole role) {
        return new ImageDeletionService(EventFixtures.eventAccess(eventId, userId, role), imageRepository,
                new ReadyImages(imageRepository), s3Client, ImageFixtures.BUCKET);
    }
}
