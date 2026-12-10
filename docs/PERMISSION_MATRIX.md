# Rexillar HQ — Permission Matrix

| Capability | Guest (Signed-out) | Pending / Revoked | Viewer | Contributor | Maintainer | Admin |
|---|---|---|---|---|---|---|
| Public `/`, `/demo`, `/login` | Yes | Yes | Yes | Yes | Yes | Yes |
| Protected `/hq/*` & `/api/hq/*` | No (401/Redirect) | **No (403)** | Read-only | Yes | Yes | Yes |
| `#maintainers` Room (`GET`/`POST`) | No | No | No (403) | No (403) | **Yes** | **Yes** |
| Create/Edit Projects & Tasks | No | No | No | Read | **Yes** | **Yes** |
| Save `/hq/docs` Drafts | No | No | No (403) | Yes | Yes | Yes |
| Publish `/hq/docs` PR to GitHub | No | No | No | No (403) | **Yes** | **Yes** |
| Admit/Revoke Members & Change Roles | No | No | No | No | No (403) | **Yes** |
| Personal `/personal` Records | No | Owner-only | Owner-only | Owner-only | Owner-only | Owner-only (isolated) |

## Platform and organization access

Platform users can browse public repositories and use personal tasks and notes. Viewers have read-only shared access after admission. Admitted contributors can update the status of internal tasks assigned to their user ID. Mentors can assign tasks and GitHub issues. Administrators manage membership. Maintainers manage work. GitHub issue assignments do not grant Git push permissions.
