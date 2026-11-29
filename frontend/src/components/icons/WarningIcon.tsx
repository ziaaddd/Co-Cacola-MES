import type { SVGProps } from "react";

export interface IconProps extends SVGProps<SVGSVGElement> {
  size?: number | string;
  title?: string;
}

export function WarningIcon({ size = 24, title, ...props }: IconProps) {
  return (
    <svg
      viewBox="0 0 48.401 48.401"
      width={size}
      height={size}
      {...(title ? { role: "img", "aria-label": title } : { "aria-hidden": true })}
      {...props}
    >
      {title ? <title>{title}</title> : null}
      <path id="Path_426" data-name="Path 426" d="M12,9v4.033M12,21.1v.02" transform="translate(12.201 9.15)" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="3"/>
        <path id="Path_427" data-name="Path 427" d="M7.041,35.3H35.275a4.033,4.033,0,0,0,3.711-5.546L24.667,5.049a4.033,4.033,0,0,0-7.059,0L3.289,29.754A4.033,4.033,0,0,0,6.819,35.3" transform="translate(3.043 3.018)" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="3"/>
    </svg>
  );
}
