import claudeBrand from "@/assets/claude-brand.png";

// Imported catalog references an asset endpoint belonging to its former host.
// Restore this specific missing image without changing any newer catalog image.
// Logo source: https://seeklogo.com/vector-logo/554540/claude
const LEGACY_CLAUDE_IMAGE = "/__l5e/assets-v1/cbb31d04-074c-4134-a112-d4a84b181420/claude-brand.jpg";

export function resolveProductImage(logo: string): string {
  return logo === LEGACY_CLAUDE_IMAGE ? claudeBrand : logo;
}
