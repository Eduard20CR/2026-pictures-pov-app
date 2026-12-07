package com.picturepov.api.zipexport;

import com.picturepov.api.common.logging.CorrelationIdFilter;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.Test;
import org.mockito.ArgumentCaptor;
import org.slf4j.MDC;
import software.amazon.awssdk.services.sqs.SqsClient;
import software.amazon.awssdk.services.sqs.model.SendMessageRequest;

import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.verify;

class SqsZipExportQueueTest {

    SqsClient sqsClient = mock(SqsClient.class);
    SqsZipExportQueue sut = new SqsZipExportQueue(sqsClient, "https://sqs/queue");

    @AfterEach
    void clearMdc() {
        MDC.clear();
    }

    @Test
    void sendsTheRequestCorrelationIdWithTheExport() {
        // Arrange
        UUID exportId = UUID.fromString("00000000-0000-0000-0000-000000000001");
        MDC.put(CorrelationIdFilter.MDC_KEY, "req-1");

        // Act
        sut.send(exportId);

        // Assert
        ArgumentCaptor<SendMessageRequest> sent = ArgumentCaptor.forClass(SendMessageRequest.class);
        verify(sqsClient).sendMessage(sent.capture());
        assertThat(sent.getValue().messageBody()).isEqualTo("{\"exportId\":\"00000000-0000-0000-0000-000000000001\"}");
        assertThat(sent.getValue().messageAttributes().get(SqsZipExportQueue.CORRELATION_ID_ATTRIBUTE).stringValue()).isEqualTo("req-1");
    }

    @Test
    void sendsWithoutCorrelationIdOutsideARequest() {
        // Arrange: no request, so no correlation id in the MDC

        // Act
        sut.send(UUID.randomUUID());

        // Assert
        ArgumentCaptor<SendMessageRequest> sent = ArgumentCaptor.forClass(SendMessageRequest.class);
        verify(sqsClient).sendMessage(sent.capture());
        assertThat(sent.getValue().messageAttributes()).doesNotContainKey(SqsZipExportQueue.CORRELATION_ID_ATTRIBUTE);
    }
}
