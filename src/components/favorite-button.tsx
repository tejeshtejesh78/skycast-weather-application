// src/components/weather/favorite-button.tsx
import { Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { WeatherData } from "@/api/types";
import { useFavorites } from "@/hooks/useFavorites";
import { toast } from "sonner";

interface FavoriteButtonProps {
  data: WeatherData;
}

export function FavoriteButton({ data }: FavoriteButtonProps) {
  const { addFavorite, removeFavorite, isFavorite } = useFavorites();
  const isCurrentlyFavorite = isFavorite(data.coord.lat, data.coord.lon);

  const handleToggleFavorite = async () => {
    if (isCurrentlyFavorite) {
      await removeFavorite(`${data.coord.lat}-${data.coord.lon}`);
      toast.error(`Removed ${data.name} from Favorites`);
    } else {
      await addFavorite({
        name: data.name,
        lat: data.coord.lat,
        lon: data.coord.lon,
        country: data.sys.country,
      });
      toast.success(`Added ${data.name} to Favorites`);
    }
  };

  return (
    <Button
      variant={isCurrentlyFavorite ? "default" : "outline"}
      size="icon"
      onClick={handleToggleFavorite}
      className={`h-9 w-9 sm:h-10 sm:w-10 ${isCurrentlyFavorite ? "bg-yellow-500 hover:bg-yellow-600" : ""}`}
      aria-label={isCurrentlyFavorite ? `Remove ${data.name} from favorites` : `Add ${data.name} to favorites`}
    >
      <Star
        className={`h-4 w-4 sm:h-5 sm:w-5 ${isCurrentlyFavorite ? "fill-current" : ""}`}
        aria-hidden="true"
      />
    </Button>
  );
}