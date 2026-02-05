import { forwardRef, useImperativeHandle, useRef, useEffect, useState, useCallback } from "react";
import { Camera, CameraOff, RefreshCw } from "lucide-react";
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
    const [isLoading, setIsLoading] = useState(true);
    const streamRef = useRef<MediaStream | null>(null);

    const startCamera = useCallback(async () => {
      setIsLoading(true);
      setError(null);

      try {
        // Stop any existing stream
        if (streamRef.current) {
          streamRef.current.getTracks().forEach(track => track.stop());
        }

        const stream = await navigator.mediaDevices.getUserMedia({
          video: {
            width: { ideal: 1280 },
            height: { ideal: 720 },
            facingMode: "user",
          },
          audio: false,
        });

        streamRef.current = stream;

        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          await videoRef.current.play();
          setHasCamera(true);
          setIsLoading(false);
          onReady();
        }
      } catch (err) {
        console.error("Camera error:", err);
        setError("Không thể kết nối với camera. Vui lòng cấp quyền hoặc kiểm tra kết nối thiết bị.");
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
          <div className="w-16 h-16 rounded-full border-4 border-white/20 border-t-white animate-spin mb-4" />
          <p className="text-white/60 text-sm">Đang kết nối camera...</p>
        </div>
      );
    }

    if (error) {
      return (
        <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/80 p-6">
          <CameraOff className="w-16 h-16 text-red-400 mb-4" />
          <p className="text-white/80 text-center mb-4">{error}</p>
          <Button
            onClick={startCamera}
            variant="outline"
            className="border-white/20"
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
          <div className="absolute top-4 left-4 flex items-center gap-2 bg-black/50 rounded-full px-3 py-1.5">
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
