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

Transfer catalog query state from server rendering to the browser without changing the first hydration render.

**Why:** Recreating an empty browser query cache discards the server's catalog. Conversely, a streamed query can finish before hydration and make the initial browser markup differ from the server's loading shell. Both cases caused products to disappear or re-enter loading after the page arrived.

**How to apply:** Use the router's query-stream integration and keep the homepage's server and initial browser loading snapshots identical. Do not fix catalog visibility by suspending the entire server-rendered homepage, which restores the startup-probe timeout.

Keep the document head stable before React hydrates, including in the externally hosted Preview.

**Why:** The hosted Preview produced a JSON-LD hydration mismatch against an unexpected newline even when the internal screenshot browser rendered without errors. Internal screenshots alone did not reproduce the externally instrumented document.

**How to apply:** Avoid imperative head mutations before hydration. Remove only meaningless direct whitespace text nodes if Preview inserts them; preserve metadata, scripts, resources, comments, and meaningful text. Check the user's browser logs as well as the internal screenshot.
