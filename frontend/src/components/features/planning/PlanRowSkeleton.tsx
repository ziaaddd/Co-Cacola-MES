import Card from "@/components/ui/Card";
import Skeleton from "@/components/ui/Skeleton";

export default function PlanRowSkeleton() {
  return (
    <Card className="@container min-h-40 min-w-0 p-4">
      <div className="grid min-w-0 gap-4 @[640px]:grid-cols-[minmax(0,1.2fr)_minmax(14rem,1fr)] @[640px]:items-center">
        <div className="min-w-0 space-y-4">
          <div className="flex items-center gap-2">
            <Skeleton className="h-4 min-w-0 flex-1" />
            <Skeleton className="h-6 w-24 rounded-pill" />
          </div>
          <div className="flex items-center gap-2">
            <Skeleton className="h-8 w-28 rounded-pill" />
            <Skeleton className="h-4 w-44 max-w-full" />
          </div>
        </div>
        <div className="space-y-3">
          <Skeleton className="h-4 w-40 max-w-full" />
          <Skeleton className="h-8 w-full" />
        </div>
      </div>
    </Card>
  );
}
