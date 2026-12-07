# Functional Requirements Specification

| Field | Value |
|---|---|
| Project | Pictures POV App |
| Document | Functional requirements |
| Version | 1.19 |
| Status | Ready |
| Date | 2026-12-07 |
| Owner | Oscar |

## Change history

| Version | Date | Description |
|---|---|---|
| 0.1 | 2026-10-06 | Initial version. |
| 0.2 | 2026-10-06 | The ZIP download is generated in the background, stored in Amazon S3 and offered through a temporary link on the event page; the ZIP email notification is removed (RF-ORG-14, RF-SIS-06). |
| 0.3 | 2026-10-08 | Document translated into English. Requirement identifiers are unchanged. |
| 0.4 | 2026-10-27 | New Moderator role and event invitations (OWNER, MODERATOR). Added RF-AUT-05, RF-ORG-22, RF-ORG-23 and RF-MOD-01 to RF-MOD-07. Event assignment uses an OWNER invitation (RF-ADM-02, RF-ADM-03). Updated RF-AUT-01 to RF-AUT-03, RF-ADM-09 to RF-ADM-11, RF-ADM-13, RF-ORG-01, RF-ORG-21, RF-INV-07 and RF-SIS-06. Sections 7 to 9 renumbered to 8 to 10. |
| 0.5 | 2026-10-28 | Guests only upload photos and delete their own; they no longer view the event gallery, and they can do nothing once the event is not Active. Added RF-INV-13. Retired RF-ORG-21, RF-MOD-07, RF-INV-07, RF-INV-10 and RF-SIS-07. Updated the Gallery glossary entry, RF-INV-08, RF-INV-11, AC RF-MOD-06 and section 10. |
| 0.6 | 2026-11-03 | RF-INV-05 shows the status of each upload instead of its progress; added AC RF-INV-05. A percentage progress bar is out of scope (section 10). |
| 0.7 | 2026-11-17 | Glossary moved to the root `GLOSSARY.md`; section 3 now links to it. Definitions are unchanged. |
| 0.8 | 2026-11-17 | Added section 3 with business rules RN-01 to RN-09 and parameters P-01 to P-12, cited but never defined before; P-11 retired with the protected gallery. Glossary link moved to section 1.3; fixed the link to the non-functional requirements. |
| 0.9 | 2026-11-17 | Organizers and moderators share one list of events, labelled by role (AC RF-ORG-01). Invitations are accepted from that list (AC RF-AUT-05.6). Reassigning to a current moderator is rejected (AC RF-ADM-03.3). Declining an invitation is out of scope. |
| 1.0 | 2026-11-17 | Acceptance criteria moved to the GitHub issues, so each criterion has one home; this document keeps requirements, business rules, parameters and scope. |
| 1.1 | 2026-11-17 | RN-06 defines the event lifecycle transitions. |
| 1.2 | 2026-11-17 | Full review. Added RF-AUT-06 (create an account), RF-ORG-24 (gallery) and RN-10 (deleting a user). Sign-in with Google out of scope (RF-AUT-01, RN-04). RN-06: states Open, Closed and Archived; events start Open; deletion is not a state. Hiding affects only the gallery (RF-ORG-14, RF-ORG-16, RF-ORG-20). Location removed from thumbnails only (RF-SIS-03). Moderator permissions as an allow-list (section 7). Administrator manages users (RF-ADM-09 to RF-ADM-11). Out of scope: "self-service event creation". Fixed the link to section 3. |
| 1.3 | 2026-11-18 | RN-03: a rejected or abandoned upload restores quota. Section 10 cites RF-AUT-06 for account creation. |
| 1.4 | 2026-11-24 | Guests only upload photos: they no longer view or delete the photos they uploaded. Retired RF-INV-08 and RF-INV-13. Updated sections 1.1, 8 and 10. |
| 1.5 | 2026-11-24 | Added P-13, validity of a thumbnail view link; RN-08 cites it. |
| 1.6 | 2026-11-29 | RN-07: a deleted photo's original, thumbnail and record are removed at once; P-04 applies only to a deleted event's files. |
| 1.7 | 2026-11-29 | Retired P-03: an event has no total photo limit, only the per-device limit (RN-01). |
| 1.8 | 2026-11-29 | P-12 covers viewing an original at full size as well as downloading it. |
| 1.9 | 2026-11-29 | RF-INV-06: the guest name is required before the first upload and can be changed. |
| 1.10 | 2026-11-29 | Added RF-ORG-25, RF-MOD-08 and RN-11: ban a device from uploading to an event. |
| 1.11 | 2026-11-30 | RN-06: states Open, Closed and Deleted; Deleted replaces Archived and is a state ([ADR 0024](adr/0024-deleted-event-state.md)); only the administrator opens, closes and deletes events; no upload window. Retired RF-ORG-04. Added RF-ADM-14 and RF-ADM-15. Updated RF-ADM-07, RF-SIS-05 and RN-10. |
| 1.12 | 2026-11-30 | RF-ADM-03 lists the editable event data: name, event date, per-device photo limit and expected guests. |
| 1.13 | 2026-11-30 | RF-ORG-19 hides all photos from a device; deleting them is one by one (RF-ORG-18). Added RF-MOD-09: the moderator does the same. |
| 1.14 | 2026-12-02 | Guests upload only photos taken with the camera, one at a time ([ADR 0025](adr/0025-camera-only-uploads.md)). Updated RF-INV-02 and RF-INV-05; uploading from the device's photo library is out of scope (section 10). |
| 1.15 | 2026-12-02 | The gallery is an animated display of the visible photos that the organizer can share through a gallery link. Added RN-12, RF-ORG-26 and RF-ORG-27. Updated sections 1.1, 6.3, 8 and 10. |
| 1.16 | 2026-12-02 | RF-ADM-09: the administrator lists every user, with email, creation date and administrator role, and searches them by email. |
| 1.17 | 2026-12-07 | Added RF-ADM-16: the administrator copies an event's guest link. |
| 1.18 | 2026-12-07 | RF-ORG-03 and RF-MOD-05: the organizer and the moderator also show the QR code large on screen. Added RF-ADM-17: the administrator shows and downloads an event's QR code. |
| 1.19 | 2026-12-07 | Added P-14 (photos in the gallery) and P-15 (gallery refresh interval); RF-ORG-24 cites them. |

---

## 1. Introduction

### 1.1 Purpose

This document defines the functional capabilities of Pictures POV App, a web application that allows the guests of an event to upload photos through a QR code, without creating an account, and allows organizers and moderators to view, moderate and download those photos. The organizer can share the event's gallery through a link.

### 1.2 Scope

The document covers the functional requirements of the system's four roles (administrator, organizer, moderator and guest) and the system's automatic behavior, plus the business rules and parameters they share (section 3). Non-functional requirements are specified in a separate document.

### 1.3 Related documents

| Document | Description |
|---|---|
| [02_non_functional_requirements.md](02_non_functional_requirements.md) | Non-functional requirements (RNF) |
| [GLOSSARY.md](../GLOSSARY.md) | Domain terms |

---

## 2. Conventions

- **Identifier.** Each requirement has a stable identifier in the format `RF-<AREA>-<NN>`. An identifier is never reused; removed requirements are marked as *Retired*.
- **Areas.** `AUT` authentication, `ADM` administrator, `ORG` organizer, `MOD` moderator, `INV` guest, `SIS` system.
- **Wording.** Each requirement describes a single verifiable capability, in the form "The system must allow the [role] to …" or "The system must …".
- **Priority (MoSCoW).** **M** (Must): mandatory for the first version. **S** (Should): important, not blocking. **C** (Could): desirable. **W** (Won't): out of scope for this version.
- **Acceptance criteria.** Live only in the GitHub issue that implements each requirement; the issue cites the requirement ID.
- **References.** `RN-NN` refers to a business rule and `P-NN` to a configurable parameter, both defined in [section 3](#3-business-rules-and-parameters).

## 3. Business rules and parameters

### 3.1 Business rules

Identifier format `RN-<NN>`, never reused.

| ID | Rule |
|---|---|
| RN-01 | A device can upload at most the event's per-device photo limit (P-01 by default). There is no per-event total. |
| RN-02 | A device is identified only by a cookie; it is not a verified identity. |
| RN-03 | Hiding or deleting a photo does not restore quota. A rejected or abandoned upload does ([ADR 0021](adr/0021-rejected-upload-returns-quota.md)). |
| RN-04 | A user accesses an event only through an *Accepted* invitation whose email matches their verified email. Each email maps to one account. |
| RN-05 | The permissions of each role are fixed (administrator, organizer, moderator; section 7 for the moderator) and are checked on the server for every request. |
| RN-06 | An event is Open, Closed or Deleted, and is created Open; only Open accepts guests. Only the administrator closes and reopens uploads, and deletes an event from any state. When P-05 elapses after the event date, the event becomes Deleted. Deleted is final: it cannot be restored, and it is gone for guests, organizers and moderators; administrators see its data, never its photos (RN-07, [ADR 0024](adr/0024-deleted-event-state.md)). |
| RN-07 | Deletion takes effect for users immediately. Deleting a photo removes its original, thumbnail and record at once; a deleted event's files are physically removed after P-04. |
| RN-08 | Original photos, thumbnails and ZIP files are accessible only through signed, temporary links (P-07, P-12, P-13). ZIP generation per event is limited by P-08. |
| RN-09 | Blocking an organizer does not affect guests: their events remain accessible. |
| RN-10 | A user who is the organizer of an event that is not Deleted cannot be deleted until it is reassigned or deleted. Deleting a user removes their MODERATOR invitations. |
| RN-11 | A ban applies to one device on one event: it stops new uploads only, keeps the device's photos and quota (RN-03), and can be lifted. It is a deterrent: a new device identifier is not banned (RN-02). |
| RN-12 | An event has at most one gallery link. Anyone with it opens the gallery without signing in. Creating a new link revokes the previous one, and the link stops working when the event is Deleted (RN-06). |

### 3.2 Parameters

Identifier format `P-<NN>`, never reused.

| ID | Parameter | Value |
|---|---|---|
| P-01 | Default per-device photo limit | 10 photos |
| P-02 | Maximum file size | 20 MB |
| P-03 | *Retired.* | — |
| P-04 | Grace period before a deleted event's files are physically removed | 7 days |
| P-05 | Photo retention after the event date | 90 days |
| P-06 | Lead time of the notice before automatic deletion | 7 days |
| P-07 | Validity of a ZIP download link | 24 hours |
| P-08 | ZIP generations per event per day | 3 |
| P-09 | Maximum time to invalidate a blocked user's sessions | 1 hour |
| P-10 | Time allowed to complete an authorized upload | 15 minutes |
| P-11 | *Retired.* | — |
| P-12 | Validity of a link to one photo's original, to view or download it | 15 minutes |
| P-13 | Validity of a thumbnail view link | 15 minutes |
| P-14 | Photos the gallery shows: the latest visible ones | 200 photos |
| P-15 | Interval at which an open gallery picks up new, hidden and shown photos | 2 minutes |

---

## 4. Authentication

Applies to users: anyone with an account. Guests do not authenticate.

| ID | Requirement | Priority |
|---|---|---|
| RF-AUT-01 | The system must allow users to **sign in** with email and password. | M |
| RF-AUT-02 | The system must allow users to **sign out**. | M |
| RF-AUT-03 | The system must allow users to **recover their password** by email. | M |
| RF-AUT-04 | The system must require **multi-factor authentication** for administrators. | S |
| RF-AUT-05 | The system must allow a user to **accept an invitation** addressed to their verified email (RN-04). | M |
| RF-AUT-06 | The system must allow anyone to **create an account** with email and password, confirmed by a code sent to that email. | M |

---

## 5. Administrator

### 5.1 Event management

| ID | Requirement | Priority |
|---|---|---|
| RF-ADM-01 | The system must allow the administrator to **create an event** by providing a name, the event date and the organizer's email. | M |
| RF-ADM-02 | The system must allow the administrator to **assign an event to an organizer** by creating an OWNER invitation for their email, even if the organizer does not yet have an account. | M |
| RF-ADM-03 | The system must allow the administrator to **edit** an event's name, event date, per-device photo limit (RF-ADM-07) and expected guests, and **reassign it** to another email by replacing its OWNER invitation. | S |
| RF-ADM-04 | The system must allow the administrator to **delete an event**. | M |
| RF-ADM-05 | The system must allow the administrator to **view all events**, paginated and sorted by date. | M |
| RF-ADM-06 | The system must allow the administrator to **search events by organizer email**. | M |
| RF-ADM-07 | The system must allow the administrator to **configure, per event,** the per-device photo limit. | S |
| RF-ADM-08 | The system must show the administrator, per event, the **number of photos and the storage used**. | S |
| RF-ADM-14 | The system must allow the administrator to **close and reopen uploads** of an event (RN-06). | S |
| RF-ADM-15 | The system must allow the administrator to **view deleted events** in a separate list, with their data but no photos (RN-06). | S |
| RF-ADM-16 | The system must allow the administrator to **copy the guest link** of an event that is not deleted, the same link as in RF-ORG-02. | S |
| RF-ADM-17 | The system must allow the administrator to **show the QR code and download it (PNG and PDF)** of an event that is not deleted, as in RF-ORG-03. | S |

### 5.2 User management

| ID | Requirement | Priority |
|---|---|---|
| RF-ADM-09 | The system must allow the administrator to **list users** with their email, creation date and whether they are administrators, and **search them** by email. | M |
| RF-ADM-10 | The system must allow the administrator to **block and unblock** a user (P-09, RN-09). | M |
| RF-ADM-11 | The system must allow the administrator to **delete** a user (RN-10). | S |
| RF-ADM-12 | The system must allow the administrator to **grant and revoke the administrator role** for another user. | S |

### 5.3 Audit

| ID | Requirement | Priority |
|---|---|---|
| RF-ADM-13 | The system must **record** the author and date of the creation, deletion and reassignment of events, the blocking and deletion of users, role changes and the creation, acceptance and removal of invitations, and allow the administrator to view that record. | C |

---

## 6. Organizer

### 6.1 Managing their events

| ID | Requirement | Priority |
|---|---|---|
| RF-ORG-01 | The system must allow the organizer to **view the list of their events**. | M |
| RF-ORG-02 | The system must allow the organizer to **get the event link** to share it with guests. | M |
| RF-ORG-03 | The system must allow the organizer to **download the event's QR code** in a printable format (PNG and PDF) and **show it large on screen** to scan it. | M |
| RF-ORG-04 | *Retired.* | — |
| RF-ORG-05 | The system must show the organizer **event statistics**: uploaded photos, participating devices and hidden photos. | C |

### 6.2 Customization

| ID | Requirement | Priority |
|---|---|---|
| RF-ORG-06 | The system must allow the organizer to **change the event name**. | M |
| RF-ORG-07 | The system must allow the organizer to **upload or change the event's cover photo**. | S |
| RF-ORG-08 | The system must allow the organizer to **choose the event's main color**. | S |
| RF-ORG-09 | The system must allow the organizer to **set a welcome message** for guests. | C |
| RF-ORG-21 | *Retired.* | — |

### 6.3 Viewing and downloading photos

The **gallery** shows an event's visible photos with animations, to display them at the event; new visible photos appear without reloading. The **review** shows all of them, hidden ones included, and is where photos are hidden or shown.

| ID | Requirement | Priority |
|---|---|---|
| RF-ORG-24 | The system must allow the organizer to **view the event's gallery** (P-14, P-15). | M |
| RF-ORG-10 | The system must allow the organizer to **review all photos** of their event, including hidden ones. | M |
| RF-ORG-11 | The system must allow the organizer to **view each photo at full size** and navigate between them. | M |
| RF-ORG-12 | The system must allow the organizer to **filter and group photos by uploader**. | S |
| RF-ORG-13 | The system must allow the organizer to **download an individual photo** at its original resolution. | M |
| RF-ORG-14 | The system must allow the organizer to **download all of the event's photos**, hidden ones included, in a ZIP file (RN-08). | M |
| RF-ORG-15 | The system must allow the organizer to **select several photos** and download them in a ZIP file. | C |
| RF-ORG-26 | The system must allow the organizer to **share the gallery through a gallery link** and to **revoke** it (RN-12). | M |
| RF-ORG-27 | The system must allow the organizer to **choose the gallery's style** (theme and animation). | S |

### 6.4 Moderation

| ID | Requirement | Priority |
|---|---|---|
| RF-ORG-16 | The system must allow the organizer to **hide** a photo from the gallery. | M |
| RF-ORG-17 | The system must allow the organizer to **show again** a hidden photo. | M |
| RF-ORG-18 | The system must allow the organizer to **delete** a photo. | M |
| RF-ORG-19 | The system must allow the organizer to **hide all photos from a device** in a single action. | S |
| RF-ORG-25 | The system must allow the organizer to **ban a device** from uploading to the event and **lift the ban** (RN-11). | S |
| RF-ORG-20 | The system must allow the organizer to choose between **post-moderation**, in which photos enter the gallery when uploaded, and **pre-moderation**, in which they start hidden until shown. | C |

### 6.5 Moderators

| ID | Requirement | Priority |
|---|---|---|
| RF-ORG-22 | The system must allow the organizer to **invite a moderator** by email, even if the invitee does not yet have an account. | M |
| RF-ORG-23 | The system must allow the organizer to **remove a moderator** or a pending moderator invitation. | M |

---

## 7. Moderator

A moderator can do only what this section lists, and only on events where they hold an accepted MODERATOR invitation; anything else is refused with 403 (RN-05).

| ID | Requirement | Priority |
|---|---|---|
| RF-MOD-01 | The system must allow the moderator to **view the list of the events they moderate**. | M |
| RF-MOD-02 | The system must allow the moderator to **view the gallery and review all photos** at full size (as in RF-ORG-24, RF-ORG-10 and RF-ORG-11). | M |
| RF-MOD-03 | The system must allow the moderator to **filter and group photos by uploader** (as in RF-ORG-12). | S |
| RF-MOD-04 | The system must show the moderator **event statistics** (as in RF-ORG-05). | C |
| RF-MOD-05 | The system must allow the moderator to **get the event link and show and download its QR code** (as in RF-ORG-02 and RF-ORG-03). | M |
| RF-MOD-06 | The system must allow the moderator to **hide** a photo and **show again** a hidden photo (as in RF-ORG-16 and RF-ORG-17). | M |
| RF-MOD-07 | *Retired.* | — |
| RF-MOD-08 | The system must allow the moderator to **ban a device** and **lift the ban** (as in RF-ORG-25). | S |
| RF-MOD-09 | The system must allow the moderator to **hide all photos from a device** in a single action (as in RF-ORG-19). | S |

---

## 8. Guest

A guest can only upload photos, and only while the event is Open (RN-06). The guest page never shows any photo of the event, including their own; a guest sees the gallery only through a gallery link the organizer shares (RN-12).

| ID | Requirement | Priority |
|---|---|---|
| RF-INV-01 | The system must allow the guest to **access the event page** from the QR code or the link **without signing in**. | M |
| RF-INV-02 | The system must allow the guest to **upload photos by taking them with the camera**, one at a time ([ADR 0025](adr/0025-camera-only-uploads.md)). | M |
| RF-INV-03 | The system must **limit the number of photos** a device can upload to an event (RN-01). | M |
| RF-INV-04 | The system must show the guest **the number of photos they have left** to upload. | M |
| RF-INV-05 | The system must show the guest the **status** of each upload and must allow **retrying** a failed upload. | M |
| RF-INV-06 | The system must **require the guest to give their name** before their first upload to an event, to identify their photos; the guest can change it later. | S |
| RF-INV-07 | *Retired.* | — |
| RF-INV-08 | *Retired.* | — |
| RF-INV-09 | *Retired.* | — |
| RF-INV-10 | *Retired.* | — |
| RF-INV-11 | The system must inform the guest when the event **is not available**. | M |
| RF-INV-12 | The system must ask the guest to **accept the terms of use** before their first upload. | S |
| RF-INV-13 | *Retired.* | — |

---

## 9. System

Behavior the system performs without direct user intervention.

| ID | Requirement | Priority |
|---|---|---|
| RF-SIS-01 | The system must **accept only images** in JPEG, PNG, WebP or HEIC format, with a size not exceeding P-02. | M |
| RF-SIS-02 | The system must **generate a thumbnail** in WebP format for each uploaded photo. | M |
| RF-SIS-03 | The system must **correct the orientation** of thumbnails according to their EXIF metadata and keep **no location metadata** in them; originals are kept unchanged. | S |
| RF-SIS-04 | The system must generate each event's link with a **non-sequential, unpredictable identifier**. | M |
| RF-SIS-05 | The system must **automatically delete an event** once the retention period P-05 has elapsed since the event date (RN-06). | S |
| RF-SIS-06 | The system must **notify by email** the invitee when an invitation is created for them, and the organizer before the automatic deletion of their event's photos. | S |
| RF-SIS-07 | *Retired.* | — |

---

## 10. Out of scope

The following capabilities are not part of this version (priority W):

| Capability | Note |
|---|---|
| Video uploads | — |
| Sign-in with Google | Email and password only ([ADR 0006](adr/0006-authentication-cognito-email-sign-up.md)). |
| Payments and subscription plans | — |
| Self-service event creation | Anyone can create an account (RF-AUT-06), but events are assigned only by an administrator, through an OWNER invitation (RN-04). |
| Declining an invitation | A *Pending* invitation stays pending until accepted or removed (RF-ORG-23, RF-ADM-03). |
| Comments and reactions on photos | — |
| Photo editing | Includes filters and cropping. |
| Facial recognition and automatic grouping by person | — |
| Native mobile app | The application is web-based and responsive on mobile devices. |
| Percentage progress bar per upload | Photos upload in a few seconds; the status of each upload is shown instead (RF-INV-05). |
| Uploading from the device's photo library | Guests upload only photos taken with the camera ([ADR 0025](adr/0025-camera-only-uploads.md)). |
| Photos on the guest page | Guests see the gallery only through a gallery link (RN-12). Requirements RF-INV-07, RF-INV-10, RF-ORG-21, RF-MOD-07 and RF-SIS-07 retired. |
| Guests viewing or deleting their own photos | Guests only upload; organizers and moderators review the photos. Requirements RF-INV-08 and RF-INV-13 retired. |
