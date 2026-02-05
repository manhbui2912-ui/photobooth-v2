import { useState, useMemo } from "react";
import { Upload, Search, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { cn } from "@/lib/utils";
import { type OverlayFrame, type LayoutId } from "@shared/schema";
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

const categories = [
  { value: "all", label: "Tất Cả Frame" },
  { value: "basic", label: "Cơ bản" },
  { value: "cute", label: "Dễ thương" },
  { value: "vintage", label: "Vintage" },
  { value: "kpop", label: "K-Pop" },
  { value: "custom", label: "Tự tạo" },
];

const defaultFrames: OverlayFrame[] = [
  { id: "basic-1-1x4", name: "Basic-1", imageUrl: "", type: "overlay", layout: "1x4", category: "basic" },
  { id: "basic-2-1x4", name: "Tết", imageUrl: "", type: "overlay", layout: "1x4", category: "basic" },
  { id: "basic-3-1x4", name: "BearPink", imageUrl: "", type: "overlay", layout: "1x4", category: "cute" },
  { id: "basic-4-1x4", name: "Instagram", imageUrl: "", type: "overlay", layout: "1x4", category: "basic" },
  { id: "basic-5-1x4", name: "Vintage1", imageUrl: "", type: "overlay", layout: "1x4", category: "vintage" },
  { id: "basic-1-2x2", name: "Grid Basic", imageUrl: "", type: "overlay", layout: "2x2", category: "basic" },
  { id: "basic-2-2x2", name: "Grid Cute", imageUrl: "", type: "overlay", layout: "2x2", category: "cute" },
  { id: "basic-1-1x3", name: "Strip 3", imageUrl: "", type: "overlay", layout: "1x3", category: "basic" },
  { id: "basic-1-1x2", name: "Strip 2", imageUrl: "", type: "overlay", layout: "1x2", category: "basic" },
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
  const [selectedCategory, setSelectedCategory] = useState("all");
  const { toast } = useToast();

  const allFrames = useMemo(() => {
    return [...defaultFrames, ...customFrames];
  }, [customFrames]);

  const filteredFrames = useMemo(() => {
    return allFrames.filter((frame) => {
      const matchesSearch = frame.name.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesCategory = selectedCategory === "all" || frame.category === selectedCategory;
      const matchesLayout = frame.layout === currentLayout;
      return matchesSearch && matchesCategory && matchesLayout;
    });
  }, [allFrames, searchQuery, selectedCategory, currentLayout]);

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

  const layoutName = currentLayout === "2x2" ? "2x2 Grid" : `1x${currentLayout.split("x")[1]} Strips`;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl max-h-[85vh] p-0">
        <DialogHeader className="p-4 pb-0">
          <DialogTitle className="text-lg font-semibold">Chọn Khung Hỗ Trợ Chụp</DialogTitle>
        </DialogHeader>

        <div className="px-4 py-2">
          <div className="bg-green-100 border border-green-300 rounded-lg p-3 text-sm text-green-800">
            Tính năng này giúp bạn xem trước khung và căn chỉnh góc chụp dễ dàng hơn (Chỉ Hoạt Động Với Layout {layoutName}).
          </div>
        </div>

        <div className="flex items-center gap-3 px-4">
          <Select value={selectedCategory} onValueChange={setSelectedCategory}>
            <SelectTrigger className="w-[180px]" data-testid="select-frame-category">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {categories.map((cat) => (
                <SelectItem key={cat.value} value={cat.value}>
                  {cat.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <Input
              placeholder="Tìm kiếm tên khung..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
              data-testid="input-search-frame"
            />
          </div>
        </div>

        <ScrollArea className="h-[400px] px-4">
          <div className="grid grid-cols-6 gap-3 pb-4">
            <label className="flex flex-col items-center justify-center gap-2 p-4 border-2 border-dashed border-gray-300 rounded-lg cursor-pointer hover:border-pink-400 hover:bg-pink-50 transition-colors">
              <Upload className="w-8 h-8 text-gray-400" />
              <span className="text-xs text-gray-500 text-center">Tải lên khung của bạn</span>
              <input
                type="file"
                accept="image/png"
                className="hidden"
                onChange={handleFileUpload}
                data-testid="input-upload-capture-frame"
              />
            </label>

            {filteredFrames.map((frame) => (
              <Button
                key={frame.id}
                variant="outline"
                onClick={() => {
                  onSelectFrame(selectedFrame?.id === frame.id ? null : frame);
                }}
                className={cn(
                  "relative flex flex-col items-center p-2 h-auto rounded-lg border-2 transition-all",
                  selectedFrame?.id === frame.id
                    ? "border-pink-500 bg-pink-50"
                    : "border-gray-200"
                )}
                data-testid={`button-capture-frame-${frame.id}`}
              >
                <div className="w-full aspect-[3/4] bg-gray-100 rounded flex items-center justify-center overflow-hidden">
                  {frame.imageUrl ? (
                    <img
                      src={frame.imageUrl}
                      alt={frame.name}
                      className="w-full h-full object-contain"
                    />
                  ) : (
                    <div className="w-full h-full border-2 border-pink-200 rounded flex items-center justify-center">
                      <div className="text-xs text-gray-400">Preview</div>
                    </div>
                  )}
                </div>
                <span className="mt-1 text-xs text-gray-700 truncate w-full text-center">
                  {frame.name}
                </span>
              </Button>
            ))}

            {filteredFrames.length === 0 && (
              <div className="col-span-6 py-12 text-center text-gray-500">
                <p>Không có khung nào cho layout {layoutName}</p>
                <p className="text-sm mt-1">Hãy tải lên khung PNG của bạn!</p>
              </div>
            )}
          </div>
        </ScrollArea>

        <div className="flex items-center justify-between p-4 border-t">
          <div className="text-sm text-gray-500">
            {selectedFrame ? (
              <span>Đang chọn: <strong className="text-pink-600">{selectedFrame.name}</strong></span>
            ) : (
              <span>Chưa chọn khung hỗ trợ</span>
            )}
          </div>
          <div className="flex gap-2">
            {selectedFrame && (
              <Button
                variant="outline"
                onClick={() => onSelectFrame(null)}
                data-testid="button-clear-capture-frame"
              >
                <X className="w-4 h-4 mr-1" />
                Bỏ chọn
              </Button>
            )}
            <Button
              onClick={() => onOpenChange(false)}
              className="bg-pink-500 text-white"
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
