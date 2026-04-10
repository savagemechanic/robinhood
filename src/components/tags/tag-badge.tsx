"use client";

import { cn } from "@/lib/utils";

interface TagBadgeProps {
  name: string;
  color?: string | null;
  categoryColor?: string;
  className?: string;
  onRemove?: () => void;
}

export function TagBadge({
  name,
  color,
  categoryColor,
  className,
  onRemove,
}: TagBadgeProps) {
  const bgColor = color ?? categoryColor ?? "#6b7280";

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium",
        className
      )}
      style={{
        backgroundColor: `${bgColor}20`,
        color: bgColor,
        borderWidth: 1,
        borderColor: `${bgColor}40`,
      }}
    >
      <span
        className="size-1.5 rounded-full shrink-0"
        style={{ backgroundColor: bgColor }}
      />
      {name}
      {onRemove && (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onRemove();
          }}
          className="ml-0.5 -mr-0.5 rounded-full p-0.5 hover:bg-black/10 dark:hover:bg-white/10 transition-colors"
          aria-label={`Remove ${name}`}
        >
          <svg
            width="10"
            height="10"
            viewBox="0 0 10 10"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
          >
            <path d="M3 3l4 4M7 3l-4 4" />
          </svg>
        </button>
      )}
    </span>
  );
}
