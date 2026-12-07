package com.picturepov.api.zipexport;

import com.picturepov.api.common.logging.CorrelationIdFilter;
import org.slf4j.MDC;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;
import software.amazon.awssdk.services.sqs.SqsClient;
import software.amazon.awssdk.services.sqs.model.MessageAttributeValue;
import software.amazon.awssdk.services.sqs.model.SendMessageRequest;

import java.util.Map;
import java.util.UUID;

/**
 * The worker reads {"exportId":"<uuid>"} and the request's correlationId attribute
 * (apps/zip-export/src/handler.ts).
 */
@Component
class SqsZipExportQueue implements ZipExportQueue {

    static final String CORRELATION_ID_ATTRIBUTE = "correlationId";

    private final SqsClient sqsClient;
    private final String queueUrl;

    SqsZipExportQueue(SqsClient sqsClient, @Value("${app.zips.queue-url}") String queueUrl) {
        this.sqsClient = sqsClient;
        this.queueUrl = queueUrl;
    }

    @Override
    public void send(UUID exportId) {
        if (queueUrl.isBlank()) {
            throw new IllegalStateException("ZIP_EXPORT_QUEUE_URL is not set");
        }
        SendMessageRequest.Builder message = SendMessageRequest.builder()
                .queueUrl(queueUrl)
                .messageBody("{\"exportId\":\"" + exportId + "\"}");
        String correlationId = MDC.get(CorrelationIdFilter.MDC_KEY);
        if (correlationId != null) {
            message.messageAttributes(Map.of(CORRELATION_ID_ATTRIBUTE, MessageAttributeValue.builder()
                    .dataType("String")
                    .stringValue(correlationId)
                    .build()));
        }
        sqsClient.sendMessage(message.build());
    }
}
