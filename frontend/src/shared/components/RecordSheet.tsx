import { useNavigate, useLocation } from "react-router";
import type { ReactNode } from "react";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
} from "@/shared/ui/sheet";
export function RecordSheet({
  title,
  description,
  basePath,
  children,
}: {
  title: string;
  description: string;
  basePath: string;
  children: ReactNode;
}) {
  const navigate = useNavigate();
  const { search } = useLocation();
  return (
    <Sheet
      open
      onOpenChange={(open) => {
        if (!open) void navigate({ pathname: basePath, search });
      }}
    >
      <SheetContent className="w-full sm:max-w-2xl">
        <SheetHeader>
          <SheetTitle>{title}</SheetTitle>
          <SheetDescription>{description}</SheetDescription>
        </SheetHeader>
        <div className="flex min-h-0 flex-1 flex-col gap-5 overflow-y-auto px-4 pb-6">
          {children}
        </div>
      </SheetContent>
    </Sheet>
  );
}
