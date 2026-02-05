import { useState } from "react";
import { Trash2, Edit, Save, X, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import type { Topic } from "@shared/schema";

interface TopicManagerProps {
  adminKey: string;
  topics: Topic[];
  onRefresh: () => void;
}

export function TopicManager({ adminKey, topics, onRefresh }: TopicManagerProps) {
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
      toast({ title: "Lỗi", description: "Không thể cập nhật danh mục", variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Bạn có chắc muốn xóa danh mục này?")) return;
    
    try {
      const res = await fetch(`/api/admin/topics/${id}`, {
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
      toast({ title: "Lỗi", description: "Không thể xóa danh mục", variant: "destructive" });
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Plus className="w-5 h-5" />
          Quản lý Danh Mục
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex gap-2">
          <Input
            value={newTopicName}
            onChange={(e) => setNewTopicName(e.target.value)}
            placeholder="Tên danh mục mới..."
            data-testid="input-new-topic"
          />
          <Button onClick={handleCreate} disabled={loading || !newTopicName.trim()} data-testid="button-create-topic">
            <Plus className="w-4 h-4 mr-1" />
            Thêm
          </Button>
        </div>

        <div className="space-y-2">
          {topics.map((topic) => (
            <div key={topic.id} className="flex items-center gap-2 p-2 rounded border">
              {editingTopic?.id === topic.id ? (
                <>
                  <Input
                    value={editingTopic.name}
                    onChange={(e) => setEditingTopic({ ...editingTopic, name: e.target.value })}
                    className="flex-1"
                    data-testid={`input-edit-topic-${topic.id}`}
                  />
                  <Button size="icon" variant="ghost" onClick={handleUpdate} disabled={loading}>
                    <Save className="w-4 h-4 text-green-500" />
                  </Button>
                  <Button size="icon" variant="ghost" onClick={() => setEditingTopic(null)}>
                    <X className="w-4 h-4 text-gray-500" />
                  </Button>
                </>
              ) : (
                <>
                  <Badge className="bg-pink-100 text-pink-700">{topic.name}</Badge>
                  <span className="flex-1 text-sm text-gray-500">ID: {topic.id}</span>
                  <Button size="icon" variant="ghost" onClick={() => setEditingTopic(topic)} data-testid={`button-edit-topic-${topic.id}`}>
                    <Edit className="w-4 h-4 text-blue-500" />
                  </Button>
                  <Button size="icon" variant="ghost" onClick={() => handleDelete(topic.id)} data-testid={`button-delete-topic-${topic.id}`}>
                    <Trash2 className="w-4 h-4 text-red-500" />
                  </Button>
                </>
              )}
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
