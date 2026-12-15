import { Suspense } from "react";
import FactoryScreen from "@/components/features/factory/FactoryScreen";
import FactoryScreenSkeleton from "@/components/features/factory/FactoryScreenSkeleton";

export const instant = false;

export default function FactoryPage({
  params,
}: {
  params: Promise<{ factoryId: string }>;
}) {
  return (
    <Suspense fallback={<FactoryScreenSkeleton />}>
      {params.then(({ factoryId }) => (
        <FactoryScreen factoryId={factoryId} />
      ))}
    </Suspense>
  );
}
