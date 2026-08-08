import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupAction,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/renderer/components/ui/sidebar";

import { HugeiconsIcon } from "@hugeicons/react";

import {
  Calendar01Icon,
  Calendar03Icon,
  Task01Icon,
  CheckmarkCircle01Icon,
  FavouriteIcon,
  Settings01Icon,
  PlusSignIcon
} from "@hugeicons/core-free-icons";
import { CalendarDays, CalendarRange, CheckCircle2, ListTodo, Star, StarIcon, User2 } from "lucide-react";
import { ModeToggle } from "../ui/mode-toggle";
export function AppSidebar() {
  const items = [
    {
      title: "Today",
      icon: CalendarDays,
    },
    {
      title: "Upcoming",
      icon: CalendarRange,
    },
    {
      title: "All Tasks",
      icon: ListTodo,
    },
    {
      title: "Completed",
      icon: CheckCircle2,
    },
    {
      title: "Important",
      icon: Star,
    }

  ]
  const projects = [
    {
      id: 1,
      name: "Work",
      color: "#3B82F6", // blue
    },
    {
      id: 2,
      name: "Personal",
      color: "#22C55E", // green
    },
    {
      id: 3,
      name: "Study",
      color: "#EC4899", // pink
    },
    {
      id: 4,
      name: "Shopping",
      color: "#EAB308", // yellow
    },
  ];
  return (
    <Sidebar className="border-r bg-zinc-950" collapsible="icon">
      {/* Header */}
      <SidebarHeader className="border-b border-zinc-800 p-4">
        <div className="flex items-center gap-3">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-violet-600 text-sm font-bold">
            ✓
          </div>

          <span className="font-semibold group-data-[collapsible=icon]:hidden">Taskify</span>
        </div>
      </SidebarHeader>

      {/* Content */}
      <SidebarContent className="p-2">

        <SidebarMenu>

          {items.map((item) => (
            <SidebarMenuItem key={item.title} >
              <SidebarMenuButton>
                <item.icon />
                <span>{item.title}</span>
                <span className="ml-auto text-xs">6</span>
              </SidebarMenuButton>
            </SidebarMenuItem>
          ))}

        </SidebarMenu>

        {/* Projects */}
        <SidebarGroup className="p-1">
          <SidebarGroupLabel>Projects</SidebarGroupLabel>
          <SidebarGroupAction className="right-1" >
            <HugeiconsIcon icon={PlusSignIcon} size={16} />
          </SidebarGroupAction>
          <SidebarGroupContent>
            <SidebarMenu>
              {projects.map((project) => (
                <SidebarMenuItem key={project.id}>
                  <SidebarMenuButton>
                    <div
                      className="h-2 w-2 rounded-full"
                      style={{ backgroundColor: project.color }}
                    />
                    <span>{project.name}</span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}

            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      {/* Footer */}
      <SidebarFooter className="border-t border-zinc-800 p-3">
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton>
              <HugeiconsIcon icon={Settings01Icon} size={18} />
              <span>Settings</span>
            </SidebarMenuButton>
          </SidebarMenuItem>
          <SidebarMenuItem>
            <ModeToggle />
          </SidebarMenuItem>
          <SidebarMenuItem>
            <SidebarMenuButton>
              <User2 /> Username
            </SidebarMenuButton>
          </SidebarMenuItem>

        </SidebarMenu>


      </SidebarFooter>
    </Sidebar>
  );
}