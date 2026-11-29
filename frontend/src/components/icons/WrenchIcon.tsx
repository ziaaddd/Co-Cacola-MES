import type { SVGProps } from "react";

export interface IconProps extends SVGProps<SVGSVGElement> {
  size?: number | string;
  title?: string;
}

export function WrenchIcon({ size = 24, title, ...props }: IconProps) {
  return (
    <svg
      viewBox="0 0 57.655 57.655"
      width={size}
      height={size}
      {...(title ? { role: "img", "aria-label": title } : { "aria-hidden": true })}
      {...props}
    >
      {title ? <title>{title}</title> : null}
      <path id="Path_411" data-name="Path 411" d="M12.368,19.309h6.941V12.368l-8.1-8.1A13.882,13.882,0,0,1,29.72,22.779L43.6,36.661A4.908,4.908,0,0,1,36.661,43.6L22.779,29.72A13.882,13.882,0,0,1,4.27,11.211l8.1,8.1" transform="translate(4.898 4.898)" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="3"/>
    </svg>
  );
}
