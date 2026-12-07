package com.picturepov.api.event;

/**
 * The fixed palette for the event color (RF-ORG-08). Each color has at least 4.5:1 contrast with white (RNF-USA-04);
 * the web keeps the same list in shared/eventColors.ts.
 */
final class EventColor {

    static final String ROSE = "#E11D48";
    static final String VIOLET = "#7C3AED";
    static final String TEAL = "#0F766E";
    static final String ORANGE = "#C2410C";
    static final String BLUE = "#2563EB";
    static final String PINK = "#BE185D";

    /** For OpenAPI: the palette as an enum. */
    static final String[] PALETTE = {ROSE, VIOLET, TEAL, ORANGE, BLUE, PINK};

    /** For bean validation: matches only a palette color. */
    static final String PATTERN = ROSE + "|" + VIOLET + "|" + TEAL + "|" + ORANGE + "|" + BLUE + "|" + PINK;

    static final String DEFAULT = ROSE;

    private EventColor() {}
}
