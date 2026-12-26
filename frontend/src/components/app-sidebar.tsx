import type { ComponentProps } from "react";
import {
  Activity,
  Building2,
  CircleGauge,
  ClipboardList,
  ContactRound,
  ListChecks,
  Mail,
  Settings2,
  ShieldCheck,
  Workflow,
  LogOut,
  BriefcaseBusiness,
} from "lucide-react";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarGroupContent,
  useSidebar,
} from "@/components/ui/sidebar";
import type { Resource } from "@/lib/crm";
export type View = "overview" | Resource;
const groups = [
  {
    label: "Workspace",
    items: [
      ["overview", "Overview", CircleGauge],
      ["leads", "Leads", BriefcaseBusiness],
      ["companies", "Companies", Building2],
      ["contacts", "Contacts", ContactRound],
      ["messages", "Correspondence", Mail],
      ["follow_ups", "Follow-ups", ListChecks],
    ],
  },
  {
    label: "Operations",
    items: [
      ["lead_notes", "Notes", ClipboardList],
      ["activities", "Activity", Activity],
      ["automation_runs", "Automation runs", Workflow],
      ["suppression_list", "Suppression", ShieldCheck],
      ["settings", "Settings", Settings2],
    ],
  },
] as const;
export function AppSidebar({
  view,
  onView,
  email,
  onSignOut,
  ...props
}: ComponentProps<typeof Sidebar> & {
  view: View;
  onView: (view: View) => void;
  email: string;
  onSignOut: () => void;
}) {
  const { isMobile, setOpenMobile } = useSidebar();
  function selectView(next: View) {
    onView(next);
    if (isMobile) setOpenMobile(false);
  }
  return (
    <Sidebar collapsible="offcanvas" {...props}>
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton size="lg" onClick={() => selectView("overview")}>
              <span className="flex size-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
                <BriefcaseBusiness className="size-4" />
              </span>
              <span className="grid flex-1 text-left">
                <span className="font-semibold">Freelance CRM</span>
                <span className="text-xs text-muted-foreground">
                  Local workspace
                </span>
              </span>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>
      <SidebarContent>
        {groups.map((group) => (
          <SidebarGroup key={group.label}>
            <SidebarGroupLabel>{group.label}</SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                {group.items.map(([id, text, Icon]) => (
                  <SidebarMenuItem key={id}>
                    <SidebarMenuButton
                      isActive={view === id}
                      onClick={() => selectView(id)}
                      tooltip={text}
                    >
                      <Icon />
                      <span>{text}</span>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                ))}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        ))}
      </SidebarContent>
      <SidebarFooter>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton onClick={onSignOut}>
              <LogOut />
              <span className="truncate" title={email}>
                Sign out
              </span>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
    </Sidebar>
  );
}
