package com.picturepov.api.event;

import jakarta.persistence.*;
import org.hibernate.annotations.SQLRestriction;
import java.time.Instant;
import java.time.LocalDate;
import java.util.Locale;
import java.util.UUID;

@Entity
@Table(name = "events")
@SQLRestriction("status <> 'DELETED'") // a deleted event is gone for everyone (RN-06, ADR 0024)
public class Event {

    @Id
    private UUID id;

    @Column(name = "name")
    private String name;

    @Column(name = "color")
    private String color;

    @Column(name = "public_code")
    private String publicCode;

    @Column(name = "event_date")
    private LocalDate eventDate;

    @Column(name = "images_per_user")
    private int imagesPerUser;

    @Column(name = "expected_guests")
    private Integer expectedGuests;

    @Enumerated(EnumType.STRING)
    @Column(name = "status")
    private EventStatus status;

    @Column(name = "created_at")
    private Instant createdAt;

    @Column(name = "deleted_at")
    private Instant deletedAt;

    protected Event() {}

    public static final int NAME_MAX_LENGTH = 100;
    public static final int IMAGES_PER_USER_MAX = 100;

    private static final int DEFAULT_IMAGES_PER_USER = 10;

    static Event createOpen(String name, LocalDate eventDate, String publicCode) {
        Event event = new Event();
        event.id = UUID.randomUUID();
        event.rename(name);
        event.eventDate = eventDate;
        event.publicCode = publicCode;
        event.color = EventColor.DEFAULT;
        event.imagesPerUser = DEFAULT_IMAGES_PER_USER;
        event.status = EventStatus.OPEN;
        event.createdAt = Instant.now();
        return event;
    }

    void rename(String name) {
        this.name = name.trim();
    }

    /** RF-ORG-08. The request checks the color is readable with white text. */
    void changeColor(String color) {
        this.color = color.toUpperCase(Locale.ROOT);
    }

    /** RF-ADM-03. A lower limit keeps the photos already uploaded; the device just has none left (RN-01, RN-03). */
    void edit(String name, LocalDate eventDate, int imagesPerUser, Integer expectedGuests) {
        rename(name);
        this.eventDate = eventDate;
        this.imagesPerUser = imagesPerUser;
        this.expectedGuests = expectedGuests;
    }

    /** Idempotent: setting the current state changes nothing. */
    void changeStatus(ChangeableEventStatus status) {
        this.status = status.toEventStatus();
    }

    /** Final (RN-06): the event leaves every query; deletedAt starts the P-04 wait before the purge. */
    void delete() {
        this.status = EventStatus.DELETED;
        this.deletedAt = Instant.now();
    }

    public UUID getId() { return id; }
    public String getName() { return name; }
    public String getColor() { return color; }
    public String getPublicCode() { return publicCode; }
    public LocalDate getEventDate() { return eventDate; }
    public int getImagesPerUser() { return imagesPerUser; }
    public Integer getExpectedGuests() { return expectedGuests; }
    public EventStatus getStatus() { return status; }
    public Instant getCreatedAt() { return createdAt; }
    Instant getDeletedAt() { return deletedAt; }
}