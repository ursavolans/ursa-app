# Spec Delta

## Purpose

How the application as a whole starts and stays current on a device, independent of the screen that is open.

## ADDED Requirements

### Requirement: A new version loads on the return
When the owner returns to the application and the server has another version than the one that is running, the application SHALL load it by itself, without a question or a message, and SHALL open the same screen. Source: `docs/design-spec.md` 2.5.

#### Scenario: A version was deployed while the application was in the background
- **GIVEN** the application is open on Projects and lies in the background
- **AND** another version has been deployed
- **WHEN** the owner returns to the application
- **THEN** the new version is loaded and Projects is open

#### Scenario: The same version
- **WHEN** the owner returns and the server has the version that is running
- **THEN** the screen stays as it was left, without a reload

#### Scenario: A running timer
- **GIVEN** a timer of a task is running
- **WHEN** a new version is loaded
- **THEN** the timer goes on with the time it had

### Requirement: An update waits for a quiet moment
The application SHALL NOT load a new version while something is open over the screen, text is typed in a field, a change is being saved, a message offers an action, or after the owner has touched the screen since the return. Source: `docs/design-spec.md` 2.5.

#### Scenario: An open form
- **GIVEN** the form of a new task is open with a typed name
- **WHEN** the owner returns and another version has been deployed
- **THEN** the form and the name stay as they were

#### Scenario: Text in a field of a screen
- **GIVEN** Search is open with a query
- **WHEN** the owner returns and another version has been deployed
- **THEN** the query and the results stay

#### Scenario: A change on its way to the server
- **GIVEN** a change is being saved
- **WHEN** another version is found
- **THEN** it is not loaded before the server has answered

#### Scenario: The owner is already using the screen
- **GIVEN** the answer about the version comes late
- **WHEN** the owner has touched the screen before it
- **THEN** the screen is not reloaded under the finger

### Requirement: A missed update comes at the next quiet moment
A version that was found but not loaded SHALL be loaded with the next change of screen or the next return at which the moment is quiet. Source: `docs/design-spec.md` 2.5.

#### Scenario: After the form is closed
- **GIVEN** an update waited because a form was open
- **WHEN** the form is closed and the owner opens another section
- **THEN** the new version is loaded and that section is open

### Requirement: Updating never harms a working application
The application SHALL load one version at most once, and SHALL go on unchanged when the version of the server cannot be learned. Source: `docs/design-spec.md` 2.5.

#### Scenario: The server keeps naming another version
- **GIVEN** the application has reloaded for a version and is still not running it
- **WHEN** the owner returns again
- **THEN** it does not reload for that version a second time

#### Scenario: No connection
- **WHEN** the owner returns without a connection
- **THEN** nothing is reloaded and the usual notice of the screen is shown

#### Scenario: An answer that is not a version
- **WHEN** the server or something on the way answers with an error or a page
- **THEN** nothing is reloaded

### Requirement: The server names its version
The server SHALL give the name of the running version without a sign-in and SHALL NOT let the answer be cached. The answer SHALL hold nothing but that name. Source: `docs/tech-spec.md` 4.

#### Scenario: Signed out
- **WHEN** the version is asked for without a session
- **THEN** the name of the version is returned, and no other address opens because of it
