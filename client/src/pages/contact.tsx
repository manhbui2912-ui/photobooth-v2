import { useQuery } from "@tanstack/react-query";
import { Card } from "@/components/ui/card";
import { Mail, Phone, MapPin, Facebook, MessageCircle, Send } from "lucide-react";
import { SiTiktok, SiInstagram, SiYoutube } from "react-icons/si";
import { Button } from "@/components/ui/button";
import type { SiteSettings } from "@shared/schema";

export default function ContactPage() {
  const { data: settings, isLoading } = useQuery<SiteSettings>({
    queryKey: ["/api/settings"],
  });

  if (isLoading) {
    return (
      <div className="min-h-screen p-6 flex items-center justify-center">
        <p className="text-gray-500">Đang tải...</p>
      </div>
    );
  }

  const contact = settings?.contact;
  const social = settings?.social;

  const socialLinks = [
    { icon: Facebook, label: "Facebook", url: social?.facebook, color: "bg-blue-600" },
    { icon: SiTiktok, label: "TikTok", url: social?.tiktok, color: "bg-black" },
    { icon: SiInstagram, label: "Instagram", url: social?.instagram, color: "bg-gradient-to-tr from-yellow-400 via-pink-500 to-purple-600" },
    { icon: MessageCircle, label: "Zalo", url: social?.zalo, color: "bg-blue-500" },
    { icon: Send, label: "Telegram", url: social?.telegram, color: "bg-sky-500" },
    { icon: SiYoutube, label: "YouTube", url: social?.youtube, color: "bg-red-600" },
  ].filter(link => link.url);

  return (
    <div className="min-h-screen p-6 bg-gradient-to-b from-pink-50 to-white">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl font-bold text-pink-600 mb-2 text-center">Liên Hệ</h1>
        <p className="text-gray-500 text-center mb-8">Kết nối với chúng tôi qua các kênh bên dưới</p>
        
        {/* Contact Info */}
        <Card className="p-6 bg-white border-pink-100 mb-6">
          <h2 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
            <Mail className="w-5 h-5 text-pink-500" />
            Thông tin liên hệ
          </h2>
          <div className="space-y-4">
            {contact?.email && (
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-pink-100 flex items-center justify-center">
                  <Mail className="w-5 h-5 text-pink-500" />
                </div>
                <div>
                  <p className="text-sm text-gray-500">Email</p>
                  <a href={`mailto:${contact.email}`} className="text-gray-800 hover:text-pink-600" data-testid="link-email">
                    {contact.email}
                  </a>
                </div>
              </div>
            )}
            {contact?.phone && (
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-pink-100 flex items-center justify-center">
                  <Phone className="w-5 h-5 text-pink-500" />
                </div>
                <div>
                  <p className="text-sm text-gray-500">Điện thoại</p>
                  <a href={`tel:${contact.phone}`} className="text-gray-800 hover:text-pink-600" data-testid="link-phone">
                    {contact.phone}
                  </a>
                </div>
              </div>
            )}
            {contact?.address && (
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-pink-100 flex items-center justify-center">
                  <MapPin className="w-5 h-5 text-pink-500" />
                </div>
                <div>
                  <p className="text-sm text-gray-500">Địa chỉ</p>
                  <p className="text-gray-800" data-testid="text-address">{contact.address}</p>
                </div>
              </div>
            )}
          </div>
        </Card>

        {/* Social Links */}
        {socialLinks.length > 0 && (
          <Card className="p-6 bg-white border-pink-100">
            <h2 className="text-lg font-semibold text-gray-800 mb-4">Mạng xã hội</h2>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
              {socialLinks.map((link) => {
                const Icon = link.icon;
                return (
                  <a
                    key={link.label}
                    href={link.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    data-testid={`link-social-${link.label.toLowerCase()}`}
                  >
                    <Button
                      variant="outline"
                      className="w-full justify-start gap-2 h-12 hover:shadow-md transition-shadow"
                    >
                      <div className={`w-8 h-8 rounded-lg ${link.color} flex items-center justify-center`}>
                        <Icon className="w-4 h-4 text-white" />
                      </div>
                      <span>{link.label}</span>
                    </Button>
                  </a>
                );
              })}
            </div>
          </Card>
        )}
      </div>
    </div>
  );
}
