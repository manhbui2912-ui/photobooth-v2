import { Card } from "@/components/ui/card";
import { Mail } from "lucide-react";

export default function ContactPage() {
  return (
    <div className="min-h-screen p-6">
      <div className="max-w-6xl mx-auto">
        <h1 className="text-2xl font-bold text-gray-800 mb-6">Liên Hệ</h1>
        
        <Card className="p-12 text-center bg-white/80 backdrop-blur-sm border-pink-100">
          <Mail className="w-16 h-16 mx-auto mb-4 text-pink-300" />
          <h2 className="text-xl font-semibold text-gray-700 mb-2">Liên hệ với chúng tôi</h2>
          <p className="text-gray-500">Gửi phản hồi, đề xuất hoặc báo lỗi</p>
        </Card>
      </div>
    </div>
  );
}
