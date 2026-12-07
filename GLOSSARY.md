# Pictures POV App

Guests upload event photos through a QR code without an account; organizers and moderators view, moderate and download them. Requirement IDs refer to `docs/01_functional_requirements.md`.

## Language

### Roles

**User**:
Person with an account and a verified email (RF-AUT-06). An account alone reaches no event (RN-04).

**Administrator**:
User of the platform team with permissions over all events and users.

**Organizer**:
User who holds the accepted OWNER invitation of an event. Each event has one OWNER invitation. `OWNER` names only the invitation role.
_Avoid_: event owner, owner

**Moderator**:
User who holds an accepted MODERATOR invitation for an event, with only the permissions of section 7 of the functional requirements.

**Invitation**:
Grant of a role (OWNER or MODERATOR) on one event to an email. Status *Pending* until accepted (RF-AUT-05), then *Accepted*. One invitation per event and email; emails are stored in lowercase.

**Invitee**:
Person an invitation is addressed to, known only by email until they accept it.

**Guest**:
Attendee of an event. Has no account in the system. Gives a name per event and device before uploading; it identifies their photos but is not verified.

**Device**:
Browser identified by a unique identifier stored in a cookie. One cookie serves every event, so the same identifier links a browser across events. It is not a verified identity (RN-02).

**Banned device**:
Device that can no longer upload to one event; its photos stay. "Ban" applies to devices only.
_Avoid_: Blocked device (blocking applies to users)

### Events

**Event**:
Celebration for which photos are collected. It has a public link, a QR code and a lifecycle (RN-06).

**Open**:
Event that accepts guest uploads. Every event starts Open.
_Avoid_: Active, Draft

**Closed**:
Event that does not accept uploads. The administrator can reopen it; organizer and moderators keep access to its photos.

**Deleted**:
Event an administrator deleted, from any state, or whose retention period ended. Final: it cannot be restored. Gone for guests, organizers and moderators; administrators still see its data, never its photos. Its files are removed later (RN-07).
_Avoid_: Archived

**Expected guests**:
Number of attendees the administrator expects at an event. Informative only: it limits nothing.

**Event color**:
Main color the organizer picks for an event: one of a few suggested colors or any other, as long as white text stays readable on it. It decorates only the guest page; the rest of the app keeps its own color.
_Avoid_: Theme, brand color, accent

### Photos

**Gallery**:
Animated display of an event's visible photos, made to be shown at the event. Organizers and moderators open it; anyone else needs a gallery link (RN-12).

**Gallery link**:
Link that opens an event's gallery without signing in. The organizer creates it; a new one revokes the previous one. It stops working when the event is Deleted (RN-12).

**Review**:
Page with all of an event's photos, hidden ones included, where the organizer and moderators hide or show them.

**Hidden photo**:
Photo left out of the gallery. It stays in the review and in downloads, ZIP included, and can be shown again.

**Deleted photo**:
Photo removed at once and for good: original, thumbnail and record (RN-07).

**ZIP export**:
One ZIP of all of an event's photos whose processing finished (`READY`), hidden ones included, requested by the organizer (RF-ORG-14). Status *in progress* (`PENDING`, `RUNNING`), *available* (`READY`, downloaded through a P-07 link) or *failed* (`FAILED`, or still in progress after every worker retry). One in progress per event, at most P-08 per day, and only the latest is kept (ADR 0023).
_Avoid_: download job

### Guest privacy

**Terms of use**:
Rules a guest accepts once per event and device, together with giving their name, before their first upload (RF-INV-12).

**Privacy notice**:
Information for guests on what is stored about them, who sees their photos and when they are deleted. Guests read it; they do not accept it.
_Avoid_: privacy policy, terms (the terms are accepted, the notice is not)
