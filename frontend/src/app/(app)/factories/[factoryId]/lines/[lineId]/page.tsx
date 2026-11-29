import LinePlaceholder from "@/components/auth/LinePlaceholder";

export const instant = false;

export default async function LinePage({
  params,
}: {
  params: Promise<{ factoryId: string; lineId: string }>;
}) {
  const { factoryId, lineId } = await params;
  return <LinePlaceholder factoryId={factoryId} lineId={lineId} />;
}
