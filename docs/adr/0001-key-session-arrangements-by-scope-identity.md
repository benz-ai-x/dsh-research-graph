# Key Session Arrangements by Scope Identity

> **Partially superseded:** [ADR 0010](0010-host-scoped-working-position.md) replaces the automatic path-migration policy for the registered Graph UI. The scope-identity and fail-soft storage decisions below remain in force.

A Session Arrangement follows the graph scope it belongs to rather than only its directory string. Named Workspace Scopes use Workspace identity so distinct Workspaces that share a directory remain isolated, while Directory Scopes use their directory because they have no Workspace identity. On first access, a named Workspace copies a valid legacy path-keyed arrangement into its own identity so upgrades preserve user work; the legacy record remains recoverable. Arrangement storage is presentation-only and therefore fails soft: malformed data, denied browser storage, and quota exhaustion fall back to the live automatic arrangement instead of making the Session Graph unavailable.
