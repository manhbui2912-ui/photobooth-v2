import { useState, useMemo } from "react";
import { Upload, Search, Download, Eye, EyeOff, ArrowLeft, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";
import { type EffectId, type OverlayFrame, type Layout } from "@shared/schema";
import { useToast } from "@/hooks/use-toast";

interface FramePickerProps {
  photos: string[];
  filter: string;
  effects: EffectId[];
  selectedFrame: OverlayFrame | null;
  onSelectFrame: (frame: OverlayFrame | null) => void;
  onUploadFrame: (frame: OverlayFrame) => void;
  onDownload: () => void;
  onBack: () => void;
  isDownloading: boolean;
  customFrames: OverlayFrame[];
  layout?: Layout;
}

// Note: Default overlay frames would be provided by the backend
// For now, users can upload their own PNG overlay frames

const categories = [
  { value: "all", label: "Tất cả" },
  { value: "basic", label: "Cơ bản" },
  { value: "cute", label: "Dễ thương" },
  { value: "vintage", label: "Vintage" },
  { value: "kpop", label: "K-Pop" },
  { value: "custom", label: "Tự tạo" },
];

export default function FramePicker({
  photos,
  filter,
  effects,
  selectedFrame,
  onSelectFrame,
  onUploadFrame,
  onDownload,
  onBack,
  isDownloading,
  customFrames,
  layout,
}: FramePickerProps) {
  // Layout configuration
  const cols = layout?.cols || 1;
  const rows = layout?.rows || photos.length;
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [showLogo, setShowLogo] = useState(true);
  const { toast } = useToast();

  const allFrames = useMemo(() => {
    return [...customFrames];
  }, [customFrames]);

  // Determine layout string from current layout config
  const layoutString = `${cols}x${rows}` as "1x2" | "1x3" | "1x4" | "2x2";

  const filteredFrames = useMemo(() => {
    return allFrames.filter((frame) => {
      const matchesSearch = frame.name.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesCategory = selectedCategory === "all" || frame.category === selectedCategory;
      // Filter by layout - only show frames matching current layout
      const matchesLayout = frame.layout === layoutString;
      return matchesSearch && matchesCategory && matchesLayout;
    });
  }, [allFrames, searchQuery, selectedCategory, layoutString]);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.includes("png")) {
      toast({
        title: "Lỗi",
        description: "Vui lòng chọn file PNG trong suốt",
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
        layout: layoutString,
        category: "custom",
      };
      onUploadFrame(newFrame);
      onSelectFrame(newFrame);
      toast({
        title: "Thành công!",
        description: "Khung đã được tải lên và áp dụng",
      });
    };
    reader.readAsDataURL(file);
    e.target.value = "";
  };

  const getTimestamp = () => {
    const now = new Date();
    return now.toLocaleDateString("vi-VN", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
    });
  };

  const renderEffectOverlays = () => {
    const overlays: React.ReactNode[] = [];

    if (effects.includes("grain")) {
      overlays.push(
        <div
          key="grain"
          className="absolute inset-0 opacity-30 pointer-events-none"
          style={{
            backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noise)'/%3E%3C/svg%3E")`,
          }}
        />
      );
    }

    if (effects.includes("lightleak")) {
      overlays.push(
        <div
          key="lightleak"
          className="absolute inset-0 opacity-30 pointer-events-none"
          style={{
            background: "linear-gradient(135deg, rgba(255,100,100,0.3) 0%, transparent 40%, rgba(255,200,100,0.3) 100%)",
          }}
        />
      );
    }

    return overlays;
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-100 via-pink-50 to-white">
      {/* Header */}
      <header className="bg-gradient-to-r from-pink-400 to-pink-300 text-white py-3 px-4 shadow-md">
        <div className="container mx-auto flex items-center justify-between">
          <Button
            variant="ghost"
            size="sm"
            onClick={onBack}
            className="text-white hover:bg-white/20"
            data-testid="button-back-to-camera"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Quay lại
          </Button>
          <h1 className="text-2xl font-script font-bold italic">PhotoXinh</h1>
          <div className="w-24" />
        </div>
      </header>

      <div className="container mx-auto py-6 px-4">
        <div className="flex gap-6">
          {/* Left Panel - Photo Strip Preview */}
          <div className="w-64 flex-shrink-0">
            <div className="sticky top-6">
              {/* Upload custom frame button */}
              <label className="block mb-4">
                <input
                  type="file"
                  accept=".png"
                  onChange={handleFileUpload}
                  className="hidden"
                  data-testid="input-upload-custom-frame"
                />
                <Button
                  variant="default"
                  className="w-full bg-pink-500 hover:bg-pink-600"
                  onClick={(e) => {
                    const input = e.currentTarget.previousElementSibling as HTMLInputElement;
                    input?.click();
                  }}
                  data-testid="button-upload-custom-frame"
                >
                  <Upload className="w-4 h-4 mr-2" />
                  Dùng Khung Riêng
                </Button>
              </label>

              {/* Photo Strip Preview */}
              <div className="bg-white rounded-lg shadow-lg p-3">
                <div className="relative">
                  {/* Photos container */}
                  <div className={cn(
                    "gap-1 bg-white p-1",
                    cols === 2 ? "grid grid-cols-2" : "flex flex-col"
                  )}>
                    {photos.map((photo, index) => (
                      <div 
                        key={index} 
                        className={cn(
                          "relative rounded-sm overflow-hidden",
                          cols === 2 ? "aspect-square" : "aspect-[4/3]"
                        )}
                        style={effects.includes("vignette") ? { boxShadow: "inset 0 0 30px 5px rgba(0,0,0,0.4)" } : {}}
                      >
                        <img
                          src={photo}
                          alt={`Photo ${index + 1}`}
                          className="w-full h-full object-cover"
                          style={{ filter }}
                        />
                        {renderEffectOverlays()}
                        {effects.includes("timestamp") && (
                          <div className="absolute bottom-1 right-1 bg-black/50 px-1 py-0.5 rounded text-white text-[8px] font-mono">
                            {getTimestamp()}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>

                  {/* Overlay frame on top */}
                  {selectedFrame && selectedFrame.imageUrl && (
                    <div className="absolute inset-0 pointer-events-none">
                      <img 
                        src={selectedFrame.imageUrl} 
                        alt={selectedFrame.name}
                        className="w-full h-full object-contain"
                      />
                    </div>
                  )}
                </div>

                {/* Branding */}
                {showLogo && (
                  <div className="text-center mt-2 text-gray-500">
                    <p className="text-[10px] font-medium">PhotoBooth</p>
                    <p className="text-[8px]">{getTimestamp()}</p>
                  </div>
                )}
              </div>

              {/* Frame info badges */}
              <div className="flex gap-1 mt-3 justify-center">
                {photos.map((_, i) => (
                  <div
                    key={i}
                    className="w-2 h-2 rounded-full bg-pink-500"
                  />
                ))}
              </div>

              {/* Logo toggle */}
              <div className="flex items-center justify-center gap-2 mt-4 text-sm text-gray-600">
                <Label htmlFor="logo-toggle" className="text-xs">Ẩn Logo</Label>
                <Switch
                  id="logo-toggle"
                  checked={showLogo}
                  onCheckedChange={setShowLogo}
                  data-testid="switch-logo-toggle"
                />
                <Label htmlFor="logo-toggle" className="text-xs">Hiện Logo</Label>
              </div>

              {/* Download button */}
              <Button
                onClick={onDownload}
                disabled={isDownloading}
                className="w-full mt-4 bg-blue-500 hover:bg-blue-600"
                data-testid="button-download-strip"
              >
                {isDownloading ? (
                  <>
                    <div className="w-4 h-4 mr-2 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    Đang tạo...
                  </>
                ) : (
                  <>
                    <Download className="w-4 h-4 mr-2" />
                    Tải ảnh
                  </>
                )}
              </Button>
            </div>
          </div>

          {/* Right Panel - Frame Library */}
          <div className="flex-1">
            {/* Search and Filter */}
            <div className="flex gap-4 mb-6">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <Input
                  placeholder="Tìm kiếm tên khung..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10 bg-white border-pink-200 focus:border-pink-400"
                  data-testid="input-search-frames"
                />
              </div>
              <Select value={selectedCategory} onValueChange={setSelectedCategory}>
                <SelectTrigger className="w-48 bg-white border-pink-200" data-testid="select-category">
                  <SelectValue placeholder="Chọn Danh Mục" />
                </SelectTrigger>
                <SelectContent>
                  {categories.map((cat) => (
                    <SelectItem key={cat.value} value={cat.value}>
                      {cat.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Frames Grid */}
            <ScrollArea className="h-[calc(100vh-220px)]">
              {filteredFrames.length === 0 ? (
                <div className="text-center py-16 text-gray-500">
                  <Upload className="w-16 h-16 mx-auto mb-4 opacity-40" />
                  <p className="text-lg font-medium">
                    {customFrames.length === 0 
                      ? "Chưa có khung nào" 
                      : `Không có khung cho layout ${layoutString}`}
                  </p>
                  <p className="text-sm mt-2">Nhấn "Dùng Khung Riêng" để tải lên frame PNG phù hợp</p>
                </div>
              ) : (
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
                  {/* No frame option */}
                  <button
                    onClick={() => onSelectFrame(null)}
                    className={cn(
                      "relative p-2 rounded-lg border-2 transition-all bg-white",
                      !selectedFrame
                        ? "border-pink-500 ring-2 ring-pink-200"
                        : "border-gray-200 hover:border-pink-300"
                    )}
                    data-testid="button-no-frame"
                  >
                    <div className="aspect-[3/4] rounded bg-gray-100 flex items-center justify-center">
                      <X className="w-8 h-8 text-gray-400" />
                    </div>
                    <p className="text-xs text-center mt-2 text-gray-600 truncate">Không khung</p>
                  </button>

                  {/* Frame options */}
                  {filteredFrames.map((frame) => (
                    <button
                      key={frame.id}
                      onClick={() => onSelectFrame(frame)}
                      className={cn(
                        "relative p-2 rounded-lg border-2 transition-all bg-white",
                        selectedFrame?.id === frame.id
                          ? "border-pink-500 ring-2 ring-pink-200"
                          : "border-gray-200 hover:border-pink-300"
                      )}
                      data-testid={`button-frame-${frame.id}`}
                    >
                      <div className="aspect-[3/4] rounded overflow-hidden bg-gradient-to-br from-pink-100 to-purple-100">
                        {frame.imageUrl ? (
                          <img 
                            src={frame.imageUrl} 
                            alt={frame.name}
                            className="w-full h-full object-contain"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-gray-400">
                            <span className="text-xs">Preview</span>
                          </div>
                        )}
                      </div>
                      <p className="text-xs text-center mt-2 text-gray-600 truncate">{frame.name}</p>
                    </button>
                  ))}
                </div>
              )}
            </ScrollArea>
          </div>
        </div>
      </div>
    </div>
  );
}
