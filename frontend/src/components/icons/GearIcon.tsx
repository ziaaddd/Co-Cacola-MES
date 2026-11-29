import type { SVGProps } from "react";

export interface IconProps extends SVGProps<SVGSVGElement> {
  size?: number | string;
  title?: string;
}

export function GearIcon({ size = 24, title, ...props }: IconProps) {
  return (
    <svg
      viewBox="0 0 39.662 39.662"
      width={size}
      height={size}
      {...(title ? { role: "img", "aria-label": title } : { "aria-hidden": true })}
      {...props}
    >
      {title ? <title>{title}</title> : null}
      <path id="Path_413" data-name="Path 413" d="M15.105,5.176a2.848,2.848,0,0,1,5.536,0,2.849,2.849,0,0,0,4.252,1.762,2.85,2.85,0,0,1,3.917,3.917,2.849,2.849,0,0,0,1.76,4.25,2.848,2.848,0,0,1,0,5.536,2.849,2.849,0,0,0-1.762,4.252,2.85,2.85,0,0,1-3.917,3.917,2.849,2.849,0,0,0-4.25,1.76,2.849,2.849,0,0,1-5.536,0,2.849,2.849,0,0,0-4.252-1.762,2.85,2.85,0,0,1-3.917-3.917,2.849,2.849,0,0,0-1.76-4.25,2.849,2.849,0,0,1,0-5.536,2.849,2.849,0,0,0,1.762-4.252,2.85,2.85,0,0,1,3.917-3.917,2.847,2.847,0,0,0,4.25-1.76Z" transform="translate(1.958 1.958)" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="3"/>
        <circle id="Ellipse_123" data-name="Ellipse 123" cx="5.378" cy="5.378" r="5.378" transform="translate(14.453 14.453)" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="3"/>
    </svg>
  );
}
