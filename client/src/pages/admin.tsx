import { useState, useCallback, useEffect, useMemo } from "react";
import { Upload, Trash2, Edit, Save, X, Eye, Lock, LogOut, Plus, FolderOpen, Settings, Mail, Phone, MapPin, Globe, Palette, Link, Search, Star, CheckSquare, Square, Power, Tag } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useToast } from "@/hooks/use-toast";
import type { OverlayFrame, LayoutId, Topic, SiteSettings } from "@shared/schema";
import { Textarea } from "@/components/ui/textarea";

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
        const data = await res.json();
        setError(data.error || "Key không đúng");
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
// Topic Management Component
// ============================================
function TopicManager({
  adminKey,
  topics,
  onRefresh,
}: {
  adminKey: string;
  topics: Topic[];
  onRefresh: () => void;
}) {
  const [newTopicName, setNewTopicName] = useState("");
  const [editingTopic, setEditingTopic] = useState<Topic | null>(null);
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();

  const handleCreate = async () => {
    if (!newTopicName.trim()) return;
    
    setLoading(true);
    try {
      const res = await fetch("/api/admin/topics", {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-admin-key": adminKey },
        body: JSON.stringify({ name: newTopicName }),
      });

      if (res.ok) {
        toast({ title: "Đã tạo danh mục mới" });
        setNewTopicName("");
        onRefresh();
      } else {
        const data = await res.json();
        toast({ title: "Lỗi", description: data.error, variant: "destructive" });
      }
    } catch {
      toast({ title: "Lỗi", description: "Không thể tạo danh mục", variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  const handleUpdate = async () => {
    if (!editingTopic) return;
    
    setLoading(true);
    try {
      const res = await fetch(`/api/admin/topics/${editingTopic.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json", "x-admin-key": adminKey },
        body: JSON.stringify({ name: editingTopic.name }),
      });

      if (res.ok) {
        toast({ title: "Đã cập nhật danh mục" });
        setEditingTopic(null);
        onRefresh();
      } else {
        const data = await res.json();
        toast({ title: "Lỗi", description: data.error, variant: "destructive" });
      }
    } catch {
      toast({ title: "Lỗi", description: "Không thể cập nhật", variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (topic: Topic) => {
    if (topic.id === "all") return;
    if (!confirm(`Xóa danh mục "${topic.name}"?`)) return;

    try {
      const res = await fetch(`/api/admin/topics/${topic.id}`, {
        method: "DELETE",
        headers: { "x-admin-key": adminKey },
      });

      if (res.ok) {
        toast({ title: "Đã xóa danh mục" });
        onRefresh();
      } else {
        const data = await res.json();
        toast({ title: "Lỗi", description: data.error, variant: "destructive" });
      }
    } catch {
      toast({ title: "Lỗi", description: "Không thể xóa", variant: "destructive" });
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <FolderOpen className="w-5 h-5" />
          Quản lý Danh mục / Topic
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Create new topic */}
        <div className="flex gap-2">
          <Input
            placeholder="Tên danh mục mới..."
            value={newTopicName}
            onChange={(e) => setNewTopicName(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleCreate()}
            data-testid="input-new-topic"
          />
          <Button onClick={handleCreate} disabled={loading || !newTopicName.trim()} data-testid="button-add-topic">
            <Plus className="w-4 h-4" />
          </Button>
        </div>

        {/* Topic list */}
        <div className="space-y-2 max-h-64 overflow-y-auto">
          {topics.filter(t => t.id !== "all").map((topic) => (
            <div
              key={topic.id}
              className="flex items-center justify-between p-2 border rounded hover-elevate"
              data-testid={`topic-item-${topic.id}`}
            >
              {editingTopic?.id === topic.id ? (
                <Input
                  value={editingTopic.name}
                  onChange={(e) => setEditingTopic({ ...editingTopic, name: e.target.value })}
                  className="flex-1 mr-2"
                  autoFocus
                />
              ) : (
                <span className="text-sm font-medium">{topic.name}</span>
              )}
              <div className="flex gap-1">
                {editingTopic?.id === topic.id ? (
                  <>
                    <Button size="icon" variant="outline" onClick={handleUpdate} disabled={loading}>
                      <Save className="w-4 h-4" />
                    </Button>
                    <Button size="icon" variant="outline" onClick={() => setEditingTopic(null)}>
                      <X className="w-4 h-4" />
                    </Button>
                  </>
                ) : (
                  <>
                    <Button size="icon" variant="ghost" onClick={() => setEditingTopic(topic)}>
                      <Edit className="w-4 h-4" />
                    </Button>
                    <Button size="icon" variant="ghost" className="text-red-500" onClick={() => handleDelete(topic)}>
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </>
                )}
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}

// ============================================
// Settings Manager Component
// ============================================
function SettingsManager({ adminKey }: { adminKey: string }) {
  const [settings, setSettings] = useState<SiteSettings | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploadingPreview, setUploadingPreview] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    fetchSettings();
  }, []);

  const fetchSettings = async () => {
    try {
      const res = await fetch("/api/admin/settings");
      if (res.ok) {
        setSettings(await res.json());
      }
    } catch (error) {
      console.error("Error fetching settings:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    if (!settings) return;
    
    setSaving(true);
    try {
      const res = await fetch("/api/admin/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json", "x-admin-key": adminKey },
        body: JSON.stringify(settings),
      });

      if (res.ok) {
        toast({ title: "Đã lưu cài đặt" });
      } else {
        toast({ title: "Lỗi", description: "Không thể lưu cài đặt", variant: "destructive" });
      }
    } catch {
      toast({ title: "Lỗi", description: "Không thể lưu cài đặt", variant: "destructive" });
    } finally {
      setSaving(false);
    }
  };

  const updateContact = (field: string, value: string) => {
    if (!settings) return;
    setSettings({ ...settings, contact: { ...settings.contact, [field]: value } });
  };

  const updateSocial = (field: string, value: string) => {
    if (!settings) return;
    setSettings({ ...settings, social: { ...settings.social, [field]: value } });
  };

  const updateAbout = (field: string, value: string) => {
    if (!settings) return;
    setSettings({ ...settings, about: { ...settings.about, [field]: value } });
  };

  const updateFooter = (field: string, value: string) => {
    if (!settings) return;
    setSettings({ ...settings, footer: { ...settings.footer, [field]: value } });
  };

  const updateCanvaTemplates = (field: string, value: string) => {
    if (!settings) return;
    const currentTemplates = settings.canvaTemplates || { template1x4: "", template2x2: "", template2x3: "" };
    setSettings({ ...settings, canvaTemplates: { ...currentTemplates, [field]: value } });
  };

  const updateCreateFrameGuide = (field: string, value: string) => {
    if (!settings) return;
    const currentGuide = settings.createFrameGuide || { photopeaUrl: "" };
    setSettings({ ...settings, createFrameGuide: { ...currentGuide, [field]: value } });
  };

  const handlePreviewImageUpload = async (file: File) => {
    if (!file.type.startsWith("image/")) {
      toast({ title: "Lỗi", description: "Vui lòng chọn file ảnh", variant: "destructive" });
      return;
    }

    setUploadingPreview(true);
    const formData = new FormData();
    formData.append("image", file);

    try {
      const res = await fetch("/api/admin/preview-image", {
        method: "POST",
        headers: { "x-admin-key": adminKey },
        body: formData,
      });

      if (res.ok) {
        const data = await res.json();
        setSettings(prev => prev ? { 
          ...prev, 
          framePreview: { imageUrl: data.imageUrl } 
        } : prev);
        toast({ title: "Đã upload ảnh xem trước" });
      } else {
        toast({ title: "Lỗi", description: "Không thể upload ảnh", variant: "destructive" });
      }
    } catch {
      toast({ title: "Lỗi", description: "Không thể upload ảnh", variant: "destructive" });
    } finally {
      setUploadingPreview(false);
    }
  };

  const handleDeletePreviewImage = async () => {
    if (!confirm("Xóa ảnh xem trước mặc định?")) return;

    try {
      const res = await fetch("/api/admin/preview-image", {
        method: "DELETE",
        headers: { "x-admin-key": adminKey },
      });

      if (res.ok) {
        setSettings(prev => prev ? { ...prev, framePreview: { imageUrl: "" } } : prev);
        toast({ title: "Đã xóa ảnh xem trước" });
      }
    } catch {
      toast({ title: "Lỗi", description: "Không thể xóa ảnh", variant: "destructive" });
    }
  };

  if (loading) {
    return (
      <Card>
        <CardContent className="py-12 text-center">
          <p className="text-gray-500">Đang tải cài đặt...</p>
        </CardContent>
      </Card>
    );
  }

  if (!settings) {
    return (
      <Card>
        <CardContent className="py-12 text-center">
          <p className="text-gray-500">Không thể tải cài đặt</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {/* Contact Settings */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Mail className="w-5 h-5" />
            Thông tin liên hệ
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Label>Email liên hệ</Label>
            <Input
              value={settings.contact.email}
              onChange={(e) => updateContact("email", e.target.value)}
              placeholder="contact@example.com"
              className="mt-1"
              data-testid="input-contact-email"
            />
          </div>
          <div>
            <Label>Số điện thoại</Label>
            <Input
              value={settings.contact.phone}
              onChange={(e) => updateContact("phone", e.target.value)}
              placeholder="0123 456 789"
              className="mt-1"
              data-testid="input-contact-phone"
            />
          </div>
          <div>
            <Label>Địa chỉ</Label>
            <Input
              value={settings.contact.address}
              onChange={(e) => updateContact("address", e.target.value)}
              placeholder="Việt Nam"
              className="mt-1"
              data-testid="input-contact-address"
            />
          </div>
        </CardContent>
      </Card>

      {/* Social Media Settings */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Globe className="w-5 h-5" />
            Mạng xã hội
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Label>Facebook</Label>
            <Input
              value={settings.social.facebook}
              onChange={(e) => updateSocial("facebook", e.target.value)}
              placeholder="https://facebook.com/..."
              className="mt-1"
              data-testid="input-social-facebook"
            />
          </div>
          <div>
            <Label>TikTok</Label>
            <Input
              value={settings.social.tiktok}
              onChange={(e) => updateSocial("tiktok", e.target.value)}
              placeholder="https://tiktok.com/@..."
              className="mt-1"
              data-testid="input-social-tiktok"
            />
          </div>
          <div>
            <Label>Instagram</Label>
            <Input
              value={settings.social.instagram}
              onChange={(e) => updateSocial("instagram", e.target.value)}
              placeholder="https://instagram.com/..."
              className="mt-1"
              data-testid="input-social-instagram"
            />
          </div>
          <div>
            <Label>Zalo</Label>
            <Input
              value={settings.social.zalo}
              onChange={(e) => updateSocial("zalo", e.target.value)}
              placeholder="https://zalo.me/..."
              className="mt-1"
              data-testid="input-social-zalo"
            />
          </div>
          <div>
            <Label>Telegram</Label>
            <Input
              value={settings.social.telegram}
              onChange={(e) => updateSocial("telegram", e.target.value)}
              placeholder="https://t.me/..."
              className="mt-1"
              data-testid="input-social-telegram"
            />
          </div>
          <div>
            <Label>YouTube</Label>
            <Input
              value={settings.social.youtube}
              onChange={(e) => updateSocial("youtube", e.target.value)}
              placeholder="https://youtube.com/@..."
              className="mt-1"
              data-testid="input-social-youtube"
            />
          </div>
        </CardContent>
      </Card>

      {/* About Settings */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Eye className="w-5 h-5" />
            Thông tin giới thiệu
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Label>Tiêu đề</Label>
            <Input
              value={settings.about.title}
              onChange={(e) => updateAbout("title", e.target.value)}
              placeholder="PhotoBooth Online"
              className="mt-1"
              data-testid="input-about-title"
            />
          </div>
          <div>
            <Label>Mô tả</Label>
            <Textarea
              value={settings.about.description}
              onChange={(e) => updateAbout("description", e.target.value)}
              placeholder="Mô tả về website..."
              className="mt-1"
              rows={4}
              data-testid="input-about-description"
            />
          </div>
        </CardContent>
      </Card>

      {/* Footer Settings */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Settings className="w-5 h-5" />
            Footer
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Label>Copyright</Label>
            <Input
              value={settings.footer.copyright}
              onChange={(e) => updateFooter("copyright", e.target.value)}
              placeholder="© 2026 PhotoBooth Online"
              className="mt-1"
              data-testid="input-footer-copyright"
            />
          </div>
          <div>
            <Label>Slogan</Label>
            <Input
              value={settings.footer.slogan}
              onChange={(e) => updateFooter("slogan", e.target.value)}
              placeholder="Chụp ảnh đẹp, chia sẻ khoảnh khắc"
              className="mt-1"
              data-testid="input-footer-slogan"
            />
          </div>
        </CardContent>
      </Card>

      {/* Canva Templates Settings */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Palette className="w-5 h-5" />
            Link Mẫu Canva (Trang Tự Tạo Frame)
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Label>Mẫu 4 Ảnh (1×4)</Label>
            <Input
              value={settings.canvaTemplates?.template1x4 || ""}
              onChange={(e) => updateCanvaTemplates("template1x4", e.target.value)}
              placeholder="https://www.canva.com/design/..."
              className="mt-1"
              data-testid="input-canva-1x4"
            />
          </div>
          <div>
            <Label>Mẫu 4 Ảnh (2×2)</Label>
            <Input
              value={settings.canvaTemplates?.template2x2 || ""}
              onChange={(e) => updateCanvaTemplates("template2x2", e.target.value)}
              placeholder="https://www.canva.com/design/..."
              className="mt-1"
              data-testid="input-canva-2x2"
            />
          </div>
          <div>
            <Label>Mẫu 6 Ảnh (2×3)</Label>
            <Input
              value={settings.canvaTemplates?.template2x3 || ""}
              onChange={(e) => updateCanvaTemplates("template2x3", e.target.value)}
              placeholder="https://www.canva.com/design/..."
              className="mt-1"
              data-testid="input-canva-2x3"
            />
          </div>
        </CardContent>
      </Card>

      {/* Create Frame Guide Links */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Link className="w-5 h-5" />
            Link Hướng Dẫn Tạo Frame
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Label>Link Photopea</Label>
            <Input
              value={settings.createFrameGuide?.photopeaUrl || ""}
              onChange={(e) => updateCreateFrameGuide("photopeaUrl", e.target.value)}
              placeholder="https://www.photopea.com"
              className="mt-1"
              data-testid="input-photopea-url"
            />
          </div>
        </CardContent>
      </Card>

      {/* Frame Preview Image */}
      <Card className="lg:col-span-2">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Eye className="w-5 h-5" />
            Ảnh Xem Trước Frame (Mặc Định)
          </CardTitle>
          <p className="text-sm text-gray-500 mt-1">
            Ảnh này sẽ được dùng làm nền cho tất cả frame trong Thư Viện Frame
          </p>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col md:flex-row gap-6">
            {/* Current Preview */}
            <div className="flex-shrink-0">
              {settings.framePreview?.imageUrl ? (
                <div className="relative w-48 h-64 bg-gray-100 rounded-lg overflow-hidden border-2 border-pink-200">
                  <img
                    src={settings.framePreview.imageUrl}
                    alt="Preview"
                    className="w-full h-full object-cover"
                  />
                  <Button
                    size="icon"
                    variant="outline"
                    className="absolute top-2 right-2 w-8 h-8 bg-white/80 text-red-500"
                    onClick={handleDeletePreviewImage}
                    data-testid="button-delete-preview"
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              ) : (
                <div className="w-48 h-64 bg-gray-100 rounded-lg border-2 border-dashed border-gray-300 flex items-center justify-center">
                  <p className="text-gray-400 text-sm text-center px-4">Chưa có ảnh xem trước</p>
                </div>
              )}
            </div>

            {/* Upload Area */}
            <div className="flex-1">
              <label className="block cursor-pointer">
                <div className="border-2 border-dashed border-pink-300 rounded-lg p-6 text-center hover:border-pink-500 hover:bg-pink-50 transition-colors">
                  <Upload className="w-10 h-10 text-pink-400 mx-auto mb-2" />
                  <p className="text-gray-600 font-medium">
                    {uploadingPreview ? "Đang upload..." : "Click để upload ảnh mới"}
                  </p>
                  <p className="text-gray-400 text-sm mt-1">
                    Khuyến nghị: Ảnh photo strip mẫu (PNG/JPG)
                  </p>
                </div>
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  disabled={uploadingPreview}
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) handlePreviewImageUpload(file);
                    e.target.value = "";
                  }}
                  data-testid="input-preview-image"
                />
              </label>
              <p className="text-xs text-gray-400 mt-3">
                Ảnh này sẽ hiển thị phía sau mỗi frame trong trang Thư Viện Frame, giúp người dùng xem trước frame trông như thế nào khi ghép với ảnh thật.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Save Button */}
      <div className="lg:col-span-2">
        <Button
          onClick={handleSave}
          disabled={saving}
          className="w-full bg-pink-500 hover:bg-pink-600"
          data-testid="button-save-settings"
        >
          <Save className="w-4 h-4 mr-2" />
          {saving ? "Đang lưu..." : "Lưu tất cả cài đặt"}
        </Button>
      </div>
    </div>
  );
}

// ============================================
// Frame Upload Form Component
// ============================================
function FrameUploadForm({
  adminKey,
  topics,
  editingFrame,
  onSuccess,
  onCancel,
}: {
  adminKey: string;
  topics: Topic[];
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

  useEffect(() => {
    if (editingFrame) {
      setFormData({
        name: editingFrame.name,
        layout: editingFrame.layout as LayoutId,
        category: editingFrame.category,
        image: null,
      });
      setPreview(editingFrame.imageUrl);
    }
  }, [editingFrame]);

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

  const filteredTopics = topics.filter(t => t.id !== "all");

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
              placeholder="VD: K-Pop Purple, HelloKitty..."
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
                <SelectItem value="1x2">1x2 (2 ảnh dọc)</SelectItem>
                <SelectItem value="1x3">1x3 (3 ảnh dọc)</SelectItem>
                <SelectItem value="1x4">1x4 (4 ảnh dọc)</SelectItem>
                <SelectItem value="2x2">2x2 (4 ảnh grid)</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Topic/Category Select */}
          <div>
            <Label>Danh mục / Topic</Label>
            <Select
              value={formData.category}
              onValueChange={(v) => setFormData({ ...formData, category: v })}
            >
              <SelectTrigger className="mt-1" data-testid="select-frame-category">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {filteredTopics.map((topic) => (
                  <SelectItem key={topic.id} value={topic.id}>
                    {topic.name}
                  </SelectItem>
                ))}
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
// Frame List Component (with Search, Filter, Featured, Batch)
// ============================================
function FrameList({
  frames,
  adminKey,
  filterLayout,
  filterTopic,
  onFilterLayoutChange,
  onFilterTopicChange,
  topics,
  onEdit,
  onRefresh,
}: {
  frames: OverlayFrame[];
  adminKey: string;
  filterLayout: string;
  filterTopic: string;
  onFilterLayoutChange: (v: string) => void;
  onFilterTopicChange: (v: string) => void;
  topics: Topic[];
  onEdit: (frame: OverlayFrame) => void;
  onRefresh: () => void;
}) {
  const { toast } = useToast();
  const [deleting, setDeleting] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [filterStatus, setFilterStatus] = useState("all");
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [batchLoading, setBatchLoading] = useState(false);
  const [batchTopicDialogOpen, setBatchTopicDialogOpen] = useState(false);
  const [batchTopicValue, setBatchTopicValue] = useState("");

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

  // Toggle featured status
  const handleToggleFeatured = async (frame: OverlayFrame) => {
    try {
      const res = await fetch(`/api/admin/frames/${frame.id}/toggle-featured`, {
        method: "PATCH",
        headers: { "x-admin-key": adminKey },
      });

      if (res.ok) {
        toast({ title: frame.isFeatured ? "Đã bỏ nổi bật" : "Đã đánh dấu nổi bật" });
        onRefresh();
      }
    } catch {
      toast({ title: "Lỗi", variant: "destructive" });
    }
  };

  // Toggle active status
  const handleToggleActive = async (frame: OverlayFrame) => {
    try {
      const res = await fetch(`/api/admin/frames/${frame.id}/toggle-active`, {
        method: "PATCH",
        headers: { "x-admin-key": adminKey },
      });

      if (res.ok) {
        const isActive = frame.isActive !== false;
        toast({ title: isActive ? "Đã ẩn frame" : "Đã hiện frame" });
        onRefresh();
      }
    } catch {
      toast({ title: "Lỗi", variant: "destructive" });
    }
  };

  // Selection handlers
  const handleSelectFrame = (id: string) => {
    setSelectedIds(prev => 
      prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]
    );
  };

  const handleSelectAll = () => {
    if (selectedIds.length === filteredFrames.length) {
      setSelectedIds([]);
    } else {
      setSelectedIds(filteredFrames.map(f => f.id));
    }
  };

  // Batch delete
  const handleBatchDelete = async () => {
    if (!confirm(`Xóa ${selectedIds.length} frame đã chọn?`)) return;

    setBatchLoading(true);
    try {
      const res = await fetch("/api/admin/frames/batch-delete", {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-admin-key": adminKey },
        body: JSON.stringify({ ids: selectedIds }),
      });

      if (res.ok) {
        const data = await res.json();
        toast({ title: `Đã xóa ${data.deletedCount} frame` });
        setSelectedIds([]);
        onRefresh();
      }
    } catch {
      toast({ title: "Lỗi", variant: "destructive" });
    } finally {
      setBatchLoading(false);
    }
  };

  // Batch update active
  const handleBatchToggleActive = async (isActive: boolean) => {
    setBatchLoading(true);
    try {
      const res = await fetch("/api/admin/frames/batch-update", {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-admin-key": adminKey },
        body: JSON.stringify({ ids: selectedIds, updates: { isActive } }),
      });

      if (res.ok) {
        toast({ title: isActive ? "Đã hiện các frame" : "Đã ẩn các frame" });
        setSelectedIds([]);
        onRefresh();
      }
    } catch {
      toast({ title: "Lỗi", variant: "destructive" });
    } finally {
      setBatchLoading(false);
    }
  };

  // Batch update topic
  const handleBatchUpdateTopic = async () => {
    if (!batchTopicValue) return;

    setBatchLoading(true);
    try {
      const res = await fetch("/api/admin/frames/batch-update", {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-admin-key": adminKey },
        body: JSON.stringify({ ids: selectedIds, updates: { category: batchTopicValue } }),
      });

      if (res.ok) {
        toast({ title: "Đã cập nhật danh mục" });
        setSelectedIds([]);
        setBatchTopicDialogOpen(false);
        onRefresh();
      }
    } catch {
      toast({ title: "Lỗi", variant: "destructive" });
    } finally {
      setBatchLoading(false);
    }
  };

  // Filter frames with search, layout, topic, and status
  const filteredFrames = useMemo(() => {
    return frames.filter((frame) => {
      const matchLayout = filterLayout === "all" || frame.layout === filterLayout;
      const matchTopic = filterTopic === "all" || frame.category === filterTopic;
      const matchSearch = !searchQuery || frame.name.toLowerCase().includes(searchQuery.toLowerCase());
      const isActive = frame.isActive !== false;
      const matchStatus = filterStatus === "all" || 
        (filterStatus === "active" && isActive) ||
        (filterStatus === "inactive" && !isActive);
      return matchLayout && matchTopic && matchSearch && matchStatus;
    });
  }, [frames, filterLayout, filterTopic, searchQuery, filterStatus]);

  const filteredTopics = topics.filter(t => t.id !== "all");

  return (
    <Card>
      <CardHeader className="space-y-4">
        <CardTitle className="flex items-center justify-between flex-wrap gap-2">
          <span>Danh sách Frame ({filteredFrames.length})</span>
        </CardTitle>
        
        {/* Search & Filters Bar */}
        <div className="flex flex-wrap gap-2">
          {/* Search Input */}
          <div className="relative flex-1 min-w-[200px]">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <Input
              placeholder="Tìm theo tên..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9"
              data-testid="input-search-frames"
            />
          </div>
          
          {/* Layout Filter */}
          <Select value={filterLayout} onValueChange={onFilterLayoutChange}>
            <SelectTrigger className="w-32" data-testid="filter-layout">
              <SelectValue placeholder="Layout" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Tất cả Layout</SelectItem>
              <SelectItem value="1x2">1x2</SelectItem>
              <SelectItem value="1x3">1x3</SelectItem>
              <SelectItem value="1x4">1x4</SelectItem>
              <SelectItem value="2x2">2x2</SelectItem>
            </SelectContent>
          </Select>
          
          {/* Topic Filter */}
          <Select value={filterTopic} onValueChange={onFilterTopicChange}>
            <SelectTrigger className="w-40" data-testid="filter-topic">
              <SelectValue placeholder="Danh mục" />
            </SelectTrigger>
            <SelectContent>
              {topics.map((topic) => (
                <SelectItem key={topic.id} value={topic.id}>
                  {topic.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          
          {/* Status Filter */}
          <Select value={filterStatus} onValueChange={setFilterStatus}>
            <SelectTrigger className="w-32" data-testid="filter-status">
              <SelectValue placeholder="Trạng thái" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Tất cả</SelectItem>
              <SelectItem value="active">Đang hiện</SelectItem>
              <SelectItem value="inactive">Đang ẩn</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Batch Action Bar */}
        {selectedIds.length > 0 && (
          <div className="flex items-center gap-2 p-3 bg-pink-50 rounded-lg border border-pink-200">
            <span className="text-sm font-medium text-pink-700">
              Đã chọn {selectedIds.length} frame
            </span>
            <div className="flex-1" />
            <Button
              size="sm"
              variant="outline"
              onClick={() => handleBatchToggleActive(true)}
              disabled={batchLoading}
              data-testid="button-batch-show"
            >
              <Power className="w-4 h-4 mr-1" /> Hiện
            </Button>
            <Button
              size="sm"
              variant="outline"
              onClick={() => handleBatchToggleActive(false)}
              disabled={batchLoading}
              data-testid="button-batch-hide"
            >
              <Power className="w-4 h-4 mr-1" /> Ẩn
            </Button>
            <Button
              size="sm"
              variant="outline"
              onClick={() => setBatchTopicDialogOpen(true)}
              disabled={batchLoading}
              data-testid="button-batch-topic"
            >
              <Tag className="w-4 h-4 mr-1" /> Gán Topic
            </Button>
            <Button
              size="sm"
              variant="destructive"
              onClick={handleBatchDelete}
              disabled={batchLoading}
              data-testid="button-batch-delete"
            >
              <Trash2 className="w-4 h-4 mr-1" /> Xóa
            </Button>
          </div>
        )}
      </CardHeader>
      <CardContent>
        {filteredFrames.length === 0 ? (
          <div className="py-12 text-center text-gray-500">
            <p>Không tìm thấy frame nào</p>
            <p className="text-sm mt-1">Thử thay đổi bộ lọc hoặc upload frame mới</p>
          </div>
        ) : (
          <>
            {/* Select All Checkbox */}
            <div className="flex items-center gap-2 mb-4">
              <Button
                size="sm"
                variant="outline"
                onClick={handleSelectAll}
                data-testid="button-select-all"
              >
                {selectedIds.length === filteredFrames.length ? (
                  <CheckSquare className="w-4 h-4 mr-1" />
                ) : (
                  <Square className="w-4 h-4 mr-1" />
                )}
                {selectedIds.length === filteredFrames.length ? "Bỏ chọn tất cả" : "Chọn tất cả"}
              </Button>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {filteredFrames.map((frame) => {
                const isSelected = selectedIds.includes(frame.id);
                const isActive = frame.isActive !== false;
                
                return (
                  <div
                    key={frame.id}
                    className={`border rounded-lg overflow-hidden bg-white hover-elevate relative ${
                      isSelected ? "ring-2 ring-pink-500" : ""
                    } ${!isActive ? "opacity-60" : ""}`}
                    data-testid={`frame-item-${frame.id}`}
                  >
                    {/* Selection Checkbox */}
                    <div 
                      className="absolute top-2 left-2 z-10 cursor-pointer"
                      onClick={() => handleSelectFrame(frame.id)}
                    >
                      <div className={`w-6 h-6 rounded border-2 flex items-center justify-center ${
                        isSelected ? "bg-pink-500 border-pink-500 text-white" : "bg-white/80 border-gray-300"
                      }`}>
                        {isSelected && <CheckSquare className="w-4 h-4" />}
                      </div>
                    </div>
                    
                    {/* Featured Badge */}
                    {frame.isFeatured && (
                      <div className="absolute top-2 left-10 z-10">
                        <Badge className="bg-yellow-400 text-yellow-900">
                          <Star className="w-3 h-3 mr-1" /> Nổi bật
                        </Badge>
                      </div>
                    )}

                    <div className="aspect-[3/4] bg-gray-100 relative">
                      <img
                        src={frame.imageUrl}
                        alt={frame.name}
                        className="w-full h-full object-contain"
                      />
                      <div className="absolute top-2 right-2 flex gap-1">
                        {/* Featured Toggle */}
                        <Button
                          size="icon"
                          variant="outline"
                          className={`w-8 h-8 ${frame.isFeatured ? "bg-yellow-100 text-yellow-600" : "bg-white/80"}`}
                          onClick={() => handleToggleFeatured(frame)}
                          title={frame.isFeatured ? "Bỏ nổi bật" : "Đánh dấu nổi bật"}
                          data-testid={`button-featured-${frame.id}`}
                        >
                          <Star className="w-4 h-4" />
                        </Button>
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
                      
                      {/* Active Toggle at bottom */}
                      <div className="absolute bottom-2 right-2">
                        <Button
                          size="sm"
                          variant={isActive ? "default" : "outline"}
                          className={`text-xs ${isActive ? "bg-green-500 hover:bg-green-600" : "bg-white/80"}`}
                          onClick={() => handleToggleActive(frame)}
                          data-testid={`button-active-${frame.id}`}
                        >
                          <Power className="w-3 h-3 mr-1" />
                          {isActive ? "Hiện" : "Ẩn"}
                        </Button>
                      </div>
                    </div>
                    <div className="p-3">
                      <p className="font-medium text-sm truncate">{frame.name}</p>
                      <div className="flex gap-1 mt-1 flex-wrap">
                        <Badge variant="secondary" className="text-xs">
                          {frame.layout}
                        </Badge>
                        <Badge variant="outline" className="text-xs">
                          {frame.topicName || frame.category}
                        </Badge>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </>
        )}
      </CardContent>

      {/* Batch Topic Dialog */}
      <Dialog open={batchTopicDialogOpen} onOpenChange={setBatchTopicDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Gán Danh mục cho {selectedIds.length} frame</DialogTitle>
          </DialogHeader>
          <div className="py-4">
            <Label>Chọn danh mục</Label>
            <Select value={batchTopicValue} onValueChange={setBatchTopicValue}>
              <SelectTrigger className="mt-2" data-testid="select-batch-topic">
                <SelectValue placeholder="Chọn danh mục..." />
              </SelectTrigger>
              <SelectContent>
                {filteredTopics.map((topic) => (
                  <SelectItem key={topic.id} value={topic.id}>
                    {topic.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setBatchTopicDialogOpen(false)}>
              Hủy
            </Button>
            <Button 
              onClick={handleBatchUpdateTopic} 
              disabled={!batchTopicValue || batchLoading}
              className="bg-pink-500"
              data-testid="button-confirm-batch-topic"
            >
              Xác nhận
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </Card>
  );
}

// ============================================
// Main Admin Dashboard Component
// ============================================
export default function AdminPage() {
  const [adminKey, setAdminKey] = useState<string | null>(null);
  const [frames, setFrames] = useState<OverlayFrame[]>([]);
  const [topics, setTopics] = useState<Topic[]>([]);
  const [editingFrame, setEditingFrame] = useState<OverlayFrame | null>(null);
  const [loading, setLoading] = useState(false);
  const [filterLayout, setFilterLayout] = useState("all");
  const [filterTopic, setFilterTopic] = useState("all");

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const [framesRes, topicsRes] = await Promise.all([
        fetch("/api/admin/frames"),
        fetch("/api/admin/topics"),
      ]);
      
      if (framesRes.ok) setFrames(await framesRes.json());
      if (topicsRes.ok) setTopics(await topicsRes.json());
    } catch (error) {
      console.error("Error fetching data:", error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (adminKey) {
      fetchData();
    }
  }, [adminKey, fetchData]);

  const handleLogout = () => {
    setAdminKey(null);
    setFrames([]);
    setTopics([]);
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
              <p className="text-xs text-gray-500">Quản lý Frame, Danh mục & Cài đặt</p>
            </div>
          </div>
          <Button variant="outline" onClick={handleLogout} data-testid="button-logout">
            <LogOut className="w-4 h-4 mr-1" /> Đăng xuất
          </Button>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 py-8">
        <Tabs defaultValue="frames" className="space-y-6">
          <TabsList>
            <TabsTrigger value="frames" data-testid="tab-frames">Quản lý Frame</TabsTrigger>
            <TabsTrigger value="topics" data-testid="tab-topics">Quản lý Danh mục</TabsTrigger>
            <TabsTrigger value="settings" data-testid="tab-settings">Cài đặt Website</TabsTrigger>
          </TabsList>

          {/* Frames Tab */}
          <TabsContent value="frames">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Upload Form */}
              <div className="lg:col-span-1">
                <FrameUploadForm
                  adminKey={adminKey}
                  topics={topics}
                  editingFrame={editingFrame}
                  onSuccess={() => {
                    fetchData();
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
                    filterLayout={filterLayout}
                    filterTopic={filterTopic}
                    onFilterLayoutChange={setFilterLayout}
                    onFilterTopicChange={setFilterTopic}
                    topics={topics}
                    onEdit={setEditingFrame}
                    onRefresh={fetchData}
                  />
                )}
              </div>
            </div>
          </TabsContent>

          {/* Topics Tab */}
          <TabsContent value="topics">
            <div className="max-w-xl">
              <TopicManager
                adminKey={adminKey}
                topics={topics}
                onRefresh={fetchData}
              />
            </div>
          </TabsContent>

          {/* Settings Tab */}
          <TabsContent value="settings">
            <SettingsManager adminKey={adminKey} />
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
}
