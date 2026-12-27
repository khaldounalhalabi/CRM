import { Separator } from "@/components/ui/separator";
import { SidebarTrigger } from "@/components/ui/sidebar";
import { crmTarget } from "@/lib/crm";
import { Badge } from "@/components/ui/badge";
export function SiteHeader({ title }: { title: string }) {
  return (
    <header className="flex h-14 shrink-0 items-center gap-2 border-b">
      <div className="flex w-full items-center gap-2 px-4 lg:px-6">
        <SidebarTrigger className="-ml-1" />
        <Separator
          orientation="vertical"
          className="mx-2 h-4 data-vertical:self-auto"
        />
        <h1 className="text-base font-medium">{title}</h1>
        <Badge variant="outline" className="ml-auto">
          <span className="size-1.5 rounded-full bg-emerald-500" />
          {crmTarget}
        </Badge>
      </div>
    </header>
  );
}
