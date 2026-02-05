import { useState, useRef } from "react";
import { Upload, X, Grid, LayoutGrid, Image, FolderOpen } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ScrollArea } from "@/components/ui/scroll-area";
import { basicFrames, type OverlayFrame } from "@shared/schema";
import { cn } from "@/lib/utils";
import { useToast } from "@/hooks/use-toast";

// Sample overlay frames (in real app, these would come from backend/storage)
const sampleOverlayFrames: OverlayFrame[] = [
  // These are placeholder - users can upload their own
];

interface FrameLibraryProps {
  selectedFrame: string;
  selectedOverlayFrame: OverlayFrame | null;
  customFrames: OverlayFrame[];
  onSelectBasicFrame: (id: string) => void;
  onSelectOverlayFrame: (frame: OverlayFrame | null) => void;
  onUploadFrame: (frame: OverlayFrame) => void;
}

export default function FrameLibrary({
  selectedFrame,
  selectedOverlayFrame,
  customFrames,
  onSelectBasicFrame,
  onSelectOverlayFrame,
  onUploadFrame,
}: FrameLibraryProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [uploadName, setUploadName] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();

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
        name: uploadName || `Frame ${customFrames.length + 1}`,
        imageUrl,
        type: "overlay",
        layout: "1x4",
        category: "custom",
      };
      onUploadFrame(newFrame);
      setUploadName("");
      toast({
        title: "Thành công!",
        description: "Frame đã được tải lên",
      });
    };
    reader.readAsDataURL(file);
    e.target.value = "";
  };

  const allOverlayFrames = [...sampleOverlayFrames, ...customFrames];

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button 
          variant="outline" 
          className="w-full border-white/20"
          data-testid="button-open-frame-library"
        >
          <FolderOpen className="w-4 h-4 mr-2" />
          Thư viện khung ảnh
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-3xl max-h-[80vh] bg-gradient-to-br from-purple-950 to-violet-900 border-white/10 text-white">
        <DialogHeader>
          <DialogTitle className="text-xl font-bold">Thư Viện Khung Ảnh</DialogTitle>
        </DialogHeader>

        <Tabs defaultValue="basic" className="w-full">
          <TabsList className="w-full bg-black/40 border border-white/10">
            <TabsTrigger value="basic" className="flex-1 text-white data-[state=active]:bg-white/20">
              <Grid className="w-4 h-4 mr-2" />
              Khung cơ bản
            </TabsTrigger>
            <TabsTrigger value="overlay" className="flex-1 text-white data-[state=active]:bg-white/20">
              <LayoutGrid className="w-4 h-4 mr-2" />
              Khung overlay
            </TabsTrigger>
            <TabsTrigger value="upload" className="flex-1 text-white data-[state=active]:bg-white/20">
              <Upload className="w-4 h-4 mr-2" />
              Tải lên
            </TabsTrigger>
          </TabsList>

          {/* Basic Frames */}
          <TabsContent value="basic" className="mt-4">
            <ScrollArea className="h-[400px] pr-4">
              <div className="grid grid-cols-3 gap-4">
                {basicFrames.map((frame) => (
                  <button
                    key={frame.id}
                    onClick={() => {
                      onSelectBasicFrame(frame.id);
                      onSelectOverlayFrame(null);
                      setIsOpen(false);
                    }}
                    className={cn(
                      "relative p-3 rounded-lg border-2 transition-all",
                      selectedFrame === frame.id && !selectedOverlayFrame
                        ? "border-pink-500 bg-pink-500/20"
                        : "border-white/10 bg-white/5 hover-elevate"
                    )}
                    data-testid={`button-basic-frame-${frame.id}`}
                  >
                    <div 
                      className="w-full aspect-[3/4] rounded-sm flex flex-col gap-1 p-1"
                      style={{ 
                        backgroundColor: frame.borderColor,
                        boxShadow: "0 2px 8px rgba(0,0,0,0.3)"
                      }}
                    >
                      {[1, 2, 3, 4].map((i) => (
                        <div 
                          key={i} 
                          className="flex-1 rounded-sm bg-gradient-to-br from-pink-300 via-purple-300 to-blue-300"
                        />
                      ))}
                    </div>
                    <span className="text-xs font-medium mt-2 block text-white/80">
                      {frame.name}
                    </span>
                  </button>
                ))}
              </div>
            </ScrollArea>
          </TabsContent>

          {/* Overlay Frames */}
          <TabsContent value="overlay" className="mt-4">
            <ScrollArea className="h-[400px] pr-4">
              {allOverlayFrames.length === 0 ? (
                <div className="text-center py-12 text-white/60">
                  <Image className="w-16 h-16 mx-auto mb-4 opacity-40" />
                  <p>Chưa có khung overlay nào</p>
                  <p className="text-sm mt-2">Tải lên frame PNG trong suốt để sử dụng</p>
                </div>
              ) : (
                <div className="grid grid-cols-3 gap-4">
                  {/* No overlay option */}
                  <button
                    onClick={() => {
                      onSelectOverlayFrame(null);
                      setIsOpen(false);
                    }}
                    className={cn(
                      "relative p-3 rounded-lg border-2 transition-all",
                      !selectedOverlayFrame
                        ? "border-pink-500 bg-pink-500/20"
                        : "border-white/10 bg-white/5 hover-elevate"
                    )}
                    data-testid="button-no-overlay"
                  >
                    <div className="w-full aspect-[3/4] rounded-sm bg-white/10 flex items-center justify-center">
                      <X className="w-8 h-8 text-white/40" />
                    </div>
                    <span className="text-xs font-medium mt-2 block text-white/80">
                      Không dùng
                    </span>
                  </button>

                  {allOverlayFrames.map((frame) => (
                    <button
                      key={frame.id}
                      onClick={() => {
                        onSelectOverlayFrame(frame);
                        setIsOpen(false);
                      }}
                      className={cn(
                        "relative p-3 rounded-lg border-2 transition-all",
                        selectedOverlayFrame?.id === frame.id
                          ? "border-pink-500 bg-pink-500/20"
                          : "border-white/10 bg-white/5 hover-elevate"
                      )}
                      data-testid={`button-overlay-frame-${frame.id}`}
                    >
                      <div className="w-full aspect-[3/4] rounded-sm overflow-hidden bg-gradient-to-br from-pink-200 to-purple-200">
                        <img 
                          src={frame.imageUrl} 
                          alt={frame.name}
                          className="w-full h-full object-contain"
                        />
                      </div>
                      <span className="text-xs font-medium mt-2 block text-white/80">
                        {frame.name}
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </ScrollArea>
          </TabsContent>

          {/* Upload */}
          <TabsContent value="upload" className="mt-4">
            <Card className="p-6 bg-black/40 border-white/10">
              <div className="space-y-4">
                <div>
                  <Label className="text-white/80">Tên khung</Label>
                  <Input
                    value={uploadName}
                    onChange={(e) => setUploadName(e.target.value)}
                    placeholder="VD: Khung hoa hồng"
                    className="bg-white/10 border-white/20 text-white placeholder:text-white/40"
                    data-testid="input-frame-name"
                  />
                </div>

                <div>
                  <Label className="text-white/80">File PNG (trong suốt)</Label>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept=".png"
                    onChange={handleFileUpload}
                    className="hidden"
                    data-testid="input-upload-frame"
                  />
                  <Button
                    variant="outline"
                    className="w-full mt-2 border-dashed border-2 border-white/30 h-32"
                    onClick={() => fileInputRef.current?.click()}
                    data-testid="button-select-frame-file"
                  >
                    <div className="text-center">
                      <Upload className="w-8 h-8 mx-auto mb-2 text-white/60" />
                      <p className="text-white/60">Nhấp để chọn file PNG</p>
                      <p className="text-xs text-white/40 mt-1">Frame phải có nền trong suốt</p>
                    </div>
                  </Button>
                </div>

                <div className="bg-pink-500/10 border border-pink-500/20 rounded-lg p-4">
                  <h4 className="font-medium text-pink-300 mb-2">Hướng dẫn tạo frame:</h4>
                  <ol className="text-sm text-white/60 space-y-1 list-decimal list-inside">
                    <li>Tạo frame trên Canva với tỉ lệ dọc (3:4 hoặc tương tự)</li>
                    <li>Frame sẽ đè lên 4 ảnh xếp dọc</li>
                    <li>Thêm sticker, chữ viết theo ý thích</li>
                    <li>Xóa nền bằng Photopea hoặc công cụ khác</li>
                    <li>Xuất file PNG trong suốt và tải lên đây</li>
                  </ol>
                </div>
              </div>
            </Card>
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
}
