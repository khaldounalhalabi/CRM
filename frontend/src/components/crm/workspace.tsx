import { useState } from "react";
import { AppSidebar, type View } from "@/components/app-sidebar";
import { SiteHeader } from "@/components/site-header";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import { Overview } from "@/components/crm/overview";
import { ResourceView } from "@/components/crm/resource-view";
import { resources } from "@/components/crm/resources";

export default function Workspace({
  email,
  onSignOut,
}: {
  email: string;
  onSignOut: () => void;
}) {
  const [view, setView] = useState<View>("overview");
  const [selectedLead, setSelectedLead] = useState<string | undefined>();
  const [revision, setRevision] = useState(0);
  function navigate(next: View) {
    setView(next);
    setSelectedLead(undefined);
    setRevision((r) => r + 1);
  }
  function openLead(id: string) {
    setView("leads");
    setSelectedLead(id);
    setRevision((r) => r + 1);
  }
  return (
    <SidebarProvider>
      <AppSidebar
        view={view}
        onView={navigate}
        email={email}
        onSignOut={onSignOut}
      />
      <SidebarInset>
        <SiteHeader
          title={view === "overview" ? "Overview" : resources[view].title}
        />
        <main className="@container/main flex flex-1 flex-col gap-5 p-4 lg:p-6">
          <div>
            <h2 className="text-2xl font-semibold tracking-tight">
              {view === "overview"
                ? "Acquisition overview"
                : resources[view].title}
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              {view === "overview"
                ? "Track opportunities, follow-ups and workflow outcomes."
                : resources[view].description}
            </p>
          </div>
          {view === "overview" ? (
            <Overview onLead={openLead} />
          ) : (
            <ResourceView
              key={`${view}-${revision}`}
              table={view}
              initialId={selectedLead}
              onOpenLead={openLead}
            />
          )}
        </main>
      </SidebarInset>
    </SidebarProvider>
  );
}
