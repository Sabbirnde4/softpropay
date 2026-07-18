import { siteConfig } from "@/config/siteConfig";
import { WhatsAppIcon } from "@/components/shared/BrandIcons";

export function FloatingWhatsApp() {
  return (
    <a
      href={`https://wa.me/${siteConfig.whatsappNumber}`}
      target="_blank"
      rel="noreferrer"
      aria-label="Chat on WhatsApp"
      style={{ bottom: "calc(1rem + env(safe-area-inset-bottom))" }}
      className="fixed right-4 z-30 grid h-14 w-14 place-items-center rounded-full bg-whatsapp text-whatsapp-foreground shadow-lg sm:right-6"
    >
      <WhatsAppIcon className="h-6 w-6" />
    </a>
  );
}
