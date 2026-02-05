import { Card } from "@/components/ui/card";
import { Gift } from "lucide-react";

export default function ContributePage() {
  return (
    <div className="min-h-screen p-6">
      <div className="max-w-6xl mx-auto">
        <h1 className="text-2xl font-bold text-gray-800 mb-6">Đóng Góp Frame</h1>
        
        <Card className="p-12 text-center bg-white/80 backdrop-blur-sm border-pink-100">
          <Gift className="w-16 h-16 mx-auto mb-4 text-pink-300" />
          <h2 className="text-xl font-semibold text-gray-700 mb-2">Chia sẻ Frame của bạn</h2>
          <p className="text-gray-500">Đóng góp khung ảnh để cộng đồng cùng sử dụng</p>
        </Card>
      </div>
    </div>
  );
}
