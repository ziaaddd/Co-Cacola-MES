import type { SVGProps } from "react";

export interface IconProps extends SVGProps<SVGSVGElement> {
  size?: number | string;
  title?: string;
}

export function BottleIcon({ size = 24, title, ...props }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      {...(title ? { role: "img", "aria-label": title } : { "aria-hidden": true })}
      {...props}
    >
      {title ? <title>{title}</title> : null}
      <path id="Path_719" data-name="Path 719" d="M10,5h4V3a1,1,0,0,0-1-1H11a1,1,0,0,0-1,1Z" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5"/>
        <path id="Path_720" data-name="Path 720" d="M14,3.5a7.825,7.825,0,0,0,1.45,4.537l.05.07A8.093,8.093,0,0,1,17,12.8V19a2,2,0,0,1-2,2H9a2,2,0,0,1-2-2V12.8A8.091,8.091,0,0,1,8.5,8.107l.05-.07A7.823,7.823,0,0,0,10,3.5" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5"/>
        <path id="Path_721" data-name="Path 721" d="M7,14.8A2.4,2.4,0,0,0,8,14a2.4,2.4,0,0,1,2-1,2.4,2.4,0,0,1,2,1,2.5,2.5,0,0,0,4,0,2.4,2.4,0,0,1,1-.805" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5"/>
    </svg>
  );
}
