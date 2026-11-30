package com.picturepov.api.image;

import com.picturepov.api.common.error.ErrorCode;
import com.picturepov.api.common.error.NotFoundException;
import com.picturepov.api.event.EventFixtures;
import com.picturepov.api.invitation.InvitationRole;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.time.Instant;
import java.util.Optional;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.catchThrowable;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class ImageVisibilityServiceTest {

    @Mock ImageRepository imageRepository;

    UUID eventId = UUID.randomUUID();
    UUID userId = UUID.randomUUID();

    @Test
    void organizerHidesAVisiblePhoto() {
        // Arrange
        ImageVisibilityService sut = serviceFor(InvitationRole.OWNER);
        Image photo = ImageFixtures.readyPhoto(eventId, Instant.now());
        when(imageRepository.findByIdAndEventId(photo.getId(), eventId)).thenReturn(Optional.of(photo));

        // Act
        sut.setHidden(eventId, photo.getId(), userId, true);

        // Assert
        assertThat(photo.isHidden()).isTrue();
    }

    @Test
    void moderatorShowsAHiddenPhotoAgain() {
        // Arrange
        ImageVisibilityService sut = serviceFor(InvitationRole.MODERATOR);
        Image photo = ImageFixtures.hidden(ImageFixtures.readyPhoto(eventId, Instant.now()));
        when(imageRepository.findByIdAndEventId(photo.getId(), eventId)).thenReturn(Optional.of(photo));

        // Act
        sut.setHidden(eventId, photo.getId(), userId, false);

        // Assert
        assertThat(photo.isHidden()).isFalse();
    }

    @Test
    void photoThatIsMissingOrFromAnotherEventGets404() {
        // Arrange
        ImageVisibilityService sut = serviceFor(InvitationRole.OWNER);
        UUID imageId = UUID.randomUUID();
        when(imageRepository.findByIdAndEventId(imageId, eventId)).thenReturn(Optional.empty());

        // Act
        Throwable thrown = catchThrowable(() -> sut.setHidden(eventId, imageId, userId, true));

        // Assert
        assertThat(thrown).isInstanceOf(NotFoundException.class)
                .extracting("code").isEqualTo(ErrorCode.IMAGE_NOT_FOUND);
    }

    @Test
    void userWithoutAnAcceptedInvitationGets404() {
        // Arrange
        ImageVisibilityService sut = serviceFor(InvitationRole.OWNER);

        // Act
        Throwable thrown = catchThrowable(() -> sut.setHidden(eventId, UUID.randomUUID(), UUID.randomUUID(), true));

        // Assert
        assertThat(thrown).isInstanceOf(NotFoundException.class)
                .extracting("code").isEqualTo(ErrorCode.EVENT_NOT_FOUND);
        verifyNoInteractions(imageRepository);
    }

    @Test
    void moderatorHidesAllOfADevicesProcessedPhotos() {
        // Arrange
        ImageVisibilityService sut = serviceFor(InvitationRole.MODERATOR);
        UUID guestId = UUID.randomUUID();

        // Act
        sut.hideGuestImages(eventId, guestId, userId);

        // Assert
        verify(imageRepository).hideProcessedGuestImages(eventId, guestId);
    }

    @Test
    void hidingADevicesPhotosWithoutAnAcceptedInvitationGets404() {
        // Arrange
        ImageVisibilityService sut = serviceFor(InvitationRole.OWNER);

        // Act
        Throwable thrown = catchThrowable(() -> sut.hideGuestImages(eventId, UUID.randomUUID(), UUID.randomUUID()));

        // Assert
        assertThat(thrown).isInstanceOf(NotFoundException.class)
                .extracting("code").isEqualTo(ErrorCode.EVENT_NOT_FOUND);
        verifyNoInteractions(imageRepository);
    }

    /** userId holds the role on eventId; anyone else has no access. */
    private ImageVisibilityService serviceFor(InvitationRole role) {
        return new ImageVisibilityService(EventFixtures.eventAccess(eventId, userId, role), imageRepository);
    }
}
