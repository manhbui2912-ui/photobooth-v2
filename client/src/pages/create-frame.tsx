import { useState, useEffect } from "react";
import { ExternalLink, Palette, Download, Wand2, Sparkles, Gift, Grid3X3, LayoutGrid, Layers } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import type { SiteSettings } from "@shared/schema";

interface CanvaTemplate {
  id: string;
  title: string;
  description: string;
  icon: typeof Grid3X3;
  templateKey: "template1x4" | "template2x2" | "template2x3";
}

const canvaTemplates: CanvaTemplate[] = [
  { 
    id: "1x4", 
    title: "Mẫu 4 Ảnh (1×4)", 
    description: "Dành cho bố cục chụp 4 ảnh.", 
    icon: Layers,
    templateKey: "template1x4"
  },
  { 
    id: "2x2", 
    title: "Mẫu 4 Ảnh (2×2)", 
    description: "Dành cho bố cục chụp 4 ảnh 2×2.", 
    icon: LayoutGrid,
    templateKey: "template2x2"
  },
  { 
    id: "2x3", 
    title: "Mẫu 6 Ảnh (2×3)", 
    description: "Dành cho bố cục chụp 6 ảnh 2×3.", 
    icon: Grid3X3,
    templateKey: "template2x3"
  },
];

export default function CreateFramePage() {
  const [settings, setSettings] = useState<SiteSettings | null>(null);

  useEffect(() => {
    fetch("/api/settings")
      .then(res => res.json())
      .then(data => setSettings(data))
      .catch(() => {});
  }, []);

  const getTemplateUrl = (key: "template1x4" | "template2x2" | "template2x3") => {
    return settings?.canvaTemplates?.[key] || "";
  };

  const photopeaUrl = settings?.createFrameGuide?.photopeaUrl || "https://www.photopea.com";
  const canvaProUrl = settings?.createFrameGuide?.canvaProUrl || "";

  return (
    <div className="min-h-screen bg-gradient-to-b from-pink-50 to-white">
      {/* Header */}
      <header className="py-8 px-4 text-center">
        <h1 className="text-2xl md:text-3xl font-bold text-pink-600 flex items-center justify-center gap-2">
          <Sparkles className="w-6 h-6" />
          Tự Tạo Frame Riêng
          <Sparkles className="w-6 h-6" />
        </h1>
        <p className="text-pink-500 mt-2 text-sm">Hướng dẫn tạo khung ảnh theo phong cách của bạn</p>
      </header>

      <div className="max-w-4xl mx-auto px-4 pb-12 space-y-8">
        {/* Step 1: Choose Canva Template */}
        <section>
          <h2 className="text-lg font-bold text-gray-800 mb-4 flex items-center gap-2">
            <span className="w-8 h-8 rounded-full bg-pink-500 text-white flex items-center justify-center text-sm font-bold">1</span>
            Chọn Mẫu Canva Có Sẵn
          </h2>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {canvaTemplates.map((template) => {
              const Icon = template.icon;
              const templateUrl = getTemplateUrl(template.templateKey);
              
              return (
                <Card key={template.id} className="p-6 text-center border-pink-100 hover:border-pink-300 transition-colors">
                  <div className="w-12 h-12 mx-auto mb-3 rounded-lg bg-pink-50 flex items-center justify-center">
                    <Icon className="w-6 h-6 text-pink-400" />
                  </div>
                  <h3 className="font-semibold text-gray-800">{template.title}</h3>
                  <p className="text-xs text-gray-500 mt-1 mb-4">{template.description}</p>
                  {templateUrl ? (
                    <a href={templateUrl} target="_blank" rel="noopener noreferrer">
                      <Button className="bg-pink-500 hover:bg-pink-600 w-full" data-testid={`button-template-${template.id}`}>
                        Dùng Mẫu Này
                      </Button>
                    </a>
                  ) : (
                    <Button disabled className="w-full opacity-50">
                      Chưa có mẫu
                    </Button>
                  )}
                </Card>
              );
            })}
          </div>
        </section>

        {/* Step 2: Customize */}
        <section>
          <h2 className="text-lg font-bold text-gray-800 mb-4 flex items-center gap-2">
            <span className="w-8 h-8 rounded-full bg-pink-500 text-white flex items-center justify-center text-sm font-bold">2</span>
            Sáng Tạo Theo Phong Cách Của Bạn
          </h2>
          
          <Card className="p-6 border-pink-100">
            <div className="flex flex-col md:flex-row gap-6">
              <div className="flex-shrink-0 w-32 h-40 bg-gradient-to-br from-pink-100 to-purple-100 rounded-lg flex items-center justify-center border-2 border-dashed border-pink-300">
                <Palette className="w-12 h-12 text-pink-400" />
              </div>
              <div className="flex-1">
                <p className="text-gray-700 mb-4">Sau khi mở mẫu, bạn có thể thoải mái:</p>
                <ul className="space-y-2 text-sm text-gray-600">
                  <li className="flex items-start gap-2">
                    <span className="text-pink-500 font-bold">🎨</span>
                    <span>Thay đổi màu sắc</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-pink-500 font-bold">✨</span>
                    <span>Thêm sticker, họa tiết (kể cả loại Pro)</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-pink-500 font-bold">🔤</span>
                    <span>Chèn chữ viết, tên của bạn</span>
                  </li>
                </ul>
                <div className="mt-4 p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
                  <p className="text-xs text-yellow-800">
                    <strong>Lưu ý:</strong> Giữ nguyên phần màu tím ở giữa để làm nền xóa.
                  </p>
                </div>
                <div className="mt-3 p-3 bg-pink-50 border border-pink-200 rounded-lg">
                  <p className="text-xs text-pink-700">
                    💡 <strong>Mẹo:</strong> Mọi người có thể tải frame chỉ có background trước rồi xóa phông sau đó mới vứt lại lên canva để lắp thêm sticker (tránh việc xóa bị lem nhem vào sticker có độ phức tạp cao)
                  </p>
                </div>
              </div>
            </div>
          </Card>

          {/* Canva Pro Promo */}
          {canvaProUrl && (
            <Card className="mt-4 p-4 bg-gradient-to-r from-cyan-50 to-blue-50 border-cyan-200">
              <div className="flex items-start gap-3">
                <Gift className="w-5 h-5 text-cyan-600 flex-shrink-0 mt-0.5" />
                <div>
                  <p className="text-sm text-cyan-800">
                    <strong>Góc Quảng Cáo ^^ :</strong><br />
                    Để làm frame thuận tiện và sử dụng kho tài nguyên vô hạn cùng các tính năng PRO, bạn nên có <strong>Canva Pro</strong>. Nếu bạn cần chỗ mua giá rẻ, mình có bán chỉ từ 29.000đ/năm tại{" "}
                    <a 
                      href={canvaProUrl} 
                      target="_blank" 
                      rel="noopener noreferrer" 
                      className="text-pink-600 font-semibold hover:underline"
                      data-testid="link-canva-pro"
                    >
                      {canvaProUrl.replace("https://", "").replace("http://", "")}
                    </a>
                    .
                  </p>
                </div>
              </div>
            </Card>
          )}
        </section>

        {/* Step 3: Download & Remove Background */}
        <section>
          <h2 className="text-lg font-bold text-gray-800 mb-4 flex items-center gap-2">
            <span className="w-8 h-8 rounded-full bg-pink-500 text-white flex items-center justify-center text-sm font-bold">3</span>
            Tải Ảnh Về
          </h2>
          
          <Card className="p-6 border-pink-100">
            <h3 className="font-semibold text-gray-800 mb-4 flex items-center gap-2">
              <Wand2 className="w-5 h-5 text-purple-500" />
              Tự Xóa Nền Bằng Photopea
            </h3>
            
            <div className="flex flex-col md:flex-row gap-6">
              <div className="flex-shrink-0 w-32 h-32 bg-gradient-to-br from-gray-100 to-gray-200 rounded-lg flex items-center justify-center border">
                <div className="text-center">
                  <Download className="w-8 h-8 text-gray-400 mx-auto" />
                  <span className="text-[10px] text-gray-500 mt-1 block">PNG</span>
                </div>
              </div>
              <div className="flex-1">
                <ol className="space-y-2 text-sm text-gray-600 list-decimal list-inside">
                  <li>
                    Truy cập{" "}
                    <a 
                      href={photopeaUrl} 
                      target="_blank" 
                      rel="noopener noreferrer" 
                      className="text-blue-600 hover:underline font-medium"
                      data-testid="link-photopea"
                    >
                      Photopea.com
                      <ExternalLink className="w-3 h-3 inline ml-1" />
                    </a>
                  </li>
                  <li>Kéo file ảnh bạn vừa tải từ Canva vào giao diện.</li>
                  <li>Chọn công cụ <strong>Magic Wand</strong> 🪄 (Cây Đũa Thần).</li>
                  <li>Nhấp chuột vào vùng màu ở giữa để chọn nó.</li>
                  <li>Nhấn phím <strong>Delete</strong> trên bàn phím.</li>
                  <li>Vào <strong>File &gt; Export as &gt; PNG</strong>. Nhấn <strong>Save</strong>.</li>
                </ol>
                
                <div className="mt-4 p-3 bg-pink-50 border border-pink-200 rounded-lg">
                  <p className="text-xs text-pink-700">
                    💡 Mọi người có thể tải frame chỉ có background trước rồi xóa phông sau đó mới vứt lại lên canva để lắp thêm sticker (tránh việc xóa bị lem nhem vào sticker có độ phức tạp cao)
                  </p>
                </div>
              </div>
            </div>
          </Card>
        </section>

        {/* Final CTA */}
        <Card className="p-6 text-center bg-gradient-to-br from-pink-500 to-pink-600 border-0 text-white">
          <h3 className="text-lg font-bold mb-2">🎉 Hoàn Thành!</h3>
          <p className="text-sm text-pink-100 mb-4">
            Sau khi có file PNG trong suốt, bạn có thể quay lại trang Photobooth và upload frame của mình!
          </p>
          <a href="/">
            <Button variant="secondary" className="bg-white text-pink-600 hover:bg-pink-50" data-testid="button-go-photobooth">
              Quay lại Photobooth
            </Button>
          </a>
        </Card>
      </div>
    </div>
  );
}
