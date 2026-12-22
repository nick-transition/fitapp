# Session-completion notification fixtures

Synthetic acceptance fixtures for the coach session-completion notification
roadmap item (#115). No real athlete data, no push provider, no deployment
changes. A future delivery service must reproduce the expected outcomes in
`session-completion-notifications.json` exactly.

## Policy encoded in the fixtures

- **Duplicate completion:** at most one notification per eligible coach and
  session, however many times the completion event arrives.
- **Disconnected coach:** a coach whose connection state is disconnected at
  dispatch time receives no notification for that event. Maintainer: please
  confirm or correct this policy on #115 before a delivery service builds on
  these fixtures.
- **Unrelated coach:** a coach with no connection to the completing athlete
  receives no notification.

## Cases

| Case | Setup | Expected |
| --- | --- | --- |
| `first-completion` | One completion event, connected coach | 1 notification: coach-1 / session-1 |
| `duplicate-delivery` | Same completion event twice | 1 notification (deduped per coach + session) |
| `two-distinct-sessions` | Two sessions, one athlete, one coach | 2 notifications: session-1 and session-2 |
| `unrelated-coach` | coach-2 connected only to athlete-2 | coach-2 gets nothing; coach-1/session-1 only |
| `disconnected-coach` | sole coach disconnected at dispatch | 0 notifications |

## Validity check

From the project root:

```
node scripts/check_session_completion_fixtures.js
```

The checker parses the JSON, verifies every required case is present, checks
`expectedNotificationCount` against `expectedRecipients`, rejects duplicate
recipient pairs, and replays a policy simulation (connected coaches of the
completing athlete, one notification per coach + session) against each
case's expected recipients. Exit code 0 means the fixture set is internally
consistent and matches the stated policy.
