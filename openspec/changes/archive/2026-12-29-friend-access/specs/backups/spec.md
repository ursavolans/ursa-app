## ADDED Requirements

### Requirement: Backups and erasing are scoped per user
"Download backup", "Upload from file", backup summary counts, and "Erase all records" SHALL read, import, and erase only records belonging to the signed-in user and SHALL leave all other users' records untouched. Source: `docs/tech-spec.md` 5.

#### Scenario: Friend erases their own data
- **GIVEN** records belonging to the owner and records belonging to a friend
- **WHEN** the friend downloads a backup, erases all records, and uploads the backup again
- **THEN** only the friend's records are erased and restored while the owner's records remain completely unchanged
