---
name: GitHub authorization
description: Distinguishing connector credential availability from normal GitHub command-line access.
---

A connected GitHub integration does not guarantee the isolated task sandbox receives a connector connection. An empty connection list does not rule out already-authorized GitHub command-line access.

**Why:** Connector credentials were unavailable in an isolated workspace while the standard GitHub CLI was already authorized and could push successfully.

**How to apply:** Before declaring a push blocked or requesting reconnection, check ordinary CLI authorization without printing credentials. Use the existing authorized CLI and its supported Git credential setup when available. Never extract or display tokens, and never assume a repository destination.
