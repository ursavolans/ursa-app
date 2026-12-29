# friend-access Specification

## Purpose

Isolated personal Ursa spaces for friends invited by the owner via personal links and 6-digit email verification codes, with immediate revocation, permanent account deletion, and owner-only administrative boundaries.

## Requirements

### Requirement: Owner creates and revokes invite links in Settings
Only the owner SHALL access Settings → Friends (`/friends`) to create single-use personal invite links, revoke pending invites, suspend or restore invited friends' access, and permanently delete a friend's account and data. Source: `docs/design-spec.md` 6.4, `docs/tech-spec.md` 3.2.

#### Scenario: Creating and revoking an invite
- **WHEN** the owner creates an invite link labeled `Anna` in `/friends`
- **THEN** a unique `/invite/<token>` link is returned to copy and appears under pending invites until accepted or revoked

#### Scenario: Revoking a friend's access
- **GIVEN** an active invited friend with a valid session
- **WHEN** the owner taps `Revoke access` for that friend
- **THEN** the friend's sessions are deleted immediately and their next request returns `401` / redirects to `/login`

#### Scenario: Permanently deleting a friend's account and data
- **GIVEN** an invited friend with records and an active session
- **WHEN** the owner confirms `Delete account & data` for that friend
- **THEN** all of that friend's records, settings, sessions, and account row are erased without affecting the owner's data, and a new invite link is required for them to return

### Requirement: Friend claims an invite link with a 6-digit email code
Opening an active `/invite/<token>` link SHALL allow a friend to enter their email, receive a 6-digit one-time code, verify it, and enter their own empty Ursa space. Once claimed, the invite link SHALL NOT be reusable. Source: `docs/design-spec.md` 6.4.

#### Scenario: Claiming an invite link
- **GIVEN** a pending invite link `/invite/<token>`
- **WHEN** a friend enters their email, requests a code, and submits the valid 6-digit code
- **THEN** a friend account and session are created, the invite is marked accepted, and the friend lands in their own empty Ursa space

#### Scenario: Reusing a claimed or revoked invite link
- **WHEN** someone opens an already accepted or revoked `/invite/<token>` link
- **THEN** the screen reports that the invite is no longer valid and does not send a code

### Requirement: Invited friends return via email code on Sign in without open registration
`/login` SHALL keep the owner's password sign-in unchanged and SHALL offer `Sign in with email` for active invited friends using a 6-digit email code without revealing whether an unknown email is registered. Source: `docs/design-reference.md`, Sign in and out.

#### Scenario: Returning friend signs in
- **GIVEN** an active invited friend signed out on a new device
- **WHEN** they choose `Sign in with email`, submit their email, and enter the 6-digit code
- **THEN** a session is issued and they enter their own Ursa space

#### Scenario: Uninvited email requests a code
- **WHEN** an uninvited email submits `Sign in with email`
- **THEN** no code is sent and the UI shows the same neutral confirmation message

### Requirement: Every user's data is strictly isolated and administrative tools stay owner-only
Every collection, task-sphere link, time entry, photo, project note, day photo, setting, and search query SHALL be scoped to the signed-in user's `user_id`. Friends SHALL NOT access `/agents`, `/friends`, `/mcp`, or `/oauth/*`. Source: `docs/tech-spec.md` 3.2, 6.

#### Scenario: Cross-user isolation
- **GIVEN** tasks, notes, settings, and shopping items created by the owner and by a friend
- **WHEN** each user loads Today, Shopping, Settings, and Search
- **THEN** each user sees only their own records and cannot modify or delete records belonging to another user

#### Scenario: Friend denied owner-only screens
- **GIVEN** a signed-in friend
- **WHEN** they open Settings or request `/agents` or `/friends`
- **THEN** Settings omits `Agents` and `Friends`, and direct requests to `/agents` or `/friends` are denied
