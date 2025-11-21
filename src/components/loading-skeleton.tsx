import { Skeleton } from "./ui/skeleton";

function WeatherSkeleton() {
  return (
    <div className="space-y-3 sm:space-y-4 md:space-y-6">
      <div className="grid gap-3 sm:gap-4 md:gap-6">
        <Skeleton className="h-[200px] sm:h-[250px] md:h-[300px] w-full rounded-lg" />
        <Skeleton className="h-[180px] sm:h-[200px] md:h-[240px] w-full rounded-lg" />
        <div className="grid gap-3 sm:gap-4 md:gap-6 md:grid-cols-2">
          <Skeleton className="h-[200px] sm:h-[250px] md:h-[300px] w-full rounded-lg" />
          <Skeleton className="h-[200px] sm:h-[250px] md:h-[300px] w-full rounded-lg" />
        </div>
      </div>
    </div>
  );
}

export default WeatherSkeleton;