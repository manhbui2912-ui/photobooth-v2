import { useState, useMemo, useEffect } from "react";
import { Upload, Search, X, ImageIcon, Filter } from "lucide-react";
import kpopPurpleFrame from "@/assets/frames/kpop-purple-1x4.png";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { cn } from "@/lib/utils";
import { type OverlayFrame, type LayoutId, type Topic } from "@shared/schema";
import { useToast } from "@/hooks/use-toast";

interface CaptureFrameSelectorProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  selectedFrame: OverlayFrame | null;
  onSelectFrame: (frame: OverlayFrame | null) => void;
  onUploadFrame: (frame: OverlayFrame) => void;
  customFrames: OverlayFrame[];
  currentLayout: LayoutId;
}

// Layout options for filtering
const layoutOptions = [
  { value: "all", label: "Tất cả Layout" },
  { value: "1x2", label: "Khung Của Layout 1×2" },
  { value: "1x3", label: "Khung Của Layout 1×3" },
  { value: "1x4", label: "Khung Của Layout 1×4" },
  { value: "2x2", label: "Khung Của Layout 2×2" },
];

// SVG overlay frames for alignment assistance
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

export default function CaptureFrameSelector({
  open,
  onOpenChange,
  selectedFrame,
  onSelectFrame,
  onUploadFrame,
  customFrames,
  currentLayout,
}: CaptureFrameSelectorProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedLayoutFilter, setSelectedLayoutFilter] = useState(currentLayout as string);
  const [selectedTopicFilter, setSelectedTopicFilter] = useState("all");
  const { toast } = useToast();

  // Update layout filter when currentLayout changes
  useEffect(() => {
    setSelectedLayoutFilter(currentLayout);
  }, [currentLayout]);

  // Fetch topics from API
  const { data: topics = [] } = useQuery<Topic[]>({
    queryKey: ["/api/topics"],
  });

  // Fetch custom frames from API with filtering
  const { data: apiFrames = [], isLoading: isLoadingFrames } = useQuery<OverlayFrame[]>({
    queryKey: ["/api/custom-frames", selectedLayoutFilter, selectedTopicFilter],
    queryFn: async () => {
      let url = "/api/custom-frames";
      const params = new URLSearchParams();
      if (selectedLayoutFilter !== "all") params.append("layout", selectedLayoutFilter);
      if (selectedTopicFilter !== "all") params.append("topic", selectedTopicFilter);
      if (params.toString()) url += `?${params.toString()}`;
      const res = await fetch(url);
      if (!res.ok) return [];
      return res.json();
    },
  });

  const allFrames = useMemo(() => {
    // Combine: API frames (from admin), default SVG frames, and local custom frames
    return [...apiFrames, ...defaultFrames, ...customFrames];
  }, [apiFrames, customFrames]);

  const filteredFrames = useMemo(() => {
    return allFrames.filter((frame) => {
      const matchesSearch = frame.name.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesLayout = selectedLayoutFilter === "all" || frame.layout === selectedLayoutFilter;
      const matchesTopic = selectedTopicFilter === "all" || frame.category === selectedTopicFilter;
      return matchesSearch && matchesLayout && matchesTopic;
    });
  }, [allFrames, searchQuery, selectedLayoutFilter, selectedTopicFilter]);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.includes("png")) {
      toast({
        title: "Lỗi",
        description: "Vui lòng chọn file PNG có nền trong suốt",
        variant: "destructive",
      });
      return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      const imageUrl = event.target?.result as string;
      const newFrame: OverlayFrame = {
        id: `custom-${Date.now()}`,
        name: file.name.replace(".png", ""),
        imageUrl,
        type: "overlay",
        layout: currentLayout,
        category: "custom",
      };
      onUploadFrame(newFrame);
      toast({
        title: "Thành công",
        description: "Đã tải lên khung mới",
      });
    };
    reader.readAsDataURL(file);
    e.target.value = "";
  };

  const getLayoutDisplayName = (layout: string) => {
    if (layout === "all") return "Tất cả";
    if (layout === "2x2") return "2x2 Grid";
    return `1x${layout.split("x")[1]} Strips`;
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl max-h-[85vh] p-0 flex flex-col">
        <DialogHeader className="p-4 pb-0 flex-shrink-0">
          <DialogTitle className="text-lg font-semibold flex items-center gap-2">
            <Filter className="w-5 h-5 text-pink-500" />
            Chọn Khung Hỗ Trợ Chụp
          </DialogTitle>
        </DialogHeader>

        <div className="px-4 py-2 flex-shrink-0">
          <div className="text-center text-sm text-pink-600 mb-3">
            Ấn vào các frame để xem rõ hơn
          </div>
        </div>

        {/* Filter Section - Layout and Topic Dropdowns */}
        <div className="px-4 pb-3 space-y-2 flex-shrink-0">
          {/* Layout Filter */}
          <Select value={selectedLayoutFilter} onValueChange={setSelectedLayoutFilter}>
            <SelectTrigger 
              className="w-full border-pink-200 bg-pink-50/50" 
              data-testid="filter-frame-layout"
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

          {/* Topic/Category Filter */}
          <Select value={selectedTopicFilter} onValueChange={setSelectedTopicFilter}>
            <SelectTrigger 
              className="w-full border-pink-200 bg-pink-50/50" 
              data-testid="filter-frame-topic"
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
        </div>

        {/* Search */}
        <div className="px-4 pb-3 flex-shrink-0">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <Input
              placeholder="Tìm kiếm tên khung..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 border-pink-200"
              data-testid="input-search-frame"
            />
          </div>
        </div>

        {/* Frame Grid */}
        <ScrollArea className="flex-1 min-h-0 px-4">
          <div className="grid grid-cols-4 md:grid-cols-5 lg:grid-cols-6 gap-3 pb-4">
            {/* Upload Button */}
            <label className="flex flex-col items-center justify-center gap-2 p-4 border-2 border-dashed border-pink-300 rounded-lg cursor-pointer hover:border-pink-500 hover:bg-pink-50 transition-colors aspect-[3/4]">
              <Upload className="w-8 h-8 text-pink-400" />
              <span className="text-xs text-pink-500 text-center">Tải lên khung</span>
              <input
                type="file"
                accept="image/png"
                className="hidden"
                onChange={handleFileUpload}
                data-testid="input-upload-capture-frame"
              />
            </label>

            {/* Frame Items */}
            {filteredFrames.map((frame) => (
              <Button
                key={frame.id}
                variant="outline"
                onClick={() => {
                  if (frame.imageUrl) {
                    onSelectFrame(selectedFrame?.id === frame.id ? null : frame);
                  }
                }}
                disabled={!frame.imageUrl}
                className={cn(
                  "relative flex flex-col items-center p-2 h-auto rounded-lg border-2 transition-all aspect-[3/4]",
                  selectedFrame?.id === frame.id
                    ? "border-pink-500 bg-pink-50 ring-2 ring-pink-300"
                    : "border-gray-200 hover:border-pink-300",
                  !frame.imageUrl && "opacity-50 cursor-not-allowed"
                )}
                data-testid={`button-capture-frame-${frame.id}`}
              >
                <div className="w-full flex-1 bg-gray-100 rounded flex items-center justify-center overflow-hidden">
                  {frame.imageUrl ? (
                    <img
                      src={frame.imageUrl}
                      alt={frame.name}
                      className="w-full h-full object-contain"
                    />
                  ) : (
                    <div className="w-full h-full border-2 border-dashed border-gray-300 rounded flex flex-col items-center justify-center gap-1">
                      <ImageIcon className="w-4 h-4 text-gray-300" />
                    </div>
                  )}
                </div>
                <span className="mt-1 text-xs text-gray-700 truncate w-full text-center font-medium">
                  {frame.name}
                </span>
              </Button>
            ))}

            {/* Empty State */}
            {filteredFrames.length === 0 && !isLoadingFrames && (
              <div className="col-span-full py-12 text-center text-gray-500">
                <p className="font-medium">Không có khung nào phù hợp</p>
                <p className="text-sm mt-1">Thử thay đổi bộ lọc hoặc tải lên khung PNG của bạn!</p>
              </div>
            )}

            {/* Loading State */}
            {isLoadingFrames && (
              <div className="col-span-full py-8 text-center text-gray-400">
                <p>Đang tải khung...</p>
              </div>
            )}
          </div>
        </ScrollArea>

        {/* Footer */}
        <div className="flex items-center justify-between p-4 border-t bg-gray-50/50 flex-shrink-0">
          <div className="text-sm text-gray-500">
            {selectedFrame ? (
              <span>Đang chọn: <strong className="text-pink-600">{selectedFrame.name}</strong></span>
            ) : (
              <span className="text-gray-400">Chưa chọn khung hỗ trợ</span>
            )}
          </div>
          <div className="flex gap-2">
            {selectedFrame && (
              <Button
                variant="outline"
                onClick={() => onSelectFrame(null)}
                className="border-pink-200"
                data-testid="button-clear-capture-frame"
              >
                <X className="w-4 h-4 mr-1" />
                Bỏ chọn
              </Button>
            )}
            <Button
              onClick={() => onOpenChange(false)}
              className="bg-pink-500 hover:bg-pink-600 text-white"
              data-testid="button-apply-capture-frame"
            >
              Áp dụng
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
