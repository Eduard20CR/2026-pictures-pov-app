# 0006. Cognito with self sign-up, email and password only

- **Status:** Accepted
- **Date:** 2026-10-09
- **Changes:** 2026-11-17 self sign-up, no Google. Merged former 0018.

## Context

Administrators, organizers and moderators sign in; guests do not (RF-INV-01). We need sign-in/out, recovery and MFA (RF-AUT-01 to RF-AUT-04), and events are granted to an email before that person has an account (RF-ADM-02, RF-ORG-22).

## Options

| Option | Pro | Con |
|---|---|---|
| Custom with Spring Security | Full control | We build passwords, recovery and MFA |
| Third party (e.g. Auth0) | Flexible | External account; paid as usage grows |
| Cognito, accounts created by an administrator | Only invited people have accounts | Manual work per invitee; temporary passwords expire |
| Cognito, self sign-up, email and password | Invitees join on their own; email verified by a code | Anyone can create an account |
| Same, plus Google | No new password | Account linking; one more secret |

## Decision

**Amazon Cognito user pool with managed sign-in, self sign-up with email and password only**, email confirmed by a code, and a Cognito group for administrators. The backend only validates tokens. An account alone reaches no event, so open sign-up grants nothing (RN-04).

## Consequences

- ✅ Managed service; one email, one account, one sign-in method.
- ✅ Administrators create only the first account (`scripts/create-first-admin.sh`).
- ⚠️ Some settings (e.g. email as identifier) cannot change after creation.
- ⚠️ Cognito's default email sender has a low daily limit; production needs Amazon SES.
- ⚠️ Accounts without invitations accumulate; harmless, and deletable (RF-ADM-11).
