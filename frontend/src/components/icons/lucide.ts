import { createElement } from "react";
import {
  Calendar as LucideCalendar,
  ChevronDown as LucideChevronDown,
  ClipboardList as LucideClipboardList,
  Eye as LucideEye,
  EyeOff as LucideEyeOff,
  LayoutGrid as LucideLayoutGrid,
  Lock as LucideLock,
  LogOut as LucideLogOut,
  Mail as LucideMail,
  Menu as LucideMenu,
  RotateCw as LucideRotateCw,
  Search as LucideSearch,
  X as LucideX,
  type LucideProps,
} from "lucide-react";

export function LayoutGrid(props: LucideProps) {
  return createElement(LucideLayoutGrid, { strokeWidth: 2, ...props });
}

export function ClipboardList(props: LucideProps) {
  return createElement(LucideClipboardList, { strokeWidth: 2, ...props });
}

export function LogOut(props: LucideProps) {
  return createElement(LucideLogOut, { strokeWidth: 2, ...props });
}

export function Calendar(props: LucideProps) {
  return createElement(LucideCalendar, { strokeWidth: 2, ...props });
}

export function ChevronDown(props: LucideProps) {
  return createElement(LucideChevronDown, { strokeWidth: 2, ...props });
}

export function X(props: LucideProps) {
  return createElement(LucideX, { strokeWidth: 2, ...props });
}

export function Search(props: LucideProps) {
  return createElement(LucideSearch, { strokeWidth: 2, ...props });
}

export function RotateCw(props: LucideProps) {
  return createElement(LucideRotateCw, { strokeWidth: 2, ...props });
}

export function Mail(props: LucideProps) {
  return createElement(LucideMail, { strokeWidth: 2, ...props });
}

export function Menu(props: LucideProps) {
  return createElement(LucideMenu, { strokeWidth: 2, ...props });
}

export function Lock(props: LucideProps) {
  return createElement(LucideLock, { strokeWidth: 2, ...props });
}

export function Eye(props: LucideProps) {
  return createElement(LucideEye, { strokeWidth: 2, ...props });
}

export function EyeOff(props: LucideProps) {
  return createElement(LucideEyeOff, { strokeWidth: 2, ...props });
}
