import Image from "next/image";
import { cn } from "@/utils/cn";

export interface LoginHeroProps {
  className?: string;
}

export default function LoginHero({ className }: LoginHeroProps) {
  return (
    <div
      className={cn(
        "relative isolate overflow-hidden bg-brand-red",
        className,
      )}
    >
      <Image
        src="/images/platform.svg"
        alt=""
        fill
        unoptimized
        loading="eager"
        sizes="(max-width: 768px) 100vw, 70vw"
        className="object-contain object-center"
      />
    </div>
  );
}
