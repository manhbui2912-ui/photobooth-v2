import { useState, useCallback, useEffect } from "react";
import { Upload, Trash2, Edit, Save, X, Eye, Lock, LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import type { OverlayFrame, LayoutId } from "@shared/schema";

// ============================================
// Types
// ============================================
interface FrameFormData {
  name: string;
  layout: LayoutId;
  category: string;
  image: File | null;
}

// ============================================
// Admin Login Component
// ============================================
function AdminLogin({ onLogin }: { onLogin: (key: string) => void }) {
  const [key, setKey] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const { toast } = useToast();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const res = await fetch("/api/admin/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ key }),
      });

      if (res.ok) {
        onLogin(key);
        toast({ title: "Đăng nhập thành công" });
      } else {
        setError("Key không đúng");
      }
    } catch {
      setError("Lỗi kết nối");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-pink-100 via-pink-50 to-white p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <div className="mx-auto w-16 h-16 rounded-full bg-pink-100 flex items-center justify-center mb-4">
            <Lock className="w-8 h-8 text-pink-500" />
          </div>
          <CardTitle className="text-2xl">Admin Dashboard</CardTitle>
          <p className="text-gray-500 text-sm mt-2">Nhập key để truy cập quản trị</p>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <Label htmlFor="admin-key">Admin Key</Label>
              <Input
                id="admin-key"
                type="password"
                value={key}
                onChange={(e) => setKey(e.target.value)}
                placeholder="Nhập key bí mật..."
                className="mt-1"
                data-testid="input-admin-key"
              />
              {error && <p className="text-red-500 text-sm mt-1">{error}</p>}
            </div>
            <Button
              type="submit"
              className="w-full bg-pink-500"
              disabled={loading || !key}
              data-testid="button-login"
            >
              {loading ? "Đang xác thực..." : "Đăng nhập"}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}

// ============================================
// Frame Upload Form Component
// ============================================
function FrameUploadForm({
  adminKey,
  editingFrame,
  onSuccess,
  onCancel,
}: {
  adminKey: string;
  editingFrame?: OverlayFrame | null;
  onSuccess: () => void;
  onCancel?: () => void;
}) {
  const [formData, setFormData] = useState<FrameFormData>({
    name: editingFrame?.name || "",
    layout: (editingFrame?.layout as LayoutId) || "1x4",
    category: editingFrame?.category || "custom",
    image: null,
  });
  const [preview, setPreview] = useState<string | null>(editingFrame?.imageUrl || null);
  const [loading, setLoading] = useState(false);
  const [dragOver, setDragOver] = useState(false);
  const { toast } = useToast();

  const handleImageChange = (file: File | null) => {
    if (file && file.type === "image/png") {
      setFormData({ ...formData, image: file });
      setPreview(URL.createObjectURL(file));
    } else if (file) {
      toast({ title: "Lỗi", description: "Chỉ chấp nhận file PNG", variant: "destructive" });
    }
  };

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    const file = e.dataTransfer.files[0];
    handleImageChange(file);
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.name || !formData.layout) {
      toast({ title: "Lỗi", description: "Vui lòng điền đầy đủ thông tin", variant: "destructive" });
      return;
    }

    if (!editingFrame && !formData.image) {
      toast({ title: "Lỗi", description: "Vui lòng chọn file ảnh", variant: "destructive" });
      return;
    }

    setLoading(true);

    try {
      const form = new FormData();
      form.append("name", formData.name);
      form.append("layout", formData.layout);
      form.append("category", formData.category);
      if (formData.image) {
        form.append("image", formData.image);
      }

      const url = editingFrame 
        ? `/api/admin/frames/${editingFrame.id}` 
        : "/api/admin/frames";
      
      const method = editingFrame ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "x-admin-key": adminKey },
        body: form,
      });

      if (res.ok) {
        toast({ title: editingFrame ? "Đã cập nhật frame" : "Đã tạo frame mới" });
        setFormData({ name: "", layout: "1x4", category: "custom", image: null });
        setPreview(null);
        onSuccess();
      } else {
        const data = await res.json();
        toast({ title: "Lỗi", description: data.error, variant: "destructive" });
      }
    } catch {
      toast({ title: "Lỗi", description: "Không thể lưu frame", variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          {editingFrame ? <Edit className="w-5 h-5" /> : <Upload className="w-5 h-5" />}
          {editingFrame ? "Sửa Frame" : "Upload Frame Mới"}
        </CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Image Upload Area */}
          <div
            onDrop={handleDrop}
            onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
            onDragLeave={() => setDragOver(false)}
            className={`border-2 border-dashed rounded-lg p-6 text-center transition-colors ${
              dragOver ? "border-pink-500 bg-pink-50" : "border-gray-300"
            }`}
          >
            {preview ? (
              <div className="space-y-3">
                <img src={preview} alt="Preview" className="max-h-48 mx-auto rounded" />
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => { setPreview(null); setFormData({ ...formData, image: null }); }}
                >
                  <X className="w-4 h-4 mr-1" /> Xóa ảnh
                </Button>
              </div>
            ) : (
              <label className="cursor-pointer">
                <Upload className="w-10 h-10 text-gray-400 mx-auto mb-2" />
                <p className="text-gray-500">Kéo thả hoặc click để upload PNG</p>
                <input
                  type="file"
                  accept="image/png"
                  className="hidden"
                  onChange={(e) => handleImageChange(e.target.files?.[0] || null)}
                  data-testid="input-frame-image"
                />
              </label>
            )}
          </div>

          {/* Name Input */}
          <div>
            <Label htmlFor="frame-name">Tên Frame</Label>
            <Input
              id="frame-name"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              placeholder="VD: K-Pop Purple"
              className="mt-1"
              data-testid="input-frame-name"
            />
          </div>

          {/* Layout Select */}
          <div>
            <Label>Layout</Label>
            <Select
              value={formData.layout}
              onValueChange={(v) => setFormData({ ...formData, layout: v as LayoutId })}
            >
              <SelectTrigger className="mt-1" data-testid="select-frame-layout">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="1x2">1x2 (2 ảnh)</SelectItem>
                <SelectItem value="1x3">1x3 (3 ảnh)</SelectItem>
                <SelectItem value="1x4">1x4 (4 ảnh)</SelectItem>
                <SelectItem value="2x2">2x2 (4 ảnh grid)</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Category Input */}
          <div>
            <Label htmlFor="frame-category">Category</Label>
            <Select
              value={formData.category}
              onValueChange={(v) => setFormData({ ...formData, category: v })}
            >
              <SelectTrigger className="mt-1" data-testid="select-frame-category">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="basic">Basic</SelectItem>
                <SelectItem value="cute">Cute</SelectItem>
                <SelectItem value="vintage">Vintage</SelectItem>
                <SelectItem value="kpop">K-Pop</SelectItem>
                <SelectItem value="custom">Custom</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Buttons */}
          <div className="flex gap-2">
            <Button
              type="submit"
              className="flex-1 bg-pink-500"
              disabled={loading}
              data-testid="button-save-frame"
            >
              <Save className="w-4 h-4 mr-1" />
              {loading ? "Đang lưu..." : "Lưu Frame"}
            </Button>
            {onCancel && (
              <Button type="button" variant="outline" onClick={onCancel}>
                <X className="w-4 h-4 mr-1" /> Hủy
              </Button>
            )}
          </div>
        </form>
      </CardContent>
    </Card>
  );
}

// ============================================
// Frame List Component
// ============================================
function FrameList({
  frames,
  adminKey,
  onEdit,
  onRefresh,
}: {
  frames: OverlayFrame[];
  adminKey: string;
  onEdit: (frame: OverlayFrame) => void;
  onRefresh: () => void;
}) {
  const { toast } = useToast();
  const [deleting, setDeleting] = useState<string | null>(null);

  const handleDelete = async (frame: OverlayFrame) => {
    if (!confirm(`Xóa frame "${frame.name}"?`)) return;

    setDeleting(frame.id);
    try {
      const res = await fetch(`/api/admin/frames/${frame.id}`, {
        method: "DELETE",
        headers: { "x-admin-key": adminKey },
      });

      if (res.ok) {
        toast({ title: "Đã xóa frame" });
        onRefresh();
      } else {
        toast({ title: "Lỗi", description: "Không thể xóa frame", variant: "destructive" });
      }
    } catch {
      toast({ title: "Lỗi", description: "Không thể xóa frame", variant: "destructive" });
    } finally {
      setDeleting(null);
    }
  };

  if (frames.length === 0) {
    return (
      <Card>
        <CardContent className="py-12 text-center text-gray-500">
          <p>Chưa có frame nào</p>
          <p className="text-sm mt-1">Upload frame đầu tiên để bắt đầu!</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Danh sách Frame ({frames.length})</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {frames.map((frame) => (
            <div
              key={frame.id}
              className="border rounded-lg overflow-hidden bg-white"
              data-testid={`frame-item-${frame.id}`}
            >
              <div className="aspect-[3/4] bg-gray-100 relative">
                <img
                  src={frame.imageUrl}
                  alt={frame.name}
                  className="w-full h-full object-contain"
                />
                <div className="absolute top-2 right-2 flex gap-1">
                  <Button
                    size="icon"
                    variant="outline"
                    className="w-8 h-8 bg-white/80"
                    onClick={() => onEdit(frame)}
                    data-testid={`button-edit-${frame.id}`}
                  >
                    <Edit className="w-4 h-4" />
                  </Button>
                  <Button
                    size="icon"
                    variant="outline"
                    className="w-8 h-8 bg-white/80 text-red-500"
                    onClick={() => handleDelete(frame)}
                    disabled={deleting === frame.id}
                    data-testid={`button-delete-${frame.id}`}
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              </div>
              <div className="p-3">
                <p className="font-medium text-sm truncate">{frame.name}</p>
                <div className="flex gap-1 mt-1">
                  <span className="text-xs px-2 py-0.5 bg-pink-100 text-pink-700 rounded">
                    {frame.layout}
                  </span>
                  <span className="text-xs px-2 py-0.5 bg-gray-100 text-gray-600 rounded">
                    {frame.category}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}

// ============================================
// Main Admin Dashboard Component
// ============================================
export default function AdminPage() {
  const [adminKey, setAdminKey] = useState<string | null>(null);
  const [frames, setFrames] = useState<OverlayFrame[]>([]);
  const [editingFrame, setEditingFrame] = useState<OverlayFrame | null>(null);
  const [loading, setLoading] = useState(false);

  const fetchFrames = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/frames");
      if (res.ok) {
        const data = await res.json();
        setFrames(data);
      }
    } catch (error) {
      console.error("Error fetching frames:", error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (adminKey) {
      fetchFrames();
    }
  }, [adminKey, fetchFrames]);

  const handleLogout = () => {
    setAdminKey(null);
    setFrames([]);
    setEditingFrame(null);
  };

  if (!adminKey) {
    return <AdminLogin onLogin={setAdminKey} />;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-100 via-pink-50 to-white">
      {/* Header */}
      <header className="bg-white border-b sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-pink-500 flex items-center justify-center">
              <Eye className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="font-bold text-lg">Admin Dashboard</h1>
              <p className="text-xs text-gray-500">Quản lý Frame PhotoBooth</p>
            </div>
          </div>
          <Button variant="outline" onClick={handleLogout} data-testid="button-logout">
            <LogOut className="w-4 h-4 mr-1" /> Đăng xuất
          </Button>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Upload Form */}
          <div className="lg:col-span-1">
            <FrameUploadForm
              adminKey={adminKey}
              editingFrame={editingFrame}
              onSuccess={() => {
                fetchFrames();
                setEditingFrame(null);
              }}
              onCancel={editingFrame ? () => setEditingFrame(null) : undefined}
            />
          </div>

          {/* Frame List */}
          <div className="lg:col-span-2">
            {loading ? (
              <Card>
                <CardContent className="py-12 text-center">
                  <p className="text-gray-500">Đang tải...</p>
                </CardContent>
              </Card>
            ) : (
              <FrameList
                frames={frames}
                adminKey={adminKey}
                onEdit={setEditingFrame}
                onRefresh={fetchFrames}
              />
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
