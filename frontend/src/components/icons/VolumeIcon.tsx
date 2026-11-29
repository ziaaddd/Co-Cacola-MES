import type { SVGProps } from "react";

export interface IconProps extends SVGProps<SVGSVGElement> {
  size?: number | string;
  title?: string;
}

export function VolumeIcon({ size = 24, title, ...props }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      {...(title ? { role: "img", "aria-label": title } : { "aria-hidden": true })}
      {...props}
    >
      {title ? <title>{title}</title> : null}
      <g id="Group_801" data-name="Group 801" transform="translate(5 7)">
          <line id="Line_199" data-name="Line 199" y2="5" transform="translate(0 6)" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5"/>
          <line id="Line_200" data-name="Line 200" y2="9" transform="translate(9 2)" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5"/>
          <line id="Line_201" data-name="Line 201" y2="10" transform="translate(5 1)" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5"/>
          <line id="Line_202" data-name="Line 202" y2="11" transform="translate(14)" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5"/>
        </g>
    </svg>
  );
}
