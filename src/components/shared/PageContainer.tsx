import type { ReactNode } from "react";

interface PageContainerProps {
  children: ReactNode;
  className?: string;
}

export function PageContainer({ children, className = "" }: PageContainerProps) {
  // TODO: Add motion transitions here for entering/exiting pages (e.g., Framer Motion)
  return (
    <div className={`page-container ${className}`}>
      {children}
    </div>
  );
}
