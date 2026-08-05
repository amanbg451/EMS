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
  Globe,
  MessageCircle,
  Eye,
  EyeOff,
  X,
  Share2,
  Link,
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
import { clientsAPI, socialMediaAPI } from "@/app/services/api";

// ============================================
// 📋 TYPE DEFINITIONS
// ============================================

interface Client {
  id: string;
  client_name: string;
  client_code: string;
}

interface SocialMedia {
  id: string;
  client_id: string;
  client_name: string;
  client_code: string;
  facebook: string;
  twitter: string;
  instagram: string;
  youtube: string;
  linkedin: string;
  whatsapp: string;
  website: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

interface Stats {
  total_clients: number;
  clients_with_social_media: number;
  coverage_percentage: number;
  platform_counts: {
    facebook: number;
    twitter: number;
    instagram: number;
    youtube: number;
    linkedin: number;
    whatsapp: number;
    website: number;
  };
}

// Platform icon colors
const platformColors: Record<string, string> = {
  facebook: "text-[#1877F2]",
  twitter: "text-[#1DA1F2]",
  instagram: "text-[#E4405F]",
  youtube: "text-[#FF0000]",
  linkedin: "text-[#0A66C2]",
  whatsapp: "text-green-600",
  website: "text-blue-600",
};

const platformLabels: Record<string, string> = {
  facebook: "Facebook",
  twitter: "Twitter",
  instagram: "Instagram",
  youtube: "YouTube",
  linkedin: "LinkedIn",
  whatsapp: "WhatsApp",
  website: "Website",
};

// ============================================
// 🖥️ MAIN COMPONENT
// ============================================

export default function SocialMediaManagement() {
  // ========== STATE ==========
  const [records, setRecords] = useState<SocialMedia[]>([]);
  const [clients, setClients] = useState<Client[]>([]);
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedClientId, setSelectedClientId] = useState<string>("");

  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const [totalItems, setTotalItems] = useState(0);
  const itemsPerPage = 10;

  // Dialog states
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [editingRecord, setEditingRecord] = useState<SocialMedia | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  // Form data
  const [formData, setFormData] = useState({
    client_id: "",
    facebook: "",
    twitter: "",
    instagram: "",
    youtube: "",
    linkedin: "",
    whatsapp: "",
    website: "",
    is_active: true,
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
      const response = await socialMediaAPI.getStats();
      setStats(response);
    } catch (error) {
      console.error("Error fetching stats:", error);
    }
  };

  const fetchRecords = async () => {
    try {
      setLoading(true);
      const params: any = {
        skip: (currentPage - 1) * itemsPerPage,
        limit: itemsPerPage,
        is_active: true,
      };

      if (selectedClientId) params.client_id = selectedClientId;
      if (searchTerm) params.client_code = searchTerm;

      const response = await socialMediaAPI.getAll(params);
      setRecords(response || []);
      setTotalItems(response?.length || 0);
    } catch (error) {
      console.error("Error fetching social media:", error);
      setRecords([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchClients();
    fetchStats();
  }, []);

  useEffect(() => {
    fetchRecords();
  }, [selectedClientId, currentPage, searchTerm]);

  // ========== CRUD OPERATIONS ==========

  const validateForm = () => {
    const errors: Record<string, string> = {};
    if (!formData.client_id) errors.client_id = "Please select a client";
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async () => {
    if (!validateForm()) return;

    try {
      if (editingRecord) {
        await socialMediaAPI.update(editingRecord.id, formData);
      } else {
        await socialMediaAPI.create(formData);
      }
      await fetchRecords();
      await fetchStats();
      closeDialog();
    } catch (error) {
      console.error("Error saving social media:", error);
    }
  };

  const handleDelete = async () => {
    if (!deletingId) return;
    try {
      await socialMediaAPI.delete(deletingId);
      await fetchRecords();
      await fetchStats();
      setIsDeleteDialogOpen(false);
      setDeletingId(null);
    } catch (error) {
      console.error("Error deleting social media:", error);
    }
  };

  // ========== DIALOG HANDLERS ==========

  const openCreateDialog = () => {
    setEditingRecord(null);
    setFormData({
      client_id: selectedClientId || "",
      facebook: "",
      twitter: "",
      instagram: "",
      youtube: "",
      linkedin: "",
      whatsapp: "",
      website: "",
      is_active: true,
    });
    setFormErrors({});
    setIsDialogOpen(true);
  };

  const openEditDialog = (record: SocialMedia) => {
    setEditingRecord(record);
    setFormData({
      client_id: record.client_id,
      facebook: record.facebook || "",
      twitter: record.twitter || "",
      instagram: record.instagram || "",
      youtube: record.youtube || "",
      linkedin: record.linkedin || "",
      whatsapp: record.whatsapp || "",
      website: record.website || "",
      is_active: record.is_active,
    });
    setFormErrors({});
    setIsDialogOpen(true);
  };

  const closeDialog = () => {
    setIsDialogOpen(false);
    setEditingRecord(null);
    setFormData({
      client_id: "",
      facebook: "",
      twitter: "",
      instagram: "",
      youtube: "",
      linkedin: "",
      whatsapp: "",
      website: "",
      is_active: true,
    });
    setFormErrors({});
  };

  const openDeleteDialog = (id: string) => {
    setDeletingId(id);
    setIsDeleteDialogOpen(true);
  };

  // ========== FILTERING & PAGINATION ==========

  const filteredRecords = records;
  const totalPages = Math.ceil(totalItems / itemsPerPage);

  // ========== RENDER ==========

  return (
    <div className="space-y-6">
      {/* ===== PAGE HEADER ===== */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white tracking-tight">
            Social Media
          </h1>
          <p className="text-slate-500 dark:text-slate-400 mt-1">
            Manage social media links for all clients
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button onClick={openCreateDialog} className="h-10">
            <Plus className="h-4 w-4 mr-2" />
            Add Social Media
          </Button>
          <Button variant="outline" onClick={() => { fetchRecords(); fetchStats(); }} className="h-10">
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
              <p className="text-2xl font-bold text-blue-600">{stats.total_clients}</p>
              <p className="text-xs text-slate-500">Total Clients</p>
            </CardContent>
          </Card>
          <Card className="border-0 shadow-sm">
            <CardContent className="p-4 text-center">
              <p className="text-2xl font-bold text-green-600">{stats.clients_with_social_media}</p>
              <p className="text-xs text-slate-500">With Social Media</p>
            </CardContent>
          </Card>
          <Card className="border-0 shadow-sm">
            <CardContent className="p-4 text-center">
              <p className="text-2xl font-bold text-purple-600">{stats.coverage_percentage}%</p>
              <p className="text-xs text-slate-500">Coverage</p>
            </CardContent>
          </Card>
          <Card className="border-0 shadow-sm">
            <CardContent className="p-4 text-center">
              <p className="text-2xl font-bold text-[#1877F2]">{stats.platform_counts?.facebook || 0}</p>
              <p className="text-xs text-slate-500">Facebook</p>
            </CardContent>
          </Card>
          <Card className="border-0 shadow-sm">
            <CardContent className="p-4 text-center">
              <p className="text-2xl font-bold text-[#1DA1F2]">{stats.platform_counts?.twitter || 0}</p>
              <p className="text-xs text-slate-500">Twitter</p>
            </CardContent>
          </Card>
          <Card className="border-0 shadow-sm">
            <CardContent className="p-4 text-center">
              <p className="text-2xl font-bold text-[#E4405F]">{stats.platform_counts?.instagram || 0}</p>
              <p className="text-xs text-slate-500">Instagram</p>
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
            <div className="flex-1">
              <Label htmlFor="search" className="text-sm font-medium">
                Search
              </Label>
              <div className="relative mt-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                <Input
                  id="search"
                  placeholder="Search by client code..."
                  value={searchTerm}
                  onChange={(e) => {
                    setSearchTerm(e.target.value);
                    setCurrentPage(1);
                  }}
                  className="pl-9 h-10"
                />
              </div>
            </div>
            {(selectedClientId || searchTerm) && (
              <div className="flex items-end">
                <Button
                  variant="ghost"
                  onClick={() => {
                    setSelectedClientId("");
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
                <TableHead>Client</TableHead>
                <TableHead>Facebook</TableHead>
                <TableHead>Twitter</TableHead>
                <TableHead>Instagram</TableHead>
                <TableHead>YouTube</TableHead>
                <TableHead>LinkedIn</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                <TableRow>
                  <TableCell colSpan={9} className="text-center py-8 text-slate-500">
                    Loading...
                  </TableCell>
                </TableRow>
              ) : filteredRecords.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={9} className="text-center py-8 text-slate-500">
                    No social media records found. Click "Add Social Media" to create one.
                  </TableCell>
                </TableRow>
              ) : (
                filteredRecords.map((record, index) => (
                  <TableRow key={record.id}>
                    <TableCell>
                      {(currentPage - 1) * itemsPerPage + index + 1}
                    </TableCell>
                    <TableCell className="font-medium">
                      <div>
                        <p>{record.client_name || "N/A"}</p>
                        <p className="text-xs text-slate-400">{record.client_code}</p>
                      </div>
                    </TableCell>
                    <TableCell>
                      {record.facebook ? (
                        <a href={record.facebook} target="_blank" rel="noopener noreferrer" className="text-[#1877F2] hover:underline">
                          <Share2 className="h-5 w-5" />
                        </a>
                      ) : (
                        <span className="text-slate-300">-</span>
                      )}
                    </TableCell>
                    <TableCell>
                      {record.twitter ? (
                        <a href={record.twitter} target="_blank" rel="noopener noreferrer" className="text-[#1DA1F2] hover:underline">
                          <Share2 className="h-5 w-5" />
                        </a>
                      ) : (
                        <span className="text-slate-300">-</span>
                      )}
                    </TableCell>
                    <TableCell>
                      {record.instagram ? (
                        <a href={record.instagram} target="_blank" rel="noopener noreferrer" className="text-[#E4405F] hover:underline">
                          <Share2 className="h-5 w-5" />
                        </a>
                      ) : (
                        <span className="text-slate-300">-</span>
                      )}
                    </TableCell>
                    <TableCell>
                      {record.youtube ? (
                        <a href={record.youtube} target="_blank" rel="noopener noreferrer" className="text-[#FF0000] hover:underline">
                          <Share2 className="h-5 w-5" />
                        </a>
                      ) : (
                        <span className="text-slate-300">-</span>
                      )}
                    </TableCell>
                    <TableCell>
                      {record.linkedin ? (
                        <a href={record.linkedin} target="_blank" rel="noopener noreferrer" className="text-[#0A66C2] hover:underline">
                          <Link className="h-5 w-5" />
                        </a>
                      ) : (
                        <span className="text-slate-300">-</span>
                      )}
                    </TableCell>
                    <TableCell>
                      <Badge
                        className={
                          record.is_active
                            ? "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400"
                            : "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400"
                        }
                      >
                        {record.is_active ? "Active" : "Inactive"}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => openEditDialog(record)}
                        className="h-8 w-8 text-blue-600 hover:text-blue-700 hover:bg-blue-50"
                      >
                        <Pencil className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => openDeleteDialog(record.id)}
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
            {Math.min(currentPage * itemsPerPage, totalItems)} of {totalItems} entries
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
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>
              {editingRecord ? "Edit Social Media" : "Add Social Media"}
            </DialogTitle>
            <DialogDescription>
              {editingRecord
                ? "Update the social media links below."
                : "Fill in the social media links for a client."}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="client_id">Client *</Label>
              <Select
                value={formData.client_id || ""}
                onValueChange={(value) => {
                  setFormData({ ...formData, client_id: value ?? ""});
                  if (formErrors.client_id) {
                    setFormErrors({ ...formErrors, client_id: "" });
                  }
                }}
              >
                <SelectTrigger className={formErrors.client_id ? "border-red-500" : ""}>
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

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="facebook">
                  <span className="text-[#1877F2] font-semibold">f</span> Facebook URL
                </Label>
                <Input
                  id="facebook"
                  placeholder="https://facebook.com/..."
                  value={formData.facebook}
                  onChange={(e) => setFormData({ ...formData, facebook: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="twitter">
                  <span className="text-[#1DA1F2] font-semibold">𝕏</span> Twitter URL
                </Label>
                <Input
                  id="twitter"
                  placeholder="https://twitter.com/..."
                  value={formData.twitter}
                  onChange={(e) => setFormData({ ...formData, twitter: e.target.value })}
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="instagram">
                  <span className="text-[#E4405F] font-semibold">📸</span> Instagram URL
                </Label>
                <Input
                  id="instagram"
                  placeholder="https://instagram.com/..."
                  value={formData.instagram}
                  onChange={(e) => setFormData({ ...formData, instagram: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="youtube">
                  <span className="text-[#FF0000] font-semibold">▶</span> YouTube URL
                </Label>
                <Input
                  id="youtube"
                  placeholder="https://youtube.com/..."
                  value={formData.youtube}
                  onChange={(e) => setFormData({ ...formData, youtube: e.target.value })}
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="linkedin">
                  <span className="text-[#0A66C2] font-semibold">in</span> LinkedIn URL
                </Label>
                <Input
                  id="linkedin"
                  placeholder="https://linkedin.com/..."
                  value={formData.linkedin}
                  onChange={(e) => setFormData({ ...formData, linkedin: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="whatsapp">
                  <span className="text-green-600 font-semibold">💬</span> WhatsApp URL
                </Label>
                <Input
                  id="whatsapp"
                  placeholder="https://wa.me/..."
                  value={formData.whatsapp}
                  onChange={(e) => setFormData({ ...formData, whatsapp: e.target.value })}
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="website">
                <span className="text-blue-600 font-semibold">🌐</span> Website URL
              </Label>
              <Input
                id="website"
                placeholder="https://example.com"
                value={formData.website}
                onChange={(e) => setFormData({ ...formData, website: e.target.value })}
              />
            </div>

            <div className="flex items-center space-x-2 pt-2">
              <Checkbox
                id="is_active"
                checked={formData.is_active}
                onCheckedChange={(checked) =>
                  setFormData({ ...formData, is_active: checked as boolean })
                }
              />
              <Label htmlFor="is_active" className="cursor-pointer">
                Active
              </Label>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={closeDialog}>
              Cancel
            </Button>
            <Button onClick={handleSubmit}>
              {editingRecord ? "Update" : "Create"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* ===== DELETE DIALOG ===== */}
      <Dialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>Delete Social Media</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete this social media record?
              <br />
              <span className="text-yellow-600 font-medium mt-2 block">
                ℹ️ This action can be undone (soft delete).
              </span>
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsDeleteDialogOpen(false)}>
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