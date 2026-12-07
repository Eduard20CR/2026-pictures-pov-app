package com.picturepov.api.common.logging;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.slf4j.MDC;
import org.springframework.boot.test.system.CapturedOutput;
import org.springframework.boot.test.system.OutputCaptureExtension;
import org.springframework.http.HttpHeaders;
import org.springframework.mock.web.MockFilterChain;
import org.springframework.mock.web.MockHttpServletRequest;
import org.springframework.mock.web.MockHttpServletResponse;

import java.util.UUID;
import java.util.concurrent.atomic.AtomicReference;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatCode;

@ExtendWith(OutputCaptureExtension.class)
class CorrelationIdFilterTest {

    CorrelationIdFilter sut = new CorrelationIdFilter();

    @Test
    void returnsApiGatewayRequestIdAndLogsWithIt(CapturedOutput output) throws Exception {
        // Arrange
        MockHttpServletRequest request = request();
        request.addHeader("x-amzn-request-context", "{\"requestId\":\"Ab1-cD2=\",\"stage\":\"$default\"}");
        MockHttpServletResponse response = new MockHttpServletResponse();
        AtomicReference<String> idDuringRequest = new AtomicReference<>();

        // Act
        sut.doFilter(request, response, new MockFilterChain() {
            @Override
            public void doFilter(jakarta.servlet.ServletRequest req, jakarta.servlet.ServletResponse res) {
                idDuringRequest.set(MDC.get(CorrelationIdFilter.MDC_KEY));
            }
        });

        // Assert
        assertThat(response.getHeader(CorrelationIdFilter.HEADER)).isEqualTo("Ab1-cD2=");
        assertThat(idDuringRequest.get()).isEqualTo("Ab1-cD2=");
        assertThat(MDC.get(CorrelationIdFilter.MDC_KEY)).isNull();
        assertThat(output).contains("GET /api/events/abc/quota 200");
    }

    @Test
    void generatesAnIdWithoutApiGateway() throws Exception {
        // Arrange
        MockHttpServletResponse response = new MockHttpServletResponse();

        // Act
        sut.doFilter(request(), response, new MockFilterChain());

        // Assert
        assertThatCode(() -> UUID.fromString(response.getHeader(CorrelationIdFilter.HEADER))).doesNotThrowAnyException();
    }

    @Test
    void ignoresAnUnsafeRequestId() throws Exception {
        // Arrange
        MockHttpServletRequest request = request();
        request.addHeader("x-amzn-request-context", "{\"requestId\":\"x\\ninjected line\"}");
        MockHttpServletResponse response = new MockHttpServletResponse();

        // Act
        sut.doFilter(request, response, new MockFilterChain());

        // Assert
        assertThatCode(() -> UUID.fromString(response.getHeader(CorrelationIdFilter.HEADER))).doesNotThrowAnyException();
    }

    @Test
    void neverLogsCredentials(CapturedOutput output) throws Exception {
        // Arrange
        MockHttpServletRequest request = request();
        request.addHeader(HttpHeaders.AUTHORIZATION, "Bearer secret-token");
        request.addHeader(HttpHeaders.COOKIE, "guest_id=secret-cookie");
        request.setQueryString("signature=secret-signature");

        // Act
        sut.doFilter(request, new MockHttpServletResponse(), new MockFilterChain());

        // Assert
        assertThat(output).contains("GET /api/events/abc/quota")
                .doesNotContain("secret-token", "secret-cookie", "secret-signature");
    }

    private static MockHttpServletRequest request() {
        return new MockHttpServletRequest("GET", "/api/events/abc/quota");
    }
}
