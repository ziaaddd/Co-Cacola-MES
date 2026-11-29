import type { SVGProps } from "react";

export interface IconProps extends SVGProps<SVGSVGElement> {
  size?: number | string;
  title?: string;
}

export function WarehouseIcon({ size = 24, title, ...props }: IconProps) {
  return (
    <svg
      viewBox="0 0 68.857 68.857"
      width={size}
      height={size}
      {...(title ? { role: "img", "aria-label": title } : { "aria-hidden": true })}
      {...props}
    >
      {title ? <title>{title}</title> : null}
      <path id="Path_400" data-name="Path 400" d="M3,52.774v-37.3L28.821,4,54.643,15.476v37.3" transform="translate(5.607 7.476)" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="3"/>
        <path id="Path_401" data-name="Path 401" d="M24.214,13H35.69V35.952H7V18.738H24.214" transform="translate(13.083 24.298)" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="3"/>
        <path id="Path_402" data-name="Path 402" d="M20.476,39.69V13.869A2.869,2.869,0,0,0,17.607,11H11.869A2.869,2.869,0,0,0,9,13.869v8.607" transform="translate(16.821 20.559)" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="3"/>
    </svg>
  );
}
