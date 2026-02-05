import { useState, useRef, useCallback, useEffect, useMemo } from "react";
import { Camera, RotateCcw, Download, Upload, Timer, Image, Sparkles, Grid } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { filters, effects, frames, basicFrames, layouts, type FilterId, type EffectId, type FrameId, type OverlayFrame, type LayoutId } from "@shared/schema";
import CameraView from "@/components/photobooth/camera-view";
import PhotoStrip from "@/components/photobooth/photo-strip";
import FilterSelector from "@/components/photobooth/filter-selector";
import EffectsSelector from "@/components/photobooth/effects-selector";
import FrameSelector from "@/components/photobooth/frame-selector";
import FrameLibrary from "@/components/photobooth/frame-library";
import FramePicker from "@/components/photobooth/frame-picker";
import LayoutSelector from "@/components/photobooth/layout-selector";
import ImageCropper from "@/components/photobooth/image-cropper";
import CountdownOverlay from "@/components/photobooth/countdown-overlay";
import { useToast } from "@/hooks/use-toast";
import { renderPhotoStrip, downloadImage } from "@/lib/canvas-utils";

export default function PhotoboothPage() {
  const [photos, setPhotos] = useState<string[]>([]);
  const [selectedFilter, setSelectedFilter] = useState<FilterId>("normal");
  const [selectedEffects, setSelectedEffects] = useState<EffectId[]>([]);
  const [selectedFrame, setSelectedFrame] = useState<FrameId>("classic");
  const [selectedOverlayFrame, setSelectedOverlayFrame] = useState<OverlayFrame | null>(null);
  const [customFrames, setCustomFrames] = useState<OverlayFrame[]>([]);
  const [showFramePicker, setShowFramePicker] = useState(false);
  const [selectedLayout, setSelectedLayout] = useState<LayoutId>("1x4");
  const [isCapturing, setIsCapturing] = useState(false);
  const [countdown, setCountdown] = useState<number | null>(null);
  const [countdownDuration, setCountdownDuration] = useState(3);
  const [cameraReady, setCameraReady] = useState(false);
  const [autoMode, setAutoMode] = useState(false);
  
  // Image cropper state
  const [cropperImage, setCropperImage] = useState<string | null>(null);
  const [cropperIndex, setCropperIndex] = useState<number>(0);
  const [showCropper, setShowCropper] = useState(false);
  
  const cameraRef = useRef<{ capturePhoto: () => string | null }>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();

  // Calculate max photos from layout
  const currentLayoutConfig = useMemo(() => 
    layouts.find(l => l.id === selectedLayout) || layouts[2], // default to 1x4
    [selectedLayout]
  );
  const maxPhotos = currentLayoutConfig.photoCount;

  const currentFilter = filters.find(f => f.id === selectedFilter) || filters[0];
  const currentFrame = frames.find(f => f.id === selectedFrame) || frames[0];

  const capturePhoto = useCallback(() => {
    if (!cameraRef.current || photos.length >= maxPhotos) return;
    
    const photoData = cameraRef.current.capturePhoto();
    if (photoData) {
      const newLength = photos.length + 1;
      setPhotos(prev => [...prev, photoData]);
      toast({
        title: "Đã chụp!",
        description: `Ảnh ${newLength}/${maxPhotos}`,
      });
      
      // Auto show frame picker when all photos captured
      if (newLength >= maxPhotos) {
        setTimeout(() => {
          setShowFramePicker(true);
        }, 500);
      }
    }
  }, [photos.length, maxPhotos, toast]);

  const startCountdown = useCallback(() => {
    if (photos.length >= maxPhotos || !cameraReady) return;
    
    setIsCapturing(true);
    setCountdown(countdownDuration);
  }, [countdownDuration, photos.length, maxPhotos, cameraReady]);

  useEffect(() => {
    if (countdown === null) return;
    
    if (countdown === 0) {
      capturePhoto();
      setCountdown(null);
      setIsCapturing(false);
      
      // Auto mode: continue capturing if not full
      if (autoMode && photos.length < maxPhotos - 1) {
        setTimeout(() => {
          startCountdown();
        }, 500);
      }
    } else {
      const timer = setTimeout(() => {
        setCountdown(countdown - 1);
      }, 1000);
      return () => clearTimeout(timer);
    }
  }, [countdown, capturePhoto, autoMode, photos.length, maxPhotos, startCountdown]);

  const handleUpload = useCallback((index: number) => {
    if (fileInputRef.current) {
      fileInputRef.current.dataset.index = index.toString();
      fileInputRef.current.click();
    }
  }, []);

  const handleFileChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const index = parseInt(e.target.dataset.index || "0", 10);
    const reader = new FileReader();
    reader.onload = (event) => {
      const result = event.target?.result as string;
      // Open cropper instead of directly adding
      setCropperImage(result);
      setCropperIndex(index);
      setShowCropper(true);
    };
    reader.readAsDataURL(file);
    e.target.value = "";
  }, []);

  const handleCropConfirm = useCallback((croppedImageUrl: string) => {
    setPhotos(prev => {
      const newPhotos = [...prev];
      if (cropperIndex < prev.length) {
        newPhotos[cropperIndex] = croppedImageUrl;
      } else {
        newPhotos.push(croppedImageUrl);
      }
      // Auto show frame picker when all photos uploaded
      if (newPhotos.length >= maxPhotos) {
        setTimeout(() => {
          setShowFramePicker(true);
        }, 500);
      }
      return newPhotos;
    });
    setShowCropper(false);
    setCropperImage(null);
  }, [cropperIndex, maxPhotos]);

  const handleCropCancel = useCallback(() => {
    setShowCropper(false);
    setCropperImage(null);
  }, []);

  const handleRetake = useCallback(() => {
    setPhotos([]);
    setShowFramePicker(false);
    setSelectedOverlayFrame(null);
    toast({
      title: "Đã xóa tất cả",
      description: "Sẵn sàng chụp lại!",
    });
  }, [toast]);

  const [isDownloading, setIsDownloading] = useState(false);

  const handleDownload = useCallback(async () => {
    if (photos.length === 0 || isDownloading) return;
    
    setIsDownloading(true);
    toast({
      title: "Đang tạo ảnh...",
      description: "Vui lòng đợi trong giây lát",
    });

    try {
      const stripDataUrl = await renderPhotoStrip({
        photos,
        filter: currentFilter.cssFilter,
        effects: selectedEffects,
        frame: currentFrame,
        overlayFrame: selectedOverlayFrame,
        layout: currentLayoutConfig,
      });
      
      const filename = `photobooth-${Date.now()}.jpg`;
      downloadImage(stripDataUrl, filename);
      
      toast({
        title: "Tải xuống thành công!",
        description: "Ảnh strip đã được lưu vào máy của bạn",
      });
    } catch (error) {
      toast({
        title: "Lỗi",
        description: "Không thể tạo ảnh strip. Vui lòng thử lại.",
        variant: "destructive",
      });
    } finally {
      setIsDownloading(false);
    }
  }, [photos, currentFilter.cssFilter, selectedEffects, currentFrame, selectedOverlayFrame, isDownloading, toast]);

  const toggleEffect = useCallback((effectId: EffectId) => {
    setSelectedEffects(prev => 
      prev.includes(effectId) 
        ? prev.filter(e => e !== effectId)
        : [...prev, effectId]
    );
  }, []);

  const removePhoto = useCallback((index: number) => {
    setPhotos(prev => prev.filter((_, i) => i !== index));
  }, []);

  const handleUploadFrame = useCallback((frame: OverlayFrame) => {
    setCustomFrames(prev => [...prev, frame]);
    setSelectedOverlayFrame(frame);
  }, []);

  // Show Frame Picker view when all photos are captured
  if (showFramePicker && photos.length >= maxPhotos) {
    return (
      <FramePicker
        photos={photos}
        filter={currentFilter.cssFilter}
        effects={selectedEffects}
        selectedFrame={selectedOverlayFrame}
        onSelectFrame={setSelectedOverlayFrame}
        onUploadFrame={handleUploadFrame}
        onDownload={handleDownload}
        onBack={() => setShowFramePicker(false)}
        isDownloading={isDownloading}
        customFrames={customFrames}
        layout={currentLayoutConfig}
      />
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-950 via-violet-900 to-fuchsia-900">
      {/* Hidden file input */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={handleFileChange}
        data-testid="input-file-upload"
      />

      {/* Header */}
      <header className="border-b border-white/10 bg-black/20 backdrop-blur-sm">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-pink-500 to-violet-600 flex items-center justify-center">
              <Camera className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-white tracking-tight">PhotoBooth</h1>
              <p className="text-xs text-white/60">Capture Memories</p>
            </div>
          </div>
          <Badge variant="secondary" className="bg-white/10 text-white border-white/20">
            {photos.length}/{maxPhotos} ảnh
          </Badge>
        </div>
      </header>

      <main className="container mx-auto px-4 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left Panel - Camera & Controls */}
          <div className="lg:col-span-7 space-y-4">
            {/* Camera View */}
            <Card className="overflow-hidden bg-black/40 border-white/10 backdrop-blur-sm">
              <div className="relative aspect-[4/3]">
                <CameraView 
                  ref={cameraRef}
                  filter={currentFilter.cssFilter}
                  onReady={() => setCameraReady(true)}
                  onError={() => setCameraReady(false)}
                />
                {countdown !== null && (
                  <CountdownOverlay count={countdown} />
                )}
              </div>
            </Card>

            {/* Capture Controls */}
            <div className="flex items-center justify-center gap-4">
              <Button
                variant={autoMode ? "default" : "outline"}
                size="lg"
                onClick={() => setAutoMode(!autoMode)}
                className="border-white/20"
                data-testid="button-auto-mode"
              >
                <Timer className="w-4 h-4 mr-2" />
                {autoMode ? "AUTO" : "Manual"}
              </Button>

              <Button
                size="lg"
                onClick={startCountdown}
                disabled={!cameraReady || photos.length >= maxPhotos || isCapturing}
                className="bg-gradient-to-r from-pink-500 to-violet-600 hover:from-pink-600 hover:to-violet-700 text-white px-8 py-6 text-lg font-semibold shadow-lg shadow-purple-500/30"
                data-testid="button-capture"
              >
                <Camera className="w-5 h-5 mr-2" />
                Chụp ({countdownDuration}s)
              </Button>

              <Button
                variant="outline"
                size="lg"
                onClick={() => handleUpload(photos.length)}
                disabled={photos.length >= maxPhotos}
                className="border-white/20"
                data-testid="button-upload"
              >
                <Upload className="w-4 h-4 mr-2" />
                Tải lên
              </Button>
            </div>

            {/* Countdown Duration */}
            <div className="flex items-center justify-center gap-2">
              <span className="text-white/60 text-sm">Đếm ngược:</span>
              {[3, 5, 10].map(duration => (
                <Button
                  key={duration}
                  variant={countdownDuration === duration ? "secondary" : "ghost"}
                  size="sm"
                  onClick={() => setCountdownDuration(duration)}
                  data-testid={`button-countdown-${duration}`}
                >
                  {duration}s
                </Button>
              ))}
            </div>

            {/* Settings Tabs */}
            <Tabs defaultValue="layout" className="w-full">
              <TabsList className="w-full bg-black/40 border border-white/10">
                <TabsTrigger value="layout" className="flex-1 text-white data-[state=active]:bg-white/20" data-testid="tab-layout">
                  <Grid className="w-4 h-4 mr-2" />
                  Layout
                </TabsTrigger>
                <TabsTrigger value="filters" className="flex-1 text-white data-[state=active]:bg-white/20" data-testid="tab-filters">
                  <Image className="w-4 h-4 mr-2" />
                  Bộ lọc
                </TabsTrigger>
                <TabsTrigger value="effects" className="flex-1 text-white data-[state=active]:bg-white/20" data-testid="tab-effects">
                  <Sparkles className="w-4 h-4 mr-2" />
                  Hiệu ứng
                </TabsTrigger>
                <TabsTrigger value="frames" className="flex-1 text-white data-[state=active]:bg-white/20" data-testid="tab-frames">
                  <Image className="w-4 h-4 mr-2" />
                  Khung
                </TabsTrigger>
              </TabsList>

              <TabsContent value="layout" className="mt-4">
                <LayoutSelector
                  selected={selectedLayout}
                  onSelect={(id) => {
                    setSelectedLayout(id);
                    // Clear photos if layout changes and has different photo count
                    const newLayout = layouts.find(l => l.id === id);
                    if (newLayout && photos.length > newLayout.photoCount) {
                      setPhotos(photos.slice(0, newLayout.photoCount));
                    }
                  }}
                />
              </TabsContent>

              <TabsContent value="filters" className="mt-4">
                <FilterSelector 
                  selected={selectedFilter} 
                  onSelect={setSelectedFilter}
                />
              </TabsContent>

              <TabsContent value="effects" className="mt-4">
                <EffectsSelector 
                  selected={selectedEffects}
                  onToggle={toggleEffect}
                />
              </TabsContent>

              <TabsContent value="frames" className="mt-4">
                <div className="space-y-4">
                  <FrameSelector 
                    selected={selectedFrame}
                    onSelect={(id: FrameId) => {
                      setSelectedFrame(id);
                      setSelectedOverlayFrame(null);
                    }}
                  />
                  <FrameLibrary
                    selectedFrame={selectedFrame}
                    selectedOverlayFrame={selectedOverlayFrame}
                    customFrames={customFrames}
                    onSelectBasicFrame={(id) => {
                      setSelectedFrame(id);
                      setSelectedOverlayFrame(null);
                    }}
                    onSelectOverlayFrame={setSelectedOverlayFrame}
                    onUploadFrame={handleUploadFrame}
                  />
                  {selectedOverlayFrame && (
                    <div className="p-3 rounded-lg bg-pink-500/20 border border-pink-500/30">
                      <p className="text-sm text-white/80">
                        Đang dùng overlay: <span className="font-medium text-pink-300">{selectedOverlayFrame.name}</span>
                      </p>
                    </div>
                  )}
                </div>
              </TabsContent>
            </Tabs>
          </div>

          {/* Right Panel - Photo Strip Preview */}
          <div className="lg:col-span-5 space-y-4">
            <Card className="p-6 bg-black/40 border-white/10 backdrop-blur-sm">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-semibold text-white">Ảnh Strip</h2>
                <div className="flex gap-2 flex-wrap">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={handleRetake}
                    disabled={photos.length === 0}
                    data-testid="button-retake"
                  >
                    <RotateCcw className="w-4 h-4 mr-1" />
                    Chụp lại
                  </Button>
                  {photos.length >= maxPhotos && (
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => setShowFramePicker(true)}
                      className="border-pink-400 text-pink-300"
                      data-testid="button-choose-frame"
                    >
                      <Image className="w-4 h-4 mr-1" />
                      Chọn khung
                    </Button>
                  )}
                  <Button
                    size="sm"
                    onClick={handleDownload}
                    disabled={photos.length === 0 || isDownloading}
                    className="bg-gradient-to-r from-pink-500 to-violet-600"
                    data-testid="button-download"
                  >
                    {isDownloading ? (
                      <>
                        <div className="w-4 h-4 mr-1 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                        Đang tạo...
                      </>
                    ) : (
                      <>
                        <Download className="w-4 h-4 mr-1" />
                        Tải xuống
                      </>
                    )}
                  </Button>
                </div>
              </div>

              <PhotoStrip
                photos={photos}
                maxPhotos={maxPhotos}
                filter={currentFilter.cssFilter}
                effects={selectedEffects}
                frame={currentFrame}
                overlayFrame={selectedOverlayFrame}
                layout={currentLayoutConfig}
                onUpload={handleUpload}
                onRemove={removePhoto}
              />
            </Card>

            {/* Tips */}
            <Card className="p-4 bg-gradient-to-r from-pink-500/10 to-violet-600/10 border-white/10">
              <h3 className="text-sm font-medium text-white mb-2">Mẹo chụp đẹp</h3>
              <ul className="text-xs text-white/60 space-y-1">
                <li>• Đảm bảo ánh sáng tốt, tránh ngược sáng</li>
                <li>• Giữ camera ổn định khi chụp</li>
                <li>• Thử các filter và hiệu ứng khác nhau</li>
                <li>• Có thể upload ảnh từ thư viện</li>
              </ul>
            </Card>
          </div>
        </div>
      </main>

      {/* Image Cropper Dialog */}
      {cropperImage && (
        <ImageCropper
          imageUrl={cropperImage}
          isOpen={showCropper}
          onClose={handleCropCancel}
          onConfirm={handleCropConfirm}
          aspectRatio={currentLayoutConfig.cols === 2 ? 1 : 4 / 3}
        />
      )}
    </div>
  );
}
