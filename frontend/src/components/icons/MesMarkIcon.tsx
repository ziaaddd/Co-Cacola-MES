import type { SVGProps } from "react";

export interface IconProps extends SVGProps<SVGSVGElement> {
  size?: number | string;
  title?: string;
}

export function MesMarkIcon({ size = 24, title, ...props }: IconProps) {
  return (
    <svg
      viewBox="0 0 39.831 29.911"
      width={size}
      height={size}
      {...(title ? { role: "img", "aria-label": title } : { "aria-hidden": true })}
      {...props}
    >
      {title ? <title>{title}</title> : null}
      <g id="factoryIcon" transform="translate(0 0)">
          <path id="Path_79" data-name="Path 79" d="M-225,930.882h12.411V900.971L-225,911.277Z" transform="translate(225 -900.971)" fill="currentColor"/>
          <path id="Path_80" data-name="Path 80" d="M-225,930.882h12.411V900.971L-225,911.277Z" transform="translate(238.71 -900.971)" fill="currentColor"/>
          <path id="Path_81" data-name="Path 81" d="M-225,930.882h12.411V900.971L-225,911.277Z" transform="translate(252.42 -900.971)" fill="currentColor"/>
        </g>
    </svg>
  );
}
