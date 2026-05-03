import React from "react";

export default function Chip({
                               children,
                               className = '',
                             }: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <span className={`rounded-full px-3 py-1 text-xs font-semibold ${className}`}>
      {children}
    </span>
  );
}
