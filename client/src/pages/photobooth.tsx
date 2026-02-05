import { useState, useRef, useCallback, useEffect, useMemo } from "react";
import { Camera, RotateCcw, Download, Upload, Image, Hand, RefreshCw, Frame, ChevronDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { filters, effects, frames, basicFrames, layouts, type FilterId, type EffectId, type FrameId, type OverlayFrame, type LayoutId } from "@shared/schema";
import CameraView from "@/components/photobooth/camera-view";
import PhotoStrip from "@/components/photobooth/photo-strip";
import FilterSelector from "@/components/photobooth/filter-selector";
import EffectsSelector from "@/components/photobooth/effects-selector";
import FrameSelector from "@/components/photobooth/frame-selector";
import FrameLibrary from "@/components/photobooth/frame-library";
import FramePicker from "@/components/photobooth/frame-picker";
import CaptureFrameSelector from "@/components/photobooth/capture-frame-selector";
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
  
  // Capture frame overlay state (Hỗ Trợ Chụp)
  const [captureOverlayFrame, setCaptureOverlayFrame] = useState<OverlayFrame | null>(null);
  const [showCaptureFrameSelector, setShowCaptureFrameSelector] = useState(false);
  const [captureFrames, setCaptureFrames] = useState<OverlayFrame[]>([]);
  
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

  // Show Frame Picker view - allow viewing frames anytime
  if (showFramePicker) {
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
    <div className="min-h-screen pb-24 md:pb-6">
      {/* Hidden file input */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={handleFileChange}
        data-testid="input-file-upload"
      />

      <main className="p-3 md:p-6">
        {/* Mobile: Compact Header Row */}
        <div className="flex flex-wrap items-center gap-2 md:gap-4 mb-4 md:mb-6">
          {/* Layout Select */}
          <Select value={selectedLayout} onValueChange={(value: LayoutId) => {
            setSelectedLayout(value);
            const newLayout = layouts.find(l => l.id === value);
            if (newLayout && photos.length > newLayout.photoCount) {
              setPhotos(photos.slice(0, newLayout.photoCount));
            }
            if (captureOverlayFrame && captureOverlayFrame.layout !== value) {
              setCaptureOverlayFrame(null);
            }
          }}>
            <SelectTrigger className="w-[100px] md:w-[130px] bg-white border-pink-200 text-sm" data-testid="select-layout">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {layouts.map(layout => (
                <SelectItem key={layout.id} value={layout.id}>{layout.name}</SelectItem>
              ))}
            </SelectContent>
          </Select>

          {/* Countdown Select */}
          <Select value={countdownDuration.toString()} onValueChange={(value) => setCountdownDuration(parseInt(value))}>
            <SelectTrigger className="w-[70px] md:w-[80px] bg-white border-pink-200 text-sm" data-testid="select-countdown">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="3">3s</SelectItem>
              <SelectItem value="5">5s</SelectItem>
              <SelectItem value="8">8s</SelectItem>
            </SelectContent>
          </Select>

          {/* Capture Frame Button */}
          <Button
            variant="default"
            size="sm"
            onClick={() => setShowCaptureFrameSelector(true)}
            className="bg-pink-500 text-white border-pink-600 text-xs md:text-sm"
            data-testid="button-capture-frame"
          >
            <Frame className="w-3 h-3 md:w-4 md:h-4 mr-1" />
            <span className="hidden sm:inline">Chọn Khung</span>
            <span className="sm:hidden">Khung</span>
          </Button>
          {captureOverlayFrame && (
            <Badge className="bg-green-100 text-green-700 border-green-300 text-xs truncate max-w-[100px]">
              {captureOverlayFrame.name}
            </Badge>
          )}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 md:gap-6">
          {/* Left Panel - Photo Strip Preview (shown first on mobile, left on desktop) */}
          <div className="lg:col-span-5 lg:order-1 order-2 space-y-4">
            <Card className="p-3 md:p-6 bg-white/80 backdrop-blur-sm border-pink-100">
              <div className="flex items-center justify-between mb-3 md:mb-4 flex-wrap gap-2">
                <h2 className="text-base md:text-lg font-semibold text-gray-800">Ảnh ({photos.length}/{maxPhotos})</h2>
                <div className="flex gap-1 md:gap-2 flex-wrap">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={handleRetake}
                    disabled={photos.length === 0}
                    className="text-gray-600 text-xs md:text-sm h-8"
                    data-testid="button-retake"
                  >
                    <RotateCcw className="w-3 h-3 md:w-4 md:h-4 mr-1" />
                    <span className="hidden sm:inline">Chụp lại</span>
                  </Button>
                  {photos.length >= maxPhotos && (
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => setShowFramePicker(true)}
                      className="border-pink-400 text-pink-600 text-xs md:text-sm h-8"
                      data-testid="button-choose-frame"
                    >
                      <Image className="w-3 h-3 md:w-4 md:h-4 mr-1" />
                      Chọn khung
                    </Button>
                  )}
                  <Button
                    size="sm"
                    onClick={handleDownload}
                    disabled={photos.length === 0 || isDownloading}
                    className="bg-gradient-to-r from-pink-500 to-pink-400 text-xs md:text-sm h-8"
                    data-testid="button-download"
                  >
                    {isDownloading ? (
                      <>
                        <div className="w-3 h-3 md:w-4 md:h-4 mr-1 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                        <span className="hidden sm:inline">Đang tạo...</span>
                      </>
                    ) : (
                      <>
                        <Download className="w-3 h-3 md:w-4 md:h-4 mr-1" />
                        <span className="hidden sm:inline">Tải xuống</span>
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

            {/* Tips - Hidden on mobile */}
            <Card className="hidden md:block p-4 bg-gradient-to-r from-pink-100 to-pink-50 border-pink-200">
              <h3 className="text-sm font-medium text-gray-700 mb-2">Mẹo chụp đẹp</h3>
              <ul className="text-xs text-gray-500 space-y-1">
                <li>• Đảm bảo ánh sáng tốt, tránh ngược sáng</li>
                <li>• Giữ camera ổn định khi chụp</li>
                <li>• Thử các filter và hiệu ứng khác nhau</li>
                <li>• Có thể upload ảnh từ thư viện</li>
              </ul>
            </Card>
          </div>

          {/* Right Panel - Camera & Controls */}
          <div className="lg:col-span-7 lg:order-2 order-1 space-y-4">
            {/* Camera View */}
            <Card className="overflow-hidden bg-gray-900 border-pink-200 relative">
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
                {/* Capture frame overlay - shows current slot portion */}
                {captureOverlayFrame && captureOverlayFrame.imageUrl && (
                  <div className="absolute inset-0 pointer-events-none z-10 overflow-hidden">
                    {/* For strip layouts (1xN), show the portion corresponding to current photo slot */}
                    {currentLayoutConfig.cols === 1 ? (
                      <div 
                        className="absolute inset-0"
                        style={{
                          backgroundImage: `url(${captureOverlayFrame.imageUrl})`,
                          backgroundSize: `auto ${maxPhotos * 100}%`,
                          backgroundPosition: `center ${-(photos.length * 100)}%`,
                          backgroundRepeat: 'no-repeat',
                          opacity: 0.85,
                        }}
                      />
                    ) : (
                      /* For grid layouts (2x2), show the quadrant corresponding to current photo */
                      <div 
                        className="absolute inset-0"
                        style={{
                          backgroundImage: `url(${captureOverlayFrame.imageUrl})`,
                          backgroundSize: '200% 200%',
                          backgroundPosition: `${-(photos.length % 2) * 100}% ${-Math.floor(photos.length / 2) * 100}%`,
                          backgroundRepeat: 'no-repeat',
                          opacity: 0.85,
                        }}
                      />
                    )}
                    {/* Arrow indicator showing current slot */}
                    <div className="absolute left-1 top-1/2 -translate-y-1/2 text-white drop-shadow-[0_2px_4px_rgba(0,0,0,0.5)]">
                      <ChevronDown className="w-8 h-8 rotate-[-90deg]" />
                    </div>
                  </div>
                )}
              </div>
              {/* Photo count badge */}
              <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-20">
                <Badge className="bg-pink-500/80 text-white px-4 py-1 text-sm">
                  Đã Chụp {photos.length}/{maxPhotos}
                </Badge>
              </div>
            </Card>

            {/* Capture Controls - Circle Buttons */}
            <div className="flex items-center justify-center gap-3 md:gap-6">
              {/* Manual Capture Button */}
              <div className="flex flex-col items-center gap-1 md:gap-2">
                <Button
                  size="icon"
                  variant="outline"
                  onClick={() => {
                    if (cameraReady && photos.length < maxPhotos) {
                      capturePhoto();
                    }
                  }}
                  disabled={!cameraReady || photos.length >= maxPhotos}
                  className="w-12 h-12 md:w-16 md:h-16 rounded-full bg-pink-100 border-2 border-pink-300"
                  data-testid="button-manual-capture"
                >
                  <Hand className="w-5 h-5 md:w-7 md:h-7 text-cyan-500" />
                </Button>
                <span className="text-gray-600 text-xs md:text-sm font-medium">Chụp tay</span>
              </div>

              {/* Auto Capture Button */}
              <div className="flex flex-col items-center gap-1 md:gap-2">
                <Button
                  size="icon"
                  onClick={() => {
                    setAutoMode(true);
                    startCountdown();
                  }}
                  disabled={!cameraReady || photos.length >= maxPhotos || isCapturing}
                  className={`w-16 h-16 md:w-20 md:h-20 rounded-full shadow-lg ${
                    autoMode 
                      ? "bg-gradient-to-br from-pink-400 to-orange-300" 
                      : "bg-gradient-to-br from-pink-400 to-pink-300"
                  }`}
                  data-testid="button-capture"
                >
                  <div className="bg-white/90 w-10 h-10 md:w-12 md:h-12 rounded-lg flex items-center justify-center">
                    <Camera className="w-5 h-5 md:w-6 md:h-6 text-gray-700" />
                  </div>
                </Button>
                <Button 
                  variant="ghost"
                  size="sm"
                  onClick={() => setAutoMode(!autoMode)}
                  disabled={!cameraReady || photos.length >= maxPhotos}
                  className={`text-xs md:text-sm font-bold ${autoMode ? "text-orange-500" : "text-pink-600"}`}
                  data-testid="button-toggle-auto"
                >
                  {autoMode ? "AUTO ON" : "AUTO"}
                </Button>
              </div>

              {/* Retake Button */}
              <div className="flex flex-col items-center gap-1 md:gap-2">
                <Button
                  size="icon"
                  variant="outline"
                  onClick={handleRetake}
                  disabled={photos.length === 0}
                  className="w-12 h-12 md:w-16 md:h-16 rounded-full bg-pink-100 border-2 border-pink-300"
                  data-testid="button-retake-circle"
                >
                  <RefreshCw className="w-5 h-5 md:w-7 md:h-7 text-green-500" />
                </Button>
                <span className="text-gray-600 text-xs md:text-sm font-medium">Chụp lại</span>
              </div>
            </div>

            {/* Upload Button */}
            <div className="flex justify-center">
              <Button
                variant="secondary"
                size="sm"
                onClick={() => handleUpload(photos.length)}
                disabled={photos.length >= maxPhotos}
                className="text-sm"
                data-testid="button-upload"
              >
                <Upload className="w-4 h-4 mr-2" />
                Tải ảnh lên
              </Button>
            </div>

            {/* Filters & Effects Panel - Compact Style */}
            <Card className="p-3 md:p-4 bg-white/80 backdrop-blur-sm border-pink-100">
              <FilterSelector 
                selected={selectedFilter} 
                onSelect={setSelectedFilter}
              />
              <div className="my-3 md:my-4 border-t border-pink-100" />
              <EffectsSelector 
                selected={selectedEffects}
                onToggle={toggleEffect}
              />
            </Card>

            {/* Frames Panel - Hidden on mobile, show in photo strip section */}
            <Card className="hidden md:block p-3 md:p-4 bg-white/80 backdrop-blur-sm border-pink-100">
              <h3 className="text-sm font-medium text-gray-700 mb-3 flex items-center gap-2">
                <Image className="w-4 h-4" />
                Khung ảnh
              </h3>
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
                  <div className="p-2 md:p-3 rounded-lg bg-pink-500/20 border border-pink-500/30">
                    <p className="text-xs md:text-sm text-pink-600">
                      Đang dùng: <span className="font-medium">{selectedOverlayFrame.name}</span>
                    </p>
                  </div>
                )}
              </div>
            </Card>
          </div>

        </div>

        {/* Mobile: Floating Action Bar for frames when photos complete */}
        {photos.length >= maxPhotos && (
          <div className="fixed bottom-0 left-0 right-0 md:hidden bg-white border-t border-pink-200 p-3 flex gap-2 justify-center shadow-lg z-30">
            <Button
              onClick={() => setShowFramePicker(true)}
              className="bg-pink-500 flex-1 max-w-[200px]"
              data-testid="button-mobile-frame"
            >
              <Image className="w-4 h-4 mr-2" />
              Chọn khung & Tải
            </Button>
          </div>
        )}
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

      {/* Capture Frame Selector Dialog (Hỗ Trợ Chụp) */}
      <CaptureFrameSelector
        open={showCaptureFrameSelector}
        onOpenChange={setShowCaptureFrameSelector}
        selectedFrame={captureOverlayFrame}
        onSelectFrame={setCaptureOverlayFrame}
        onUploadFrame={(frame) => setCaptureFrames(prev => [...prev, frame])}
        customFrames={captureFrames}
        currentLayout={selectedLayout}
      />
    </div>
  );
}
