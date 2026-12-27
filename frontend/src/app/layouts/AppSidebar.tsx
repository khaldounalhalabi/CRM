import { Link, useLocation } from "react-router";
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
  UserRound,
} from "lucide-react";
import { toast } from "sonner";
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
} from "@/shared/ui/sidebar";
import { useAuth } from "@/shared/auth/useAuth";
import { authService } from "@/shared/auth/authServiceInstance";
const groups = [
  {
    label: "Workspace",
    items: [
      ["/", "Overview", CircleGauge],
      ["/leads", "Leads", BriefcaseBusiness],
      ["/companies", "Companies", Building2],
      ["/contacts", "Contacts", ContactRound],
      ["/messages", "Correspondence", Mail],
      ["/follow-ups", "Follow-ups", ListChecks],
    ],
  },
  {
    label: "Operations",
    items: [
      ["/lead-notes", "Notes", ClipboardList],
      ["/activities", "Activity", Activity],
      ["/automation-runs", "Automation runs", Workflow],
      ["/suppression-list", "Suppression", ShieldCheck],
      ["/settings", "Settings", Settings2],
    ],
  },
] as const;
export function AppSidebar() {
  const { pathname } = useLocation();
  const { isMobile, setOpenMobile } = useSidebar();
  const { session } = useAuth();
  function closeMobile() {
    if (isMobile) setOpenMobile(false);
  }
  return (
    <Sidebar collapsible="offcanvas">
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton
              size="lg"
              render={<Link to="/" />}
              onClick={closeMobile}
            >
              <span className="flex size-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
                <BriefcaseBusiness className="size-4" />
              </span>
              <span className="grid flex-1 text-left">
                <span className="font-semibold">Freelance CRM</span>
                <span className="text-xs text-muted-foreground">
                  Owner workspace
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
                {group.items.map(([path, text, Icon]) => (
                  <SidebarMenuItem key={path}>
                    <SidebarMenuButton
                      render={<Link to={path} />}
                      isActive={
                        pathname === path ||
                        (path !== "/" && pathname.startsWith(`${path}/`))
                      }
                      onClick={closeMobile}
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
            <SidebarMenuButton
              render={<Link to="/profile" />}
              isActive={pathname === "/profile"}
              onClick={closeMobile}
            >
              <UserRound />
              <span className="truncate" title={session?.user.email}>
                Profile
              </span>
            </SidebarMenuButton>
          </SidebarMenuItem>
          <SidebarMenuItem>
            <SidebarMenuButton
              onClick={() =>
                void authService
                  .signOut()
                  .catch((error) => toast.error(error.message))
              }
            >
              <LogOut />
              <span>Sign out</span>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
    </Sidebar>
  );
}
