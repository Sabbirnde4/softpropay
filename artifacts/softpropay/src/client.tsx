import { StrictMode, startTransition } from "react";
import { hydrateRoot } from "react-dom/client";
import { StartClient } from "@tanstack/react-start/client";

// Preview tooling can format the head with newlines before hydration. Unlike
// metadata and resource tags, those text nodes cannot be skipped by React when
// it reaches the JSON-LD scripts. They have no meaning inside <head>.
for (const node of Array.from(document.head.childNodes)) {
  if (node.nodeType === Node.TEXT_NODE && !node.textContent?.trim()) {
    node.remove();
  }
}

startTransition(() => {
  hydrateRoot(
    document,
    <StrictMode>
      <StartClient />
    </StrictMode>,
  );
});
