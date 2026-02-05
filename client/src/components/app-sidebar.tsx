import { Home, Image, Frame, PenTool, Gift, Mail, ChevronDown, Star, Camera } from "lucide-react";
import { Link, useLocation } from "wouter";
import { cn } from "@/lib/utils";
import { useState } from "react";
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
  { icon: Gift, label: "Đóng Góp Frame", href: "/contribute" },
  { icon: Mail, label: "Liên Hệ", href: "/contact" },
];

const freeTools = [
  { label: "Ghép ảnh", href: "/tools/collage" },
  { label: "Resize ảnh", href: "/tools/resize" },
  { label: "Nén ảnh", href: "/tools/compress" },
];

export function AppSidebar() {
  const [location] = useLocation();
  const [showFreeTools, setShowFreeTools] = useState(false);

  return (
    <Sidebar className="border-r-0">
      <SidebarHeader className="p-4">
        <button 
          className="w-full flex justify-end text-gray-400 hover:text-gray-600"
          data-testid="button-close-sidebar"
        >
          <span className="sr-only">Close</span>
        </button>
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
                        item.primary && isActive
                          ? "bg-gradient-to-r from-pink-500 to-pink-400 text-white shadow-lg"
                          : isActive
                          ? "bg-pink-100 text-pink-700 border border-pink-200"
                          : "bg-white text-gray-600 border border-gray-200 hover:border-pink-200 hover:bg-pink-50"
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
            <button
              onClick={() => setShowFreeTools(!showFreeTools)}
              className="w-full flex items-center justify-between gap-3 px-4 py-3 rounded-xl text-sm font-medium bg-white text-gray-600 border border-gray-200 hover:border-pink-200 hover:bg-pink-50 transition-all"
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
            </button>
          </SidebarMenuItem>

          {showFreeTools && (
            <div className="ml-6 space-y-1 mt-1">
              {freeTools.map((tool) => (
                <SidebarMenuItem key={tool.href}>
                  <SidebarMenuButton asChild>
                    <Link href={tool.href}>
                      <div className="px-4 py-2 rounded-lg text-sm text-gray-500 hover:text-pink-600 hover:bg-pink-50 transition-all">
                        {tool.label}
                      </div>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </div>
          )}
        </SidebarMenu>

        <div className="mt-6 mx-2 p-4 rounded-xl bg-gradient-to-br from-pink-50 to-pink-100 border border-pink-200">
          <div className="flex items-start gap-2 text-pink-600">
            <span className="text-lg">💡</span>
            <p className="text-xs leading-relaxed">
              Website có thể sử dụng trên cả điện thoại lẫn máy tính (hoặc mọi thiết bị có camera)
            </p>
          </div>
        </div>
      </SidebarContent>

      <SidebarFooter className="p-4">
        <div className="p-4 rounded-xl bg-gradient-to-br from-gray-50 to-gray-100 border border-gray-200">
          <p className="text-[10px] text-gray-400 uppercase tracking-wide mb-2">Dành cho chủ shop</p>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-pink-400 to-pink-500 flex items-center justify-center">
              <Camera className="w-5 h-5 text-white" />
            </div>
            <div>
              <p className="text-sm font-medium text-gray-700">Phần mềm Photobooth Kinh Doanh</p>
              <p className="text-xs text-gray-400">hihibooth.app · <span className="text-pink-500 cursor-pointer">Xem ngay</span></p>
            </div>
          </div>
        </div>
      </SidebarFooter>
    </Sidebar>
  );
}
