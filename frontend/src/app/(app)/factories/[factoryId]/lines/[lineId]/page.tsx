import { Suspense } from "react";
import LineScreen from "@/components/features/line/LineScreen";
import LineScreenSkeleton from "@/components/features/line/LineScreenSkeleton";

export const instant = false;

export default function LinePage({
  params,
}: {
  params: Promise<{ factoryId: string; lineId: string }>;
}) {
  return (
    <Suspense fallback={<LineScreenSkeleton />}>
      {params.then(({ factoryId, lineId }) => (
        <LineScreen factoryId={factoryId} lineId={lineId} />
      ))}
    </Suspense>
  );
}
