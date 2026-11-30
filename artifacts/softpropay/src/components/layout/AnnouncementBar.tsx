import { Link } from "@tanstack/react-router";
import { Sparkles } from "lucide-react";

export function AnnouncementBar() {
  return (
    <div className="relative bg-gradient-primary text-primary-foreground text-xs sm:text-sm">
      <div className="container-page flex items-center justify-center gap-2 py-2 text-center">
        <Sparkles className="h-3.5 w-3.5 shrink-0" />
        <p className="truncate font-medium tracking-tight">
          Manual Send Money payment · Fast digital delivery ·{" "}
          <Link to="/how-to-order" className="underline underline-offset-2 hover:opacity-90">
            See how ordering works
          </Link>
        </p>
      </div>
    </div>
  );
}
