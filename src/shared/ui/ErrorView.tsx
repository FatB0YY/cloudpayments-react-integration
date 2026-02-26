import type { FC } from "react";

import { cn } from "../lib/cn";

interface ErrorViewProps {
  className?: string;
  title?: string;
  description?: string;
}

export const ErrorView: FC<ErrorViewProps> = ({
  className,
  description = "Пожалуйста, попробуйте позже",
  title,
}) => {
  return (
    <div className={cn("py-10 text-center", className)}>
      <p className="text-destructive text-lg font-medium">{title}</p>
      <p className="text-muted-foreground text-sm">{description}</p>
    </div>
  );
};
