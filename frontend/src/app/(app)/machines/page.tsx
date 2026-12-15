import { Suspense } from "react";
import MachinesScreen from "@/components/features/machines/MachinesScreen";
import MachinesScreenSkeleton from "@/components/features/machines/MachinesScreenSkeleton";

export const instant = false;

export default function MachinesPage() {
  return (
    <Suspense fallback={<MachinesScreenSkeleton />}>
      <MachinesScreen />
    </Suspense>
  );
}
