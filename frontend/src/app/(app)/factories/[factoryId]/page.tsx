import FactoryPlaceholder from "@/components/auth/FactoryPlaceholder";

export const instant = false;

export default async function FactoryPage({
  params,
}: {
  params: Promise<{ factoryId: string }>;
}) {
  const { factoryId } = await params;
  return <FactoryPlaceholder factoryId={factoryId} />;
}
