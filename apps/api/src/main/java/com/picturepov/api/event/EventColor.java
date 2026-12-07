package com.picturepov.api.event;

import jakarta.validation.Constraint;
import jakarta.validation.ConstraintValidator;
import jakarta.validation.ConstraintValidatorContext;
import jakarta.validation.Payload;

import java.lang.annotation.ElementType;
import java.lang.annotation.Retention;
import java.lang.annotation.RetentionPolicy;
import java.lang.annotation.Target;

/**
 * The event color (RF-ORG-08): any #RRGGBB with at least 4.5:1 contrast with white, the text drawn on it (RNF-USA-04).
 * The web suggests a palette (shared/eventColors.ts) and runs the same check.
 */
final class EventColor {

    static final String DEFAULT = "#E11D48";
    static final String HEX_PATTERN = "#[0-9A-Fa-f]{6}";
    static final double MIN_CONTRAST = 4.5;

    private EventColor() {}

    /** WCAG 2.1 contrast ratio between a #RRGGBB color and white. */
    static double contrastWithWhite(String hex) {
        double luminance = 0.2126 * channel(hex, 1) + 0.7152 * channel(hex, 3) + 0.0722 * channel(hex, 5);
        return 1.05 / (luminance + 0.05);
    }

    private static double channel(String hex, int start) {
        double value = Integer.parseInt(hex.substring(start, start + 2), 16) / 255.0;
        return value <= 0.04045 ? value / 12.92 : Math.pow((value + 0.055) / 1.055, 2.4);
    }

    /** A #RRGGBB color readable with white text; null passes, as for the other constraints. */
    @Target({ElementType.FIELD, ElementType.RECORD_COMPONENT})
    @Retention(RetentionPolicy.RUNTIME)
    @Constraint(validatedBy = ReadableValidator.class)
    @interface Readable {
        String message() default "must be #RRGGBB with at least 4.5:1 contrast with white";
        Class<?>[] groups() default {};
        Class<? extends Payload>[] payload() default {};
    }

    static final class ReadableValidator implements ConstraintValidator<Readable, String> {
        @Override
        public boolean isValid(String value, ConstraintValidatorContext context) {
            return value == null || (value.matches(HEX_PATTERN) && contrastWithWhite(value) >= MIN_CONTRAST);
        }
    }
}
