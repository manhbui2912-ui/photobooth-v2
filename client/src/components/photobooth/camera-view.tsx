import { forwardRef, useImperativeHandle, useRef, useEffect, useState, useCallback } from "react";
import { Camera, CameraOff, RefreshCw, Shield, Smartphone } from "lucide-react";
import { Button } from "@/components/ui/button";

interface CameraViewProps {
  filter: string;
  onReady: () => void;
  onError: () => void;
}

export interface CameraViewRef {
  capturePhoto: () => string | null;
}

const CameraView = forwardRef<CameraViewRef, CameraViewProps>(
  ({ filter, onReady, onError }, ref) => {
    const videoRef = useRef<HTMLVideoElement>(null);
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const [hasCamera, setHasCamera] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [errorType, setErrorType] = useState<"permission" | "https" | "notfound" | "general">("general");
    const [isLoading, setIsLoading] = useState(true);
    const streamRef = useRef<MediaStream | null>(null);

    // Check if running on HTTPS or localhost
    const isSecureContext = () => {
      return window.isSecureContext || 
             window.location.protocol === 'https:' || 
             window.location.hostname === 'localhost' ||
             window.location.hostname === '127.0.0.1';
    };

    // Check if on mobile device
    const isMobile = () => {
      return /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
    };

    const startCamera = useCallback(async () => {
      setIsLoading(true);
      setError(null);
      setErrorType("general");

      // Check secure context first
      if (!isSecureContext()) {
        setError("Camera yêu cầu kết nối HTTPS. Vui lòng truy cập trang web qua HTTPS để sử dụng camera.");
        setErrorType("https");
        setHasCamera(false);
        setIsLoading(false);
        onError();
        return;
      }

      // Check if getUserMedia is supported
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        setError("Trình duyệt của bạn không hỗ trợ camera. Vui lòng sử dụng Chrome, Safari hoặc Firefox phiên bản mới.");
        setErrorType("general");
        setHasCamera(false);
        setIsLoading(false);
        onError();
        return;
      }

      try {
        // Stop any existing stream
        if (streamRef.current) {
          streamRef.current.getTracks().forEach(track => track.stop());
        }

        // Configure camera constraints based on device
        const constraints: MediaStreamConstraints = {
          video: isMobile() ? {
            facingMode: "user",
            width: { ideal: 720 },
            height: { ideal: 1280 },
          } : {
            facingMode: "user",
            width: { ideal: 1280 },
            height: { ideal: 720 },
          },
          audio: false,
        };

        const stream = await navigator.mediaDevices.getUserMedia(constraints);
        streamRef.current = stream;

        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          
          // Wait for video to be ready before marking as loaded
          await new Promise<void>((resolve, reject) => {
            const video = videoRef.current;
            if (!video) {
              reject(new Error("Video element not found"));
              return;
            }
            
            const onLoadedMetadata = () => {
              video.removeEventListener("loadedmetadata", onLoadedMetadata);
              video.removeEventListener("error", onVideoError);
              resolve();
            };
            
            const onVideoError = () => {
              video.removeEventListener("loadedmetadata", onLoadedMetadata);
              video.removeEventListener("error", onVideoError);
              reject(new Error("Video failed to load"));
            };
            
            video.addEventListener("loadedmetadata", onLoadedMetadata);
            video.addEventListener("error", onVideoError);
            
            // Timeout after 10 seconds
            setTimeout(() => {
              video.removeEventListener("loadedmetadata", onLoadedMetadata);
              video.removeEventListener("error", onVideoError);
              reject(new Error("Video load timeout"));
            }, 10000);
          });
          
          await videoRef.current.play();
          setHasCamera(true);
          setIsLoading(false);
          onReady();
        }
      } catch (err: unknown) {
        console.error("Camera error:", err);
        
        // Determine error type and message
        const errorName = (err as { name?: string })?.name || "";
        
        if (errorName === "NotAllowedError" || errorName === "PermissionDeniedError") {
          setError("Bạn cần cấp quyền truy cập camera. Nhấn vào biểu tượng khóa/camera trên thanh địa chỉ và cho phép camera.");
          setErrorType("permission");
        } else if (errorName === "NotFoundError" || errorName === "DevicesNotFoundError") {
          setError("Không tìm thấy camera trên thiết bị. Vui lòng kiểm tra kết nối camera hoặc dùng thiết bị có camera.");
          setErrorType("notfound");
        } else if (errorName === "NotReadableError" || errorName === "TrackStartError") {
          setError("Camera đang được sử dụng bởi ứng dụng khác. Vui lòng đóng các ứng dụng khác và thử lại.");
          setErrorType("general");
        } else if (errorName === "OverconstrainedError") {
          // Try again with simpler constraints
          try {
            const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: false });
            streamRef.current = stream;
            if (videoRef.current) {
              videoRef.current.srcObject = stream;
              await videoRef.current.play();
              setHasCamera(true);
              setIsLoading(false);
              onReady();
              return;
            }
          } catch {
            setError("Không thể kết nối camera. Vui lòng thử lại.");
            setErrorType("general");
          }
        } else {
          setError("Không thể kết nối camera. Vui lòng kiểm tra quyền truy cập và thử lại.");
          setErrorType("general");
        }
        
        setHasCamera(false);
        setIsLoading(false);
        onError();
      }
    }, [onReady, onError]);

    useEffect(() => {
      startCamera();

      return () => {
        if (streamRef.current) {
          streamRef.current.getTracks().forEach(track => track.stop());
        }
      };
    }, [startCamera]);

    useImperativeHandle(ref, () => ({
      capturePhoto: () => {
        if (!videoRef.current || !canvasRef.current || !hasCamera) return null;

        const video = videoRef.current;
        const canvas = canvasRef.current;
        const ctx = canvas.getContext("2d");

        if (!ctx) return null;

        // Set canvas size to match video
        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;

        // Apply filter
        ctx.filter = filter;

        // Mirror the image (selfie mode)
        ctx.translate(canvas.width, 0);
        ctx.scale(-1, 1);

        // Draw video frame
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

        // Reset transform
        ctx.setTransform(1, 0, 0, 1, 0, 0);

        return canvas.toDataURL("image/jpeg", 0.9);
      },
    }));

    if (isLoading) {
      return (
        <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/80">
          <div className="w-12 h-12 md:w-16 md:h-16 rounded-full border-4 border-white/20 border-t-white animate-spin mb-4" />
          <p className="text-white/60 text-sm text-center px-4">Đang kết nối camera...</p>
          <p className="text-white/40 text-xs mt-2 text-center px-4">Nếu trình duyệt hỏi, hãy cho phép truy cập camera</p>
        </div>
      );
    }

    if (error) {
      return (
        <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/80 p-4 md:p-6">
          {errorType === "permission" ? (
            <Shield className="w-12 h-12 md:w-16 md:h-16 text-yellow-400 mb-4" />
          ) : errorType === "https" ? (
            <Shield className="w-12 h-12 md:w-16 md:h-16 text-orange-400 mb-4" />
          ) : errorType === "notfound" ? (
            <Smartphone className="w-12 h-12 md:w-16 md:h-16 text-gray-400 mb-4" />
          ) : (
            <CameraOff className="w-12 h-12 md:w-16 md:h-16 text-red-400 mb-4" />
          )}
          <p className="text-white/80 text-center mb-4 text-sm md:text-base max-w-xs">{error}</p>
          <Button
            onClick={startCamera}
            variant="outline"
            className="border-white/20 text-white hover:bg-white/10"
            data-testid="button-retry-camera"
          >
            <RefreshCw className="w-4 h-4 mr-2" />
            Thử lại
          </Button>
        </div>
      );
    }

    return (
      <>
        <video
          ref={videoRef}
          autoPlay
          playsInline
          muted
          className="absolute inset-0 w-full h-full object-cover"
          style={{ 
            filter, 
            transform: "scaleX(-1)" // Mirror for selfie mode
          }}
          data-testid="video-camera"
        />
        <canvas ref={canvasRef} className="hidden" />
        
        {/* Camera ready indicator */}
        {hasCamera && (
          <div className="absolute top-2 left-2 md:top-4 md:left-4 flex items-center gap-2 bg-black/50 rounded-full px-2 py-1 md:px-3 md:py-1.5">
            <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
            <span className="text-white/80 text-xs">LIVE</span>
          </div>
        )}
      </>
    );
  }
);

CameraView.displayName = "CameraView";

export default CameraView;
