import { createElement } from "react";
import { iconFor } from "@/constants/categoryIcons";

export default function CategoryIcon({
  value,
  size = 14,
  className,
  color,
}: {
  value: string;
  size?: number;
  className?: string;
  color?: string;
}) {
  return createElement(iconFor(value), { size, className, color, "aria-hidden": true });
}
