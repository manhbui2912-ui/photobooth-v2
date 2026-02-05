import { useState, useMemo } from "react";
import { Search, Sparkles, Eye, Image } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { type OverlayFrame, type Topic, type SiteSettings } from "@shared/schema";
import kpopPurpleFrame from "@/assets/frames/kpop-purple-1x4.png";

const layoutOptions = [
  { value: "all", label: "Tất cả Layout" },
  { value: "1x2", label: "Khung Của Layout 1×2" },
  { value: "1x3", label: "Khung Của Layout 1×3" },
  { value: "1x4", label: "Khung Của Layout 1×4" },
  { value: "2x2", label: "Khung Của Layout 2×2" },
];

// SVG overlay frames for alignment assistance (same as capture-frame-selector)
const createCornerGuide = (color: string, opacity: number = 0.6) => {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300" fill="none">
    <path d="M20 60 L20 20 L60 20" stroke="${color}" stroke-width="4" stroke-linecap="round" opacity="${opacity}"/>
    <path d="M340 20 L380 20 L380 60" stroke="${color}" stroke-width="4" stroke-linecap="round" opacity="${opacity}"/>
    <path d="M380 240 L380 280 L340 280" stroke="${color}" stroke-width="4" stroke-linecap="round" opacity="${opacity}"/>
    <path d="M60 280 L20 280 L20 240" stroke="${color}" stroke-width="4" stroke-linecap="round" opacity="${opacity}"/>
  </svg>`;
  return `data:image/svg+xml,${encodeURIComponent(svg)}`;
};

const createGridGuide = (color: string) => {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300" fill="none">
    <line x1="200" y1="20" x2="200" y2="280" stroke="${color}" stroke-width="2" stroke-dasharray="8,4" opacity="0.5"/>
    <line x1="20" y1="150" x2="380" y2="150" stroke="${color}" stroke-width="2" stroke-dasharray="8,4" opacity="0.5"/>
    <rect x="15" y="15" width="370" height="270" stroke="${color}" stroke-width="3" opacity="0.4" rx="8"/>
  </svg>`;
  return `data:image/svg+xml,${encodeURIComponent(svg)}`;
};

const createRuleOfThirds = (color: string) => {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300" fill="none">
    <line x1="133" y1="0" x2="133" y2="300" stroke="${color}" stroke-width="1.5" opacity="0.4"/>
    <line x1="267" y1="0" x2="267" y2="300" stroke="${color}" stroke-width="1.5" opacity="0.4"/>
    <line x1="0" y1="100" x2="400" y2="100" stroke="${color}" stroke-width="1.5" opacity="0.4"/>
    <line x1="0" y1="200" x2="400" y2="200" stroke="${color}" stroke-width="1.5" opacity="0.4"/>
    <circle cx="133" cy="100" r="6" fill="${color}" opacity="0.5"/>
    <circle cx="267" cy="100" r="6" fill="${color}" opacity="0.5"/>
    <circle cx="133" cy="200" r="6" fill="${color}" opacity="0.5"/>
    <circle cx="267" cy="200" r="6" fill="${color}" opacity="0.5"/>
  </svg>`;
  return `data:image/svg+xml,${encodeURIComponent(svg)}`;
};

const createHeartFrame = (color: string) => {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300" fill="none">
    <path d="M200 260 C120 200 40 140 40 90 C40 50 80 20 120 20 C150 20 175 40 200 70 C225 40 250 20 280 20 C320 20 360 50 360 90 C360 140 280 200 200 260Z" stroke="${color}" stroke-width="3" opacity="0.5" fill="none"/>
    <path d="M20 60 L20 20 L60 20" stroke="${color}" stroke-width="3" opacity="0.4"/>
    <path d="M340 20 L380 20 L380 60" stroke="${color}" stroke-width="3" opacity="0.4"/>
    <path d="M380 240 L380 280 L340 280" stroke="${color}" stroke-width="3" opacity="0.4"/>
    <path d="M60 280 L20 280 L20 240" stroke="${color}" stroke-width="3" opacity="0.4"/>
  </svg>`;
  return `data:image/svg+xml,${encodeURIComponent(svg)}`;
};

// Default built-in frames
const defaultFrames: OverlayFrame[] = [
  { id: "kpop-purple-1x4", name: "Jang Wonyoung", imageUrl: kpopPurpleFrame, type: "overlay", layout: "1x4", category: "kpop" },
  { id: "basic-1-1x4", name: "Corner Guide", imageUrl: createCornerGuide("#ec4899"), type: "overlay", layout: "1x4", category: "basic" },
  { id: "basic-2-1x4", name: "Grid Center", imageUrl: createGridGuide("#06b6d4"), type: "overlay", layout: "1x4", category: "basic" },
  { id: "basic-3-1x4", name: "Rule of Thirds", imageUrl: createRuleOfThirds("#f59e0b"), type: "overlay", layout: "1x4", category: "basic" },
  { id: "basic-4-1x4", name: "Heart Frame", imageUrl: createHeartFrame("#f472b6"), type: "overlay", layout: "1x4", category: "cute" },
  { id: "basic-5-1x4", name: "Vintage Corner", imageUrl: createCornerGuide("#a78bfa", 0.5), type: "overlay", layout: "1x4", category: "vintage" },
  { id: "basic-1-2x2", name: "Grid Basic", imageUrl: createGridGuide("#ec4899"), type: "overlay", layout: "2x2", category: "basic" },
  { id: "basic-2-2x2", name: "Grid Cute", imageUrl: createHeartFrame("#f472b6"), type: "overlay", layout: "2x2", category: "cute" },
  { id: "basic-1-1x3", name: "Strip Guide", imageUrl: createCornerGuide("#06b6d4"), type: "overlay", layout: "1x3", category: "basic" },
  { id: "basic-1-1x2", name: "Strip 2", imageUrl: createCornerGuide("#ec4899"), type: "overlay", layout: "1x2", category: "basic" },
];

export default function FramesPage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedLayout, setSelectedLayout] = useState("all");
  const [selectedTopic, setSelectedTopic] = useState("all");
  const [previewFrame, setPreviewFrame] = useState<OverlayFrame | null>(null);
  const [previewMode, setPreviewMode] = useState<"original" | "preview">("original");

  const { data: topics = [] } = useQuery<Topic[]>({
    queryKey: ["/api/topics"],
  });

  const { data: customFrames = [], isLoading } = useQuery<OverlayFrame[]>({
    queryKey: ["/api/custom-frames"],
  });

  const { data: settings } = useQuery<SiteSettings>({
    queryKey: ["/api/settings"],
  });

  const previewImageUrl = settings?.framePreview?.imageUrl || "";

  // Combine default frames with custom frames from API
  const allFrames = useMemo(() => {
    return [...defaultFrames, ...customFrames];
  }, [customFrames]);

  const filteredFrames = useMemo(() => {
    return allFrames.filter((frame) => {
      const matchesSearch = frame.name.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesLayout = selectedLayout === "all" || frame.layout === selectedLayout;
      const matchesTopic = selectedTopic === "all" || frame.category === selectedTopic;
      return matchesSearch && matchesLayout && matchesTopic;
    });
  }, [allFrames, searchQuery, selectedLayout, selectedTopic]);

  const handlePreview = (frame: OverlayFrame, mode: "original" | "preview") => {
    setPreviewFrame(frame);
    setPreviewMode(mode);
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-pink-100 via-pink-50 to-white">
      {/* Header */}
      <header className="py-8 text-center">
        <h1 className="text-2xl md:text-3xl font-bold text-pink-600 flex items-center justify-center gap-2">
          <Sparkles className="w-6 h-6" />
          Thư Viện Khung Ảnh
          <Sparkles className="w-6 h-6" />
        </h1>
        <p className="text-pink-500 mt-2 text-sm">Ấn vào các frame để xem rõ hơn</p>
      </header>

      {/* Filters */}
      <div className="max-w-6xl mx-auto px-4 space-y-3 mb-8">
        {/* Layout Filter */}
        <Select value={selectedLayout} onValueChange={setSelectedLayout}>
          <SelectTrigger 
            className="w-full bg-white border-pink-200" 
            data-testid="filter-library-layout"
          >
            <SelectValue placeholder="Chọn Layout" />
          </SelectTrigger>
          <SelectContent>
            {layoutOptions.map((opt) => (
              <SelectItem key={opt.value} value={opt.value}>
                {opt.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        {/* Topic Filter */}
        <Select value={selectedTopic} onValueChange={setSelectedTopic}>
          <SelectTrigger 
            className="w-full bg-white border-pink-200" 
            data-testid="filter-library-topic"
          >
            <SelectValue placeholder="Chọn Danh mục" />
          </SelectTrigger>
          <SelectContent>
            {topics.map((topic) => (
              <SelectItem key={topic.id} value={topic.id}>
                {topic.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        {/* Search */}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <Input
            placeholder="Tìm tên khung..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10 bg-white border-pink-200"
            data-testid="input-search-library"
          />
        </div>
      </div>

      {/* Frame Grid */}
      <div className="max-w-6xl mx-auto px-4 pb-12">
        {isLoading ? (
          <div className="text-center py-12 text-pink-400">
            <p>Đang tải khung ảnh...</p>
          </div>
        ) : filteredFrames.length === 0 ? (
          <div className="text-center py-12 text-gray-500">
            <p className="font-medium">Không tìm thấy khung ảnh nào</p>
            <p className="text-sm mt-1">Thử thay đổi bộ lọc hoặc từ khóa tìm kiếm</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {filteredFrames.map((frame) => (
              <div
                key={frame.id}
                className="bg-white rounded-xl border-2 border-pink-200 p-3 hover:border-pink-400 hover:shadow-lg transition-all"
                data-testid={`frame-card-${frame.id}`}
              >
                {/* Frame Preview Area */}
                <div className="flex gap-2 mb-3">
                  {/* Original Frame */}
                  <div 
                    className="flex-1 aspect-[3/4] bg-pink-50 rounded-lg overflow-hidden cursor-pointer hover:opacity-80 transition-opacity"
                    onClick={() => handlePreview(frame, "original")}
                  >
                    <img
                      src={frame.imageUrl}
                      alt={frame.name}
                      className="w-full h-full object-contain"
                    />
                  </div>
                  {/* Preview with Sample */}
                  <div 
                    className="flex-1 aspect-[3/4] bg-gray-100 rounded-lg overflow-hidden cursor-pointer hover:opacity-80 transition-opacity relative"
                    onClick={() => handlePreview(frame, "preview")}
                  >
                    {previewImageUrl ? (
                      <img
                        src={previewImageUrl}
                        alt="Preview background"
                        className="absolute inset-0 w-full h-full object-cover"
                      />
                    ) : (
                      <div className="absolute inset-0 bg-gradient-to-b from-gray-200 to-gray-300" />
                    )}
                    <img
                      src={frame.imageUrl}
                      alt={frame.name}
                      className="w-full h-full object-contain absolute inset-0"
                    />
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="flex gap-2 mb-2">
                  <Button
                    size="sm"
                    variant="outline"
                    className="flex-1 text-xs bg-pink-500 text-white border-pink-500 hover:bg-pink-600"
                    onClick={() => handlePreview(frame, "original")}
                    data-testid={`button-original-${frame.id}`}
                  >
                    <Image className="w-3 h-3 mr-1" />
                    Khung Gốc
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    className="flex-1 text-xs border-pink-300 text-pink-600 hover:bg-pink-50"
                    onClick={() => handlePreview(frame, "preview")}
                    data-testid={`button-preview-${frame.id}`}
                  >
                    <Eye className="w-3 h-3 mr-1" />
                    Xem trước
                  </Button>
                </div>

                {/* Frame Name */}
                <p className="text-center text-sm font-medium text-pink-600 truncate">
                  {frame.name}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Preview Dialog */}
      <Dialog open={!!previewFrame} onOpenChange={() => setPreviewFrame(null)}>
        <DialogContent className="max-w-2xl p-4">
          {previewFrame && (
            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-center text-pink-600">
                {previewFrame.name}
              </h3>
              <div className="relative aspect-[3/4] max-h-[70vh] mx-auto bg-gray-100 rounded-lg overflow-hidden">
                {previewMode === "preview" && (
                  previewImageUrl ? (
                    <img
                      src={previewImageUrl}
                      alt="Preview background"
                      className="absolute inset-0 w-full h-full object-cover"
                    />
                  ) : (
                    <div className="absolute inset-0 bg-gradient-to-b from-gray-200 to-gray-300" />
                  )
                )}
                <img
                  src={previewFrame.imageUrl}
                  alt={previewFrame.name}
                  className="w-full h-full object-contain relative"
                />
              </div>
              <div className="flex justify-center gap-2">
                <Button
                  variant={previewMode === "original" ? "default" : "outline"}
                  className={previewMode === "original" ? "bg-pink-500" : ""}
                  onClick={() => setPreviewMode("original")}
                  data-testid="button-dialog-original"
                >
                  <Image className="w-4 h-4 mr-1" />
                  Khung Gốc
                </Button>
                <Button
                  variant={previewMode === "preview" ? "default" : "outline"}
                  className={previewMode === "preview" ? "bg-pink-500" : ""}
                  onClick={() => setPreviewMode("preview")}
                  data-testid="button-dialog-preview"
                >
                  <Eye className="w-4 h-4 mr-1" />
                  Xem trước
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
