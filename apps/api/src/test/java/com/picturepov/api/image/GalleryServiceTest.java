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
import org.springframework.data.domain.Limit;

import java.time.Duration;
import java.time.Instant;
import java.util.List;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.catchThrowable;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class GalleryServiceTest {

    static final Instant NOON = Instant.parse("2099-01-01T12:00:00Z");

    @Mock ImageRepository imageRepository;

    UUID eventId = UUID.randomUUID();
    UUID userId = UUID.randomUUID();

    @ParameterizedTest
    @EnumSource(InvitationRole.class)
    void organizerAndModeratorSeeTheLatest200VisiblePhotosWithSignedThumbnails(InvitationRole role) {
        // Arrange
        GalleryService sut = serviceFor(role);
        Image newest = ImageFixtures.readyPhoto(eventId, NOON);
        Image older = ImageFixtures.readyPhoto(eventId, NOON.minusSeconds(60));
        when(imageRepository.findGallery(eventId, Limit.of(200))).thenReturn(List.of(newest, older));

        // Act
        GalleryResponse gallery = sut.gallery(eventId, userId);

        // Assert
        assertThat(gallery.items()).extracting(GalleryPhotoResponse::id).containsExactly(newest.getId(), older.getId());
        assertThat(gallery.items().getFirst().thumbnailUrl())
                .contains("thumbs/" + eventId + "/" + newest.getId() + ".webp")
                .contains("X-Amz-Signature=")
                .contains("X-Amz-Expires=900");
    }

    @Test
    void userWithoutAnAcceptedInvitationGets404() {
        // Arrange
        GalleryService sut = serviceFor(InvitationRole.OWNER);

        // Act
        Throwable thrown = catchThrowable(() -> sut.gallery(eventId, UUID.randomUUID()));

        // Assert
        assertThat(thrown).isInstanceOf(NotFoundException.class)
                .extracting("code").isEqualTo(ErrorCode.EVENT_NOT_FOUND);
        verifyNoInteractions(imageRepository);
    }

    /** userId holds the role on eventId; anyone else has no access. */
    private GalleryService serviceFor(InvitationRole role) {
        return new GalleryService(EventFixtures.eventAccess(eventId, userId, role), imageRepository,
                ImageFixtures.photoLinkSigner(), Duration.ofMinutes(15));
    }
}
