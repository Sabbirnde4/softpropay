import { Star } from "lucide-react";

export function RatingStars({ rating, count, className }: { rating: number; count?: number; className?: string }) {
  return (
    <div className={`flex items-center gap-1 text-xs text-muted-foreground ${className ?? ""}`}>
      <div className="flex items-center gap-0.5 text-warning">
        {Array.from({ length: 5 }).map((_, i) => (
          <Star
            key={i}
            className="h-3.5 w-3.5"
            fill={i < Math.round(rating) ? "currentColor" : "none"}
            strokeWidth={1.5}
          />
        ))}
      </div>
      <span className="font-medium text-foreground">{rating.toFixed(1)}</span>
      {count !== undefined && <span>({count})</span>}
    </div>
  );
}
