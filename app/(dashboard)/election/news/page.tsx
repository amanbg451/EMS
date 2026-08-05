"use client";

import { useState, useEffect } from "react";
import {
  Plus,
  Pencil,
  Trash2,
  Search,
  RefreshCw,
  ChevronLeft,
  ChevronRight,
  Eye,
  EyeOff,
  Calendar,
  Tag,
  Filter,
  X,
  TrendingUp,
  FileText,
  Clock,
  Star,
  Zap,
  Image,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { clientsAPI, newsAPI } from "@/app/services/api";

// ============================================
// 📋 TYPE DEFINITIONS
// ============================================

interface Client {
  id: string;
  client_name: string;
  client_code: string;
}

interface News {
  id: string;
  client_id: string;
  client_name: string;
  client_code: string;
  title: string;
  slug: string;
  summary: string;
  content: string;
  category: string;
  tags: string;
  featured_image: string;
  image_alt_text: string;
  source: string;
  source_url: string;
  author: string;
  status: "DRAFT" | "PUBLISHED" | "ARCHIVED";
  published_at: string;
  is_featured: boolean;
  is_breaking: boolean;
  meta_title: string;
  meta_description: string;
  meta_keywords: string;
  is_active: boolean;
  view_count: number;
  share_count: number;
  created_by: string;
  created_at: string;
  updated_at: string;
}

interface Stats {
  total_news: number;
  draft_count: number;
  published_count: number;
  archived_count: number;
  featured_count: number;
  breaking_count: number;
  total_views: number;
  average_views: number;
}

// ============================================
// 🖥️ MAIN COMPONENT
// ============================================

export default function NewsManagement() {
  // ========== STATE ==========
  const [news, setNews] = useState<News[]>([]);
  const [clients, setClients] = useState<Client[]>([]);
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedClientId, setSelectedClientId] = useState<string>("");
  const [selectedStatus, setSelectedStatus] = useState<string>("");

  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const [totalItems, setTotalItems] = useState(0);
  const itemsPerPage = 10;

  // Dialog states
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [editingNews, setEditingNews] = useState<News | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  // Form data
  const [formData, setFormData] = useState({
    title: "",
    summary: "",
    content: "",
    category: "",
    tags: "",
    featured_image: "",
    image_alt_text: "",
    source: "",
    source_url: "",
    author: "",
    status: "DRAFT",
    published_at: "",
    is_featured: false,
    is_breaking: false,
    meta_title: "",
    meta_description: "",
    meta_keywords: "",
    is_active: true,
    client_id: "",
  });

  const [formErrors, setFormErrors] = useState<Record<string, string>>({});

  // ========== API CALLS ==========

  const fetchClients = async () => {
    try {
      const response = await clientsAPI.getAll(0, 100);
      setClients(response.items || []);
      if (response.items?.length > 0 && !selectedClientId) {
        setSelectedClientId(response.items[0].id);
      }
    } catch (error) {
      console.error("Error fetching clients:", error);
    }
  };

  const fetchStats = async () => {
    try {
      const response = await newsAPI.getStats();
      setStats(response);
    } catch (error) {
      console.error("Error fetching stats:", error);
    }
  };

  const fetchNews = async () => {
    try {
      setLoading(true);
      const params: any = {
        skip: (currentPage - 1) * itemsPerPage,
        limit: itemsPerPage,
        is_active: true,
      };

      if (selectedClientId) params.client_id = selectedClientId;
      if (selectedStatus) params.status = selectedStatus;
      if (searchTerm) params.search = searchTerm;

      const response = await newsAPI.getAll(params);
      setNews(response || []);
      setTotalItems(response?.length || 0);
    } catch (error) {
      console.error("Error fetching news:", error);
      setNews([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchClients();
    fetchStats();
  }, []);

  useEffect(() => {
    fetchNews();
  }, [selectedClientId, selectedStatus, currentPage, searchTerm]);

  // ========== CRUD OPERATIONS ==========

  const validateForm = () => {
    const errors: Record<string, string> = {};
    if (!formData.title.trim()) errors.title = "Title is required";
    if (!formData.client_id) errors.client_id = "Please select a client";
    if (!formData.status) errors.status = "Status is required";
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async () => {
    if (!validateForm()) return;

    try {
      const data = {
        ...formData,
        slug: formData.title.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
      };

      if (editingNews) {
        await newsAPI.update(editingNews.id, data);
      } else {
        await newsAPI.create(data);
      }
      await fetchNews();
      await fetchStats();
      closeDialog();
    } catch (error) {
      console.error("Error saving news:", error);
    }
  };

  const handleDelete = async () => {
    if (!deletingId) return;
    try {
      await newsAPI.delete(deletingId);
      await fetchNews();
      await fetchStats();
      setIsDeleteDialogOpen(false);
      setDeletingId(null);
    } catch (error) {
      console.error("Error deleting news:", error);
    }
  };

  // ========== DIALOG HANDLERS ==========

  const openCreateDialog = () => {
    setEditingNews(null);
    setFormData({
      title: "",
      summary: "",
      content: "",
      category: "",
      tags: "",
      featured_image: "",
      image_alt_text: "",
      source: "",
      source_url: "",
      author: "",
      status: "DRAFT",
      published_at: "",
      is_featured: false,
      is_breaking: false,
      meta_title: "",
      meta_description: "",
      meta_keywords: "",
      is_active: true,
      client_id: selectedClientId || "",
    });
    setFormErrors({});
    setIsDialogOpen(true);
  };

  const openEditDialog = (newsItem: News) => {
    setEditingNews(newsItem);
    setFormData({
      title: newsItem.title,
      summary: newsItem.summary || "",
      content: newsItem.content || "",
      category: newsItem.category || "",
      tags: newsItem.tags || "",
      featured_image: newsItem.featured_image || "",
      image_alt_text: newsItem.image_alt_text || "",
      source: newsItem.source || "",
      source_url: newsItem.source_url || "",
      author: newsItem.author || "",
      status: newsItem.status,
      published_at: newsItem.published_at?.split("T")[0] || "",
      is_featured: newsItem.is_featured || false,
      is_breaking: newsItem.is_breaking || false,
      meta_title: newsItem.meta_title || "",
      meta_description: newsItem.meta_description || "",
      meta_keywords: newsItem.meta_keywords || "",
      is_active: newsItem.is_active,
      client_id: newsItem.client_id,
    });
    setFormErrors({});
    setIsDialogOpen(true);
  };

  const closeDialog = () => {
    setIsDialogOpen(false);
    setEditingNews(null);
    setFormData({
      title: "",
      summary: "",
      content: "",
      category: "",
      tags: "",
      featured_image: "",
      image_alt_text: "",
      source: "",
      source_url: "",
      author: "",
      status: "DRAFT",
      published_at: "",
      is_featured: false,
      is_breaking: false,
      meta_title: "",
      meta_description: "",
      meta_keywords: "",
      is_active: true,
      client_id: "",
    });
    setFormErrors({});
  };

  const openDeleteDialog = (id: string) => {
    setDeletingId(id);
    setIsDeleteDialogOpen(true);
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "PUBLISHED":
        return (
          <Badge className="bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400">
            Published
          </Badge>
        );
      case "DRAFT":
        return (
          <Badge className="bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-400">
            Draft
          </Badge>
        );
      case "ARCHIVED":
        return (
          <Badge className="bg-slate-100 text-slate-800 dark:bg-slate-800 dark:text-slate-400">
            Archived
          </Badge>
        );
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  // ========== FILTERING & PAGINATION ==========

  const filteredNews = news;
  const totalPages = Math.ceil(totalItems / itemsPerPage);

  // ========== RENDER ==========

  return (
    <div className="space-y-6">
      {/* ===== PAGE HEADER ===== */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white tracking-tight">
            News Management
          </h1>
          <p className="text-slate-500 dark:text-slate-400 mt-1">
            Manage news articles for all clients
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button onClick={openCreateDialog} className="h-10">
            <Plus className="h-4 w-4 mr-2" />
            Add News
          </Button>
          <Button
            variant="outline"
            onClick={() => {
              fetchNews();
              fetchStats();
            }}
            className="h-10"
          >
            <RefreshCw className="h-4 w-4 mr-2" />
            Refresh
          </Button>
        </div>
      </div>

      {/* ===== STATS CARDS ===== */}
      {stats && (
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-3">
          <Card className="border-0 shadow-sm">
            <CardContent className="p-4 text-center">
              <p className="text-2xl font-bold text-blue-600">
                {stats.total_news}
              </p>
              <p className="text-xs text-slate-500">Total</p>
            </CardContent>
          </Card>
          <Card className="border-0 shadow-sm">
            <CardContent className="p-4 text-center">
              <p className="text-2xl font-bold text-green-600">
                {stats.published_count}
              </p>
              <p className="text-xs text-slate-500">Published</p>
            </CardContent>
          </Card>
          <Card className="border-0 shadow-sm">
            <CardContent className="p-4 text-center">
              <p className="text-2xl font-bold text-amber-600">
                {stats.draft_count}
              </p>
              <p className="text-xs text-slate-500">Drafts</p>
            </CardContent>
          </Card>
          <Card className="border-0 shadow-sm">
            <CardContent className="p-4 text-center">
              <p className="text-2xl font-bold text-purple-600">
                {stats.featured_count}
              </p>
              <p className="text-xs text-slate-500">Featured</p>
            </CardContent>
          </Card>
          <Card className="border-0 shadow-sm">
            <CardContent className="p-4 text-center">
              <p className="text-2xl font-bold text-red-600">
                {stats.breaking_count}
              </p>
              <p className="text-xs text-slate-500">Breaking</p>
            </CardContent>
          </Card>
          <Card className="border-0 shadow-sm">
            <CardContent className="p-4 text-center">
              <p className="text-2xl font-bold text-slate-600">
                {stats.total_views || 0}
              </p>
              <p className="text-xs text-slate-500">Total Views</p>
            </CardContent>
          </Card>
        </div>
      )}

      {/* ===== FILTERS ===== */}
      <Card className="border-0 shadow-sm">
        <CardContent className="p-4">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex-1">
              <Label htmlFor="client" className="text-sm font-medium">
                Client
              </Label>
              <Select
                value={selectedClientId || ""}
                onValueChange={(value: string | null) => {
                  if (value) {
                    setSelectedClientId(value);
                    setCurrentPage(1);
                  }
                }}
              >
                <SelectTrigger className="h-10 mt-1">
                  <SelectValue placeholder="All Clients" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="">All Clients</SelectItem>
                  {clients.map((client) => (
                    <SelectItem key={client.id} value={client.id}>
                      {client.client_name} ({client.client_code})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label htmlFor="status" className="text-sm font-medium">
                Status
              </Label>
              <Select
                value={selectedStatus}
                onValueChange={(value) => {
                  setSelectedStatus(value ?? "");
                  setCurrentPage(1);
                }}
              >
                <SelectTrigger className="h-10 mt-1 w-full sm:w-40">
                  <SelectValue placeholder="All Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="">All Status</SelectItem>
                  <SelectItem value="DRAFT">Draft</SelectItem>
                  <SelectItem value="PUBLISHED">Published</SelectItem>
                  <SelectItem value="ARCHIVED">Archived</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="flex-1">
              <Label htmlFor="search" className="text-sm font-medium">
                Search
              </Label>
              <div className="relative mt-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                <Input
                  id="search"
                  placeholder="Search by title..."
                  value={searchTerm}
                  onChange={(e) => {
                    setSearchTerm(e.target.value);
                    setCurrentPage(1);
                  }}
                  className="pl-9 h-10"
                />
              </div>
            </div>
            {(selectedClientId || selectedStatus || searchTerm) && (
              <div className="flex items-end">
                <Button
                  variant="ghost"
                  onClick={() => {
                    setSelectedClientId("");
                    setSelectedStatus("");
                    setSearchTerm("");
                    setCurrentPage(1);
                  }}
                  className="h-10"
                >
                  <X className="h-4 w-4 mr-2" />
                  Clear Filters
                </Button>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* ===== TABLE ===== */}
      <Card className="border-0 shadow-sm">
        <CardContent className="p-0 overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-16">#</TableHead>
                <TableHead>Title</TableHead>
                <TableHead>Client</TableHead>
                <TableHead>Category</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Views</TableHead>
                <TableHead>Featured</TableHead>
                <TableHead>Published</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                <TableRow>
                  <TableCell
                    colSpan={9}
                    className="text-center py-8 text-slate-500"
                  >
                    Loading...
                  </TableCell>
                </TableRow>
              ) : filteredNews.length === 0 ? (
                <TableRow>
                  <TableCell
                    colSpan={9}
                    className="text-center py-8 text-slate-500"
                  >
                    No news found. Click "Add News" to create one.
                  </TableCell>
                </TableRow>
              ) : (
                filteredNews.map((item, index) => (
                  <TableRow key={item.id}>
                    <TableCell>
                      {(currentPage - 1) * itemsPerPage + index + 1}
                    </TableCell>
                    <TableCell className="font-medium max-w-[200px] truncate">
                      {item.title}
                    </TableCell>
                    <TableCell>{item.client_name || "-"}</TableCell>
                    <TableCell>
                      {item.category ? (
                        <Badge variant="outline">{item.category}</Badge>
                      ) : (
                        "-"
                      )}
                    </TableCell>
                    <TableCell>{getStatusBadge(item.status)}</TableCell>
                    <TableCell>{item.view_count || 0}</TableCell>
                    <TableCell>
                      {item.is_featured ? (
                        <Star className="h-4 w-4 text-yellow-500" />
                      ) : (
                        <span className="text-slate-300">-</span>
                      )}
                    </TableCell>
                    <TableCell>
                      {item.published_at
                        ? new Date(item.published_at).toLocaleDateString()
                        : "-"}
                    </TableCell>
                    <TableCell className="text-right">
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => openEditDialog(item)}
                        className="h-8 w-8 text-blue-600 hover:text-blue-700 hover:bg-blue-50"
                      >
                        <Pencil className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => openDeleteDialog(item.id)}
                        className="h-8 w-8 text-red-600 hover:text-red-700 hover:bg-red-50"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* ===== PAGINATION ===== */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between">
          <p className="text-sm text-slate-500">
            Showing {(currentPage - 1) * itemsPerPage + 1} to{" "}
            {Math.min(currentPage * itemsPerPage, totalItems)} of {totalItems}{" "}
            entries
          </p>
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              disabled={currentPage === 1}
            >
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              disabled={currentPage === totalPages}
            >
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
      )}

      {/* ===== ADD/EDIT DIALOG ===== */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="sm:max-w-[600px] max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editingNews ? "Edit News" : "Add News"}</DialogTitle>
            <DialogDescription>
              {editingNews
                ? "Update the news article details below."
                : "Fill in the details to create a new news article."}
            </DialogDescription>
          </DialogHeader>
          <Tabs defaultValue="basic" className="w-full">
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="basic">Basic</TabsTrigger>
              <TabsTrigger value="content">Content</TabsTrigger>
              <TabsTrigger value="meta">Meta</TabsTrigger>
            </TabsList>

            {/* Basic Tab */}
            <TabsContent value="basic" className="space-y-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="client_id">Client *</Label>
                <Select
                  value={formData.client_id || ""}
                  onValueChange={(value) => {
                    setFormData({ ...formData, client_id: value ?? "" });
                    if (formErrors.client_id) {
                      setFormErrors({ ...formErrors, client_id: "" });
                    }
                  }}
                >
                  <SelectTrigger
                    className={formErrors.client_id ? "border-red-500" : ""}
                  >
                    <SelectValue placeholder="Select a client" />
                  </SelectTrigger>
                  <SelectContent>
                    {clients.map((client) => (
                      <SelectItem key={client.id} value={client.id}>
                        {client.client_name} ({client.client_code})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {formErrors.client_id && (
                  <p className="text-sm text-red-500">{formErrors.client_id}</p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="title">Title *</Label>
                <Input
                  id="title"
                  placeholder="Enter news title..."
                  value={formData.title}
                  onChange={(e) =>
                    setFormData({ ...formData, title: e.target.value })
                  }
                  className={formErrors.title ? "border-red-500" : ""}
                />
                {formErrors.title && (
                  <p className="text-sm text-red-500">{formErrors.title}</p>
                )}
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="category">Category</Label>
                  <Input
                    id="category"
                    placeholder="e.g., Politics, Health"
                    value={formData.category}
                    onChange={(e) =>
                      setFormData({ ...formData, category: e.target.value })
                    }
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="status">Status *</Label>
                  <Select
                    value={formData.status}
                    onValueChange={(value) => {
                      setFormData({ ...formData, status: value ?? "" });
                      if (formErrors.status) {
                        setFormErrors({ ...formErrors, status: "" });
                      }
                    }}
                  >
                    <SelectTrigger
                      className={formErrors.status ? "border-red-500" : ""}
                    >
                      <SelectValue placeholder="Select status" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="DRAFT">Draft</SelectItem>
                      <SelectItem value="PUBLISHED">Published</SelectItem>
                      <SelectItem value="ARCHIVED">Archived</SelectItem>
                    </SelectContent>
                  </Select>
                  {formErrors.status && (
                    <p className="text-sm text-red-500">{formErrors.status}</p>
                  )}
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="author">Author</Label>
                <Input
                  id="author"
                  placeholder="Author name..."
                  value={formData.author}
                  onChange={(e) =>
                    setFormData({ ...formData, author: e.target.value })
                  }
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="tags">Tags</Label>
                <Input
                  id="tags"
                  placeholder="e.g., election, development"
                  value={formData.tags}
                  onChange={(e) =>
                    setFormData({ ...formData, tags: e.target.value })
                  }
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="is_featured"
                    checked={formData.is_featured}
                    onCheckedChange={(checked) =>
                      setFormData({
                        ...formData,
                        is_featured: checked as boolean,
                      })
                    }
                  />
                  <Label htmlFor="is_featured" className="cursor-pointer">
                    Featured
                  </Label>
                </div>
                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="is_breaking"
                    checked={formData.is_breaking}
                    onCheckedChange={(checked) =>
                      setFormData({
                        ...formData,
                        is_breaking: checked as boolean,
                      })
                    }
                  />
                  <Label htmlFor="is_breaking" className="cursor-pointer">
                    Breaking News
                  </Label>
                </div>
              </div>
            </TabsContent>

            {/* Content Tab */}
            <TabsContent value="content" className="space-y-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="summary">Summary</Label>
                <Textarea
                  id="summary"
                  placeholder="Brief summary of the news..."
                  value={formData.summary}
                  onChange={(e) =>
                    setFormData({ ...formData, summary: e.target.value })
                  }
                  rows={3}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="content">Full Content</Label>
                <Textarea
                  id="content"
                  placeholder="Full news content..."
                  value={formData.content}
                  onChange={(e) =>
                    setFormData({ ...formData, content: e.target.value })
                  }
                  rows={5}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="featured_image">Featured Image URL</Label>
                <Input
                  id="featured_image"
                  placeholder="https://example.com/image.jpg"
                  value={formData.featured_image}
                  onChange={(e) =>
                    setFormData({ ...formData, featured_image: e.target.value })
                  }
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="image_alt_text">Image Alt Text</Label>
                <Input
                  id="image_alt_text"
                  placeholder="Description of the image..."
                  value={formData.image_alt_text}
                  onChange={(e) =>
                    setFormData({ ...formData, image_alt_text: e.target.value })
                  }
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="source">Source</Label>
                  <Input
                    id="source"
                    placeholder="Source name..."
                    value={formData.source}
                    onChange={(e) =>
                      setFormData({ ...formData, source: e.target.value })
                    }
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="source_url">Source URL</Label>
                  <Input
                    id="source_url"
                    placeholder="https://source.com"
                    value={formData.source_url}
                    onChange={(e) =>
                      setFormData({ ...formData, source_url: e.target.value })
                    }
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="published_at">Published Date</Label>
                <Input
                  id="published_at"
                  type="date"
                  value={formData.published_at}
                  onChange={(e) =>
                    setFormData({ ...formData, published_at: e.target.value })
                  }
                />
              </div>
            </TabsContent>

            {/* Meta Tab */}
            <TabsContent value="meta" className="space-y-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="meta_title">Meta Title</Label>
                <Input
                  id="meta_title"
                  placeholder="SEO title..."
                  value={formData.meta_title}
                  onChange={(e) =>
                    setFormData({ ...formData, meta_title: e.target.value })
                  }
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="meta_description">Meta Description</Label>
                <Textarea
                  id="meta_description"
                  placeholder="SEO description..."
                  value={formData.meta_description}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      meta_description: e.target.value,
                    })
                  }
                  rows={2}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="meta_keywords">Meta Keywords</Label>
                <Input
                  id="meta_keywords"
                  placeholder="keyword1, keyword2, keyword3"
                  value={formData.meta_keywords}
                  onChange={(e) =>
                    setFormData({ ...formData, meta_keywords: e.target.value })
                  }
                />
              </div>
            </TabsContent>
          </Tabs>

          <DialogFooter>
            <Button variant="outline" onClick={closeDialog}>
              Cancel
            </Button>
            <Button onClick={handleSubmit}>
              {editingNews ? "Update" : "Create"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* ===== DELETE DIALOG ===== */}
      <Dialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>Delete News</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete this news article?
              <br />
              <span className="text-yellow-600 font-medium mt-2 block">
                ℹ️ This action can be undone (soft delete).
              </span>
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setIsDeleteDialogOpen(false)}
            >
              Cancel
            </Button>
            <Button variant="destructive" onClick={handleDelete}>
              Delete
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
