---
name: Imported app runtime
description: Why the imported storefront retains a Node runtime instead of a static-only conversion.
---

Retain the imported storefront's server-rendered runtime rather than converting it to a static-only application to match the initial web template.

**Why:** The request was to copy the repository. A static conversion would silently omit its existing server functions, authenticated operations, and machine-facing routes rather than preserve the product.

**How to apply:** Treat the web artifact as the hosting container, not permission to replace the source application's framework or backend.

Do not block the storefront homepage response on remote category queries.

**Why:** The startup probe cancels slow requests after roughly 500 ms. A working remote catalog query can exceed that limit and appear as an aborted server request, even though direct rendering succeeds. Changing HTTP adapters does not fix a network-blocked loader.

**How to apply:** Render the homepage shell promptly and load categories through its existing client query. When a startup probe reports repeated aborted requests, separate application rendering from HTTP adaptation before replacing infrastructure.
