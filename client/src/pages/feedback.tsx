import { Card } from "@/components/ui/card";
import { Image, Heart } from "lucide-react";
import { useQuery } from "@tanstack/react-query";

interface FeedbackImage {
  id: string;
  url: string;
  caption?: string;
  createdAt: string;
}

export default function FeedbackPage() {
  const { data: images = [], isLoading } = useQuery<FeedbackImage[]>({
    queryKey: ["/api/admin/feedback-images"],
  });

  return (
    <div className="min-h-screen p-6">
      <div className="max-w-6xl mx-auto">
        <h1 className="text-2xl font-bold text-gray-800 mb-2">Xem Ảnh FeedBack</h1>
        <p className="text-gray-500 mb-6">Những khoảnh khắc đẹp từ người dùng PhotoBooth</p>
        
        {isLoading ? (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="aspect-[3/4] bg-pink-100 rounded-xl animate-pulse" />
            ))}
          </div>
        ) : images.length === 0 ? (
          <Card className="p-12 text-center bg-white/80 backdrop-blur-sm border-pink-100">
            <Image className="w-16 h-16 mx-auto mb-4 text-pink-300" />
            <h2 className="text-xl font-semibold text-gray-700 mb-2">Chưa có ảnh feedback</h2>
            <p className="text-gray-500">Các ảnh đẹp từ người dùng sẽ được hiển thị tại đây</p>
          </Card>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {images.map((image) => (
              <Card 
                key={image.id} 
                className="overflow-hidden bg-white/80 backdrop-blur-sm border-pink-100 group hover:shadow-lg transition-shadow"
              >
                <div className="aspect-[3/4] relative overflow-hidden">
                  <img
                    src={image.url}
                    alt={image.caption || "Feedback photo"}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    data-testid={`feedback-image-${image.id}`}
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-end justify-center pb-4">
                    <Heart className="w-6 h-6 text-white" />
                  </div>
                </div>
                {image.caption && (
                  <div className="p-3">
                    <p className="text-sm text-gray-600 line-clamp-2">{image.caption}</p>
                  </div>
                )}
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
