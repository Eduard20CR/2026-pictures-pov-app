package com.picturepov.api.event;

/** The states the administrator can set; Deleted is reached only through deletion (RN-06). */
public enum ChangeableEventStatus {
    OPEN(EventStatus.OPEN),
    CLOSED(EventStatus.CLOSED);

    private final EventStatus eventStatus;

    ChangeableEventStatus(EventStatus eventStatus) {
        this.eventStatus = eventStatus;
    }

    EventStatus toEventStatus() {
        return eventStatus;
    }
}
