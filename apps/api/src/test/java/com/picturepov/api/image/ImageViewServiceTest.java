package com.picturepov.api.image;

import com.picturepov.api.common.error.ErrorCode;
import com.picturepov.api.common.error.NotFoundException;
import com.picturepov.api.event.EventFixtures;
import com.picturepov.api.invitation.InvitationRole;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.EnumSource;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.time.Duration;
import java.time.Instant;
import java.util.Optional;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.catchThrowable;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class ImageViewServiceTest {

    @Mock ImageRepository imageRepository;

    UUID eventId = UUID.randomUUID();
    UUID userId = UUID.randomUUID();

    @ParameterizedTest
    @EnumSource(value = InvitationRole.class, names = {"OWNER", "MODERATOR"})
    void organizerAndModeratorGetASignedLinkThatShowsTheOriginal(InvitationRole role) {
        // Arrange
        ImageViewService sut = serviceFor(role);
        Image photo = ImageFixtures.hidden(ImageFixtures.readyPhoto(eventId, Instant.now()));
        when(imageRepository.findByIdAndEventIdAndStatus(photo.getId(), eventId, ImageStatus.READY)).thenReturn(Optional.of(photo));

        // Act
        ImageViewResponse response = sut.viewLink(eventId, photo.getId(), userId);

        // Assert
        assertThat(response.url())
                .contains("originals/" + eventId + "/" + photo.getId())
                .contains("X-Amz-Signature=")
                .contains("X-Amz-Expires=900")
                .doesNotContain("response-content-disposition");
    }

    @Test
    void photoThatIsMissingFromAnotherEventOrStillProcessingGets404() {
        // Arrange
        ImageViewService sut = serviceFor(InvitationRole.MODERATOR);
        UUID imageId = UUID.randomUUID();
        when(imageRepository.findByIdAndEventIdAndStatus(imageId, eventId, ImageStatus.READY)).thenReturn(Optional.empty());

        // Act
        Throwable thrown = catchThrowable(() -> sut.viewLink(eventId, imageId, userId));

        // Assert
        assertThat(thrown).isInstanceOf(NotFoundException.class)
                .extracting("code").isEqualTo(ErrorCode.IMAGE_NOT_FOUND);
    }

    @Test
    void userWithoutAnAcceptedInvitationGets404() {
        // Arrange
        ImageViewService sut = serviceFor(InvitationRole.OWNER);

        // Act
        Throwable thrown = catchThrowable(() -> sut.viewLink(eventId, UUID.randomUUID(), UUID.randomUUID()));

        // Assert
        assertThat(thrown).isInstanceOf(NotFoundException.class)
                .extracting("code").isEqualTo(ErrorCode.EVENT_NOT_FOUND);
        verifyNoInteractions(imageRepository);
    }

    /** userId holds the role on eventId; anyone else has no access. */
    private ImageViewService serviceFor(InvitationRole role) {
        return new ImageViewService(EventFixtures.eventAccess(eventId, userId, role), new ReadyImages(imageRepository),
                ImageFixtures.photoLinkSigner(), Duration.ofMinutes(15));
    }
}
