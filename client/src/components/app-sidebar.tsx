import { Home, Image, Frame, PenTool, Mail, ChevronDown, Star, Lightbulb } from "lucide-react";
import { Link, useLocation } from "wouter";
import { cn } from "@/lib/utils";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Sidebar,
  SidebarContent,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarFooter,
} from "@/components/ui/sidebar";

const menuItems = [
  { icon: Home, label: "Trang Chủ", href: "/", primary: true },
  { icon: Image, label: "Xem Ảnh FeedBack", href: "/feedback" },
  { icon: Frame, label: "Xem Frame", href: "/frames" },
  { icon: PenTool, label: "Tự Tạo Frame Riêng", href: "/create-frame" },
  { icon: Mail, label: "Liên Hệ", href: "/contact" },
];

const freeTools = [
  { label: "Ghép ảnh", href: "/tools/collage" },
  { label: "Resize ảnh", href: "/tools/resize" },
  { label: "Nén ảnh", href: "/tools/compress" },
];

interface AppSidebarProps {
  side?: "left" | "right";
}

export function AppSidebar({ side = "left" }: AppSidebarProps) {
  const [location] = useLocation();
  const [showFreeTools, setShowFreeTools] = useState(false);

  return (
    <Sidebar side={side} className={side === "right" ? "border-l-0" : "border-r-0"}>
      <SidebarHeader className="p-4">
      </SidebarHeader>

      <SidebarContent className="px-3">
        <SidebarMenu>
          {menuItems.map((item) => {
            const isActive = location === item.href;
            const Icon = item.icon;
            
            return (
              <SidebarMenuItem key={item.href}>
                <SidebarMenuButton asChild>
                  <Link href={item.href}>
                    <div
                      className={cn(
                        "w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all",
                        isActive
                          ? "bg-gradient-to-r from-pink-500 to-pink-400 text-white shadow-lg"
                          : "bg-white text-gray-600 border border-gray-200"
                      )}
                      data-testid={`link-${item.href.replace("/", "") || "home"}`}
                    >
                      <Icon className="w-5 h-5" />
                      <span>{item.label}</span>
                    </div>
                  </Link>
                </SidebarMenuButton>
              </SidebarMenuItem>
            );
          })}

          <SidebarMenuItem>
            <Button
              variant="outline"
              onClick={() => setShowFreeTools(!showFreeTools)}
              className="w-full flex items-center justify-between gap-3 rounded-xl"
              data-testid="button-free-tools"
            >
              <div className="flex items-center gap-3">
                <Star className="w-5 h-5 text-yellow-500" />
                <span>Tiện Ích Free Khác</span>
              </div>
              <ChevronDown className={cn(
                "w-4 h-4 transition-transform",
                showFreeTools && "rotate-180"
              )} />
            </Button>
          </SidebarMenuItem>

          {showFreeTools && (
            <div className="ml-6 space-y-1 mt-1">
              {freeTools.map((tool) => (
                <SidebarMenuItem key={tool.href}>
                  <SidebarMenuButton asChild>
                    <Link href={tool.href}>
                      <Button variant="ghost" size="sm" className="w-full justify-start">
                        {tool.label}
                      </Button>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </div>
          )}
        </SidebarMenu>

        <div className="mt-6 mx-2 p-4 rounded-xl bg-gradient-to-br from-pink-50 to-pink-100 border border-pink-200">
          <div className="flex items-start gap-2 text-pink-600">
            <Lightbulb className="w-5 h-5 flex-shrink-0" />
            <p className="text-xs leading-relaxed">
              Website có thể sử dụng trên cả điện thoại lẫn máy tính (hoặc mọi thiết bị có camera)
            </p>
          </div>
        </div>
      </SidebarContent>

      <SidebarFooter className="p-4">
        <div className="p-3 rounded-xl bg-gradient-to-br from-pink-50 to-pink-100 border border-pink-200 text-center">
          <p className="text-xs text-pink-600 font-medium">PhotoBooth Online</p>
          <p className="text-[10px] text-pink-400 mt-1">Chụp ảnh đẹp, chia sẻ khoảnh khắc</p>
        </div>
      </SidebarFooter>
    </Sidebar>
  );
}
