## ADDED Requirements

### Requirement: Timers sync across devices
Active and paused task and habit timers SHALL be stored on the server and reflected across every signed-in browser or device, preserving parallel timers, running stretches, and last-touched panel focus. Source: `docs/design-spec.md` 3.2; `docs/tech-spec.md` 3.2, 4.

#### Scenario: Starting on one device and opening another
- **GIVEN** a task timer is started on a desktop browser
- **WHEN** the owner opens the application on a phone
- **THEN** the floating timer panel shows the running timer and its elapsed time, and pausing or stopping it on the phone updates the desktop view on its next sync

#### Scenario: Parallel timers across devices
- **GIVEN** two task timers are started simultaneously
- **WHEN** another device loads the application
- **THEN** both timers remain active in the `Timers` list and the last-touched timer is shown on the floating panel

### Requirement: Stopping a timer records time once
Stopping or completing a timer SHALL remove the server timer and log its elapsed minutes atomically so that two devices stopping the same timer record the duration at most once. Source: `docs/tech-spec.md` 3.2, 4.

#### Scenario: Concurrent or stale stop from a second device
- **GIVEN** a task timer is visible on two devices
- **WHEN** the first device stops and saves the timer and the second device later sends a stop for the same timer
- **THEN** the task's logged minutes increase once and the second device clears the timer without double-counting

### Requirement: Completing a task stops its timer
Marking a task done via its row checkbox SHALL stop and log any active or paused timer belonging to that task (or, for a repeating task, to that occurrence's day). Source: `docs/design-spec.md` 3.2.

#### Scenario: Checking off a timed task on Today
- **GIVEN** a task has a running or paused timer with elapsed time
- **WHEN** the task's row checkbox is tapped to mark it done
- **THEN** the task is marked done, its timer is removed from the floating panel, and its elapsed minutes are recorded

#### Scenario: Completing an earlier occurrence of a repeating task
- **GIVEN** a repeating task has a timer running for today (the day starting at 04:00 in Finland)
- **WHEN** yesterday's occurrence of that repeating task is marked done
- **THEN** today's running timer continues uninterrupted

### Requirement: Local timers migrate once to the server
Pre-existing device-local timers in `lifeapp.timer` SHALL be imported to the server once on initial load if not already present, and the local key SHALL be cleared afterward so stale browser storage never resurrects stopped timers. Source: `docs/tech-spec.md` 4.

#### Scenario: Upgrading with an active local timer
- **GIVEN** a browser holds a legacy timer in `localStorage` under `lifeapp.timer` and the server has no timer for that item
- **WHEN** the application loads
- **THEN** the timer is saved to the server, stays visible on the floating panel, and `lifeapp.timer` is removed from `localStorage`

#### Scenario: Local storage does not resurrect a stopped timer
- **GIVEN** a timer was migrated and later stopped on another device
- **WHEN** the original browser reloads
- **THEN** the stopped timer does not reappear
