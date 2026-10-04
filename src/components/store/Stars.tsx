import { Star } from "lucide-react";

export function Stars({ rating, reviews }: { rating: number; reviews?: number }) {
  return (
    <div className="flex items-center gap-1 text-xs text-muted-foreground">
      <Star className="size-3.5 fill-warning text-warning" aria-hidden />
      <span className="num font-semibold text-foreground">{rating.toLocaleString("fa-IR")}</span>
      {reviews !== undefined && (
        <span className="num">({reviews.toLocaleString("fa-IR")} نظر)</span>
      )}
    </div>
  );
}
