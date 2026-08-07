"use client";

import { useState, useEffect, useCallback } from "react";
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
  Link2,
  Users,
  TrendingUp,
  Sparkles,
  Heart,
  Zap,
  Loader2,
  WifiOff,
  Globe2,
  MessageSquare,
  ExternalLink,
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { clientsAPI, socialMediaAPI } from "@/app/services/api";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

// ============================================
// 🎨 CUSTOM SOCIAL MEDIA ICONS
// ============================================

const FacebookIcon = ({ className }: { className?: string }) => (
  <svg
    className={className}
    fill="currentColor"
    viewBox="0 0 24 24"
    xmlns="http://www.w3.org/2000/svg"
  >
    <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>
  </svg>
);

const TwitterIcon = ({ className }: { className?: string }) => (
  <svg
    className={className}
    fill="currentColor"
    viewBox="0 0 24 24"
    xmlns="http://www.w3.org/2000/svg"
  >
    <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/>
  </svg>
);

const InstagramIcon = ({ className }: { className?: string }) => (
  <svg
    className={className}
    fill="currentColor"
    viewBox="0 0 24 24"
    xmlns="http://www.w3.org/2000/svg"
  >
    <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zM12 0C8.741 0 8.333.014 7.053.072 2.695.272.273 2.69.073 7.052.014 8.333 0 8.741 0 12c0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98C8.333 23.986 8.741 24 12 24c3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98C15.668.014 15.259 0 12 0zm0 5.838a6.162 6.162 0 100 12.324 6.162 6.162 0 000-12.324zM12 16a4 4 0 110-8 4 4 0 010 8zm6.406-11.845a1.44 1.44 0 100 2.881 1.44 1.44 0 000-2.881z"/>
  </svg>
);

const YoutubeIcon = ({ className }: { className?: string }) => (
  <svg
    className={className}
    fill="currentColor"
    viewBox="0 0 24 24"
    xmlns="http://www.w3.org/2000/svg"
  >
    <path d="M23.498 6.186a3.016 3.016 0 00-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 00.502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 002.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 002.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z"/>
  </svg>
);

const LinkedinIcon = ({ className }: { className?: string }) => (
  <svg
    className={className}
    fill="currentColor"
    viewBox="0 0 24 24"
    xmlns="http://www.w3.org/2000/svg"
  >
    <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/>
  </svg>
);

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

// ============================================
// PLATFORM CONFIGURATION
// ============================================

const platforms = [
  {
    key: "facebook",
    label: "Facebook",
    icon: FacebookIcon,
    color: "#1877F2",
    bgColor: "bg-[#1877F2]/10",
    hoverColor: "hover:bg-[#1877F2]/20",
    textColor: "text-[#1877F2]",
    borderColor: "border-[#1877F2]/30",
    placeholder: "https://facebook.com/your-page",
    emoji: "👍",
  },
  {
    key: "twitter",
    label: "Twitter",
    icon: TwitterIcon,
    color: "#1DA1F2",
    bgColor: "bg-[#1DA1F2]/10",
    hoverColor: "hover:bg-[#1DA1F2]/20",
    textColor: "text-[#1DA1F2]",
    borderColor: "border-[#1DA1F2]/30",
    placeholder: "https://twitter.com/your-handle",
    emoji: "🐦",
  },
  {
    key: "instagram",
    label: "Instagram",
    icon: InstagramIcon,
    color: "#E4405F",
    bgColor: "bg-[#E4405F]/10",
    hoverColor: "hover:bg-[#E4405F]/20",
    textColor: "text-[#E4405F]",
    borderColor: "border-[#E4405F]/30",
    placeholder: "https://instagram.com/your-handle",
    emoji: "📸",
  },
  {
    key: "youtube",
    label: "YouTube",
    icon: YoutubeIcon,
    color: "#FF0000",
    bgColor: "bg-[#FF0000]/10",
    hoverColor: "hover:bg-[#FF0000]/20",
    textColor: "text-[#FF0000]",
    borderColor: "border-[#FF0000]/30",
    placeholder: "https://youtube.com/@your-channel",
    emoji: "▶️",
  },
  {
    key: "linkedin",
    label: "LinkedIn",
    icon: LinkedinIcon,
    color: "#0A66C2",
    bgColor: "bg-[#0A66C2]/10",
    hoverColor: "hover:bg-[#0A66C2]/20",
    textColor: "text-[#0A66C2]",
    borderColor: "border-[#0A66C2]/30",
    placeholder: "https://linkedin.com/company/your-page",
    emoji: "💼",
  },
  {
    key: "whatsapp",
    label: "WhatsApp",
    icon: MessageCircle,
    color: "#25D366",
    bgColor: "bg-[#25D366]/10",
    hoverColor: "hover:bg-[#25D366]/20",
    textColor: "text-[#25D366]",
    borderColor: "border-[#25D366]/30",
    placeholder: "https://wa.me/your-number",
    emoji: "💬",
  },
  {
    key: "website",
    label: "Website",
    icon: Globe2,
    color: "#6366F1",
    bgColor: "bg-[#6366F1]/10",
    hoverColor: "hover:bg-[#6366F1]/20",
    textColor: "text-[#6366F1]",
    borderColor: "border-[#6366F1]/30",
    placeholder: "https://your-website.com",
    emoji: "🌐",
  },
];

// ============================================
// 🦴 SKELETON LOADING
// ============================================

const StatsSkeleton = () => {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3">
      {[...Array(7)].map((_, i) => (
        <Card key={i} className="border-0 shadow-sm">
          <CardContent className="p-4 text-center">
            <div className="h-8 w-12 bg-slate-200 dark:bg-slate-700 rounded mx-auto animate-pulse" />
            <div className="h-4 w-16 bg-slate-200 dark:bg-slate-700 rounded mx-auto mt-1 animate-pulse" />
          </CardContent>
        </Card>
      ))}
    </div>
  );
};

const CardSkeleton = ({ count = 6 }: { count?: number }) => {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
      {Array.from({ length: count }).map((_, i) => (
        <Card key={i} className="border-0 shadow-sm">
          <CardContent className="p-4 space-y-3">
            <div className="h-5 w-32 bg-slate-200 dark:bg-slate-700 rounded animate-pulse" />
            <div className="h-4 w-24 bg-slate-200 dark:bg-slate-700 rounded animate-pulse" />
            <div className="h-4 w-40 bg-slate-200 dark:bg-slate-700 rounded animate-pulse" />
            <div className="flex justify-between items-center">
              <div className="h-5 w-16 bg-slate-200 dark:bg-slate-700 rounded-full animate-pulse" />
              <div className="flex gap-1">
                <div className="h-8 w-8 bg-slate-200 dark:bg-slate-700 rounded animate-pulse" />
                <div className="h-8 w-8 bg-slate-200 dark:bg-slate-700 rounded animate-pulse" />
              </div>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
};

// ============================================
// 🖥️ MAIN COMPONENT
// ============================================

export default function SocialMediaManagement() {
  const [records, setRecords] = useState<SocialMedia[]>([]);
  const [clients, setClients] = useState<Client[]>([]);
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedClientId, setSelectedClientId] = useState<string>("");
  const [retryCount, setRetryCount] = useState(0);
  const [activeTab, setActiveTab] = useState("all");

  const [currentPage, setCurrentPage] = useState(1);
  const [totalItems, setTotalItems] = useState(0);
  const itemsPerPage = 12;

  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [editingRecord, setEditingRecord] = useState<SocialMedia | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [formData, setFormData] = useState<{
    client_id: string;
    facebook: string;
    twitter: string;
    instagram: string;
    youtube: string;
    linkedin: string;
    whatsapp: string;
    website: string;
    is_active: boolean;
  }>({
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

  // ============================================
  // 📡 API CALLS
  // ============================================

  const fetchClients = useCallback(async () => {
    try {
      const response = await clientsAPI.getAll(0, 100);
      setClients(response.items || []);
      if (response.items?.length > 0 && !selectedClientId) {
        setSelectedClientId(response.items[0].id);
      }
    } catch (error) {
      console.error("Error fetching clients:", error);
      toast.error("Failed to Load Clients", {
        description: "Could not load clients list.",
      });
    }
  }, [selectedClientId]);

  const fetchStats = useCallback(async () => {
    try {
      const response = await socialMediaAPI.getStats();
      setStats(response);
    } catch (error) {
      console.error("Error fetching stats:", error);
    }
  }, []);

  const fetchRecords = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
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
      setRetryCount(0);
    } catch (error: any) {
      console.error("Error fetching social media:", error);

      if (error.code === "ERR_NETWORK" || error.message === "Network Error") {
        setError(
          "🚨 Cannot connect to server. Please check if the backend server is running."
        );
        toast.error("Network Error", {
          description: "Cannot connect to server. Please check your network.",
        });
      } else if (error.response?.status === 401) {
        setError("🔒 Session expired. Please login again.");
        toast.error("Session Expired", {
          description: "Please login again to continue.",
        });
      } else if (error.response?.status === 500) {
        setError("⚠️ Server error. Please try again later.");
        toast.error("Server Error", {
          description: "Please try again later.",
        });
      } else {
        setError("❌ Failed to load social media data. Please try again.");
        toast.error("Failed to Load", {
          description: "Could not load social media data. Please refresh.",
        });
      }

      setRecords([]);
    } finally {
      setLoading(false);
    }
  }, [selectedClientId, currentPage, searchTerm]);

  useEffect(() => {
    fetchClients();
    fetchStats();
  }, [fetchClients, fetchStats]);

  useEffect(() => {
    fetchRecords();
  }, [fetchRecords]);

  useEffect(() => {
    if (error && retryCount < 3) {
      const timer = setTimeout(() => {
        setRetryCount((prev) => prev + 1);
        fetchRecords();
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, [error, retryCount, fetchRecords]);

  // ============================================
  // ✏️ CRUD OPERATIONS
  // ============================================

  const validateForm = () => {
    const errors: Record<string, string> = {};
    if (!formData.client_id) errors.client_id = "Please select a client";
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async () => {
    if (!validateForm()) return;

    try {
      setIsSubmitting(true);

      if (editingRecord) {
        await socialMediaAPI.update(editingRecord.id, formData);
        toast.success("Updated Successfully", {
          description: "Social media links have been updated.",
        });
      } else {
        await socialMediaAPI.create(formData);
        toast.success("Created Successfully", {
          description: "Social media links have been added.",
        });
      }
      await fetchRecords();
      await fetchStats();
      closeDialog();
    } catch (error) {
      console.error("Error saving social media:", error);
      toast.error("Operation Failed", {
        description: "Could not save social media data. Please try again.",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (!deletingId) return;

    try {
      await socialMediaAPI.delete(deletingId);
      toast.success("Deleted Successfully", {
        description: "Social media record has been deleted.",
      });
      await fetchRecords();
      await fetchStats();
      setIsDeleteDialogOpen(false);
      setDeletingId(null);
    } catch (error) {
      console.error("Error deleting social media:", error);
      toast.error("Delete Failed", {
        description: "Could not delete social media record.",
      });
    }
  };

  // ============================================
  // 📱 DIALOG HANDLERS
  // ============================================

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

  const clearFilters = () => {
    setSelectedClientId("");
    setSearchTerm("");
    setCurrentPage(1);
  };

  // ============================================
  // 📊 HELPERS
  // ============================================

  const totalPages = Math.ceil(totalItems / itemsPerPage);

  // Filter records by platform
  const getFilteredRecords = (platformKey: string) => {
    if (platformKey === "all") return records;
    return records.filter((record) => {
      const url = record[platformKey as keyof SocialMedia] as string;
      return url && url.trim() !== "";
    });
  };

  const getPlatformCount = (platformKey: string) => {
    if (platformKey === "all") return records.length;
    return records.filter((record) => {
      const url = record[platformKey as keyof SocialMedia] as string;
      return url && url.trim() !== "";
    }).length;
  };

  // ============================================
  // 🖥️ RENDER
  // ============================================

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="space-y-6"
    >
      {/* ===== PAGE HEADER ===== */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-bold text-slate-900 dark:text-white tracking-tight">
              Social Media
            </h1>
            <Badge variant="outline" className="text-xs font-normal">
              {stats?.total_clients || 0} Clients
            </Badge>
          </div>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Manage social media links and presence for all clients
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-2">
            <Globe className="h-4 w-4 text-slate-400" />
            <Select
              value={selectedClientId || ""}
              onValueChange={(value: string | null) => {
                if (value) {
                  setSelectedClientId(value);
                  setCurrentPage(1);
                }
              }}
            >
              <SelectTrigger className="h-10 min-w-[180px] cursor-pointer">
                <SelectValue placeholder="All Clients" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="" className="cursor-pointer">
                  All Clients
                </SelectItem>
                {clients.map((client) => (
                  <SelectItem key={client.id} value={client.id} className="cursor-pointer">
                    {client.client_name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <Button
            onClick={openCreateDialog}
            className="h-10 bg-red-600 hover:bg-red-700 cursor-pointer"
          >
            <Plus className="h-4 w-4 mr-2" />
            Add Social Media
          </Button>
          <Button
            variant="outline"
            onClick={() => { fetchRecords(); fetchStats(); }}
            className="h-10 cursor-pointer"
            disabled={loading}
          >
            <RefreshCw
              className={cn("h-4 w-4 mr-2", loading && "animate-spin")}
            />
            Refresh
          </Button>
        </div>
      </div>

      {/* ===== ERROR BANNER ===== */}
      <AnimatePresence>
        {error && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="p-4 rounded-xl bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-800/50 flex items-start gap-3"
          >
            <WifiOff className="h-5 w-5 text-red-500 flex-shrink-0 mt-0.5" />
            <div className="flex-1">
              <p className="text-sm text-red-600 dark:text-red-400">{error}</p>
              {retryCount < 3 && (
                <p className="text-xs text-red-500/70 mt-1">
                  Retrying in {3 - retryCount} seconds...
                </p>
              )}
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={() => fetchRecords()}
              className="border-red-200 text-red-600 hover:bg-red-50 cursor-pointer"
            >
              Retry Now
            </Button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ===== STATS CARDS ===== */}
      {loading && !stats ? (
        <StatsSkeleton />
      ) : stats ? (
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3">
          <Card className="border-0 shadow-sm">
            <CardContent className="p-4 text-center">
              <p className="text-2xl font-bold text-slate-900 dark:text-white">
                {stats.total_clients}
              </p>
              <p className="text-xs text-slate-500">Total Clients</p>
            </CardContent>
          </Card>
          <Card className="border-0 shadow-sm">
            <CardContent className="p-4 text-center">
              <p className="text-2xl font-bold text-green-600">
                {stats.clients_with_social_media}
              </p>
              <p className="text-xs text-slate-500">With Social Media</p>
            </CardContent>
          </Card>
          <Card className="border-0 shadow-sm">
            <CardContent className="p-4 text-center">
              <p className="text-2xl font-bold text-purple-600">
                {stats.coverage_percentage}%
              </p>
              <p className="text-xs text-slate-500">Coverage</p>
            </CardContent>
          </Card>
          <Card className="border-0 shadow-sm">
            <CardContent className="p-4 text-center">
              <p className="text-2xl font-bold text-[#1877F2]">
                {stats.platform_counts?.facebook || 0}
              </p>
              <p className="text-xs text-slate-500">Facebook</p>
            </CardContent>
          </Card>
          <Card className="border-0 shadow-sm">
            <CardContent className="p-4 text-center">
              <p className="text-2xl font-bold text-[#1DA1F2]">
                {stats.platform_counts?.twitter || 0}
              </p>
              <p className="text-xs text-slate-500">Twitter</p>
            </CardContent>
          </Card>
          <Card className="border-0 shadow-sm">
            <CardContent className="p-4 text-center">
              <p className="text-2xl font-bold text-[#E4405F]">
                {stats.platform_counts?.instagram || 0}
              </p>
              <p className="text-xs text-slate-500">Instagram</p>
            </CardContent>
          </Card>
          <Card className="border-0 shadow-sm">
            <CardContent className="p-4 text-center">
              <p className="text-2xl font-bold text-[#FF0000]">
                {stats.platform_counts?.youtube || 0}
              </p>
              <p className="text-xs text-slate-500">YouTube</p>
            </CardContent>
          </Card>
        </div>
      ) : null}

      

      {/* ===== TABS VIEW WITH CARDS ===== */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <div className="flex items-center justify-between mb-4 overflow-x-auto">
          <TabsList className="bg-slate-100 dark:bg-slate-800 p-1 rounded-xl flex-nowrap">
            <TabsTrigger
              value="all"
              className="data-[state=active]:bg-white dark:data-[state=active]:bg-slate-900 rounded-lg px-4 py-2 text-sm font-medium transition-all whitespace-nowrap"
            >
              <span className="flex items-center gap-2">
                <Globe2 className="h-4 w-4" />
                All
                <Badge variant="secondary" className="ml-1 text-xs">
                  {getPlatformCount("all")}
                </Badge>
              </span>
            </TabsTrigger>
            {platforms.map((platform) => {
              const Icon = platform.icon;
              const count = getPlatformCount(platform.key);
              return (
                <TabsTrigger
                  key={platform.key}
                  value={platform.key}
                  className="data-[state=active]:bg-white dark:data-[state=active]:bg-slate-900 rounded-lg px-4 py-2 text-sm font-medium transition-all whitespace-nowrap"
                >
                  <span className="flex items-center gap-2">
                    <Icon className={cn("h-4 w-4", platform.textColor)} />
                    {platform.label}
                    <Badge
                      variant="secondary"
                      className="ml-1 text-xs"
                      style={{
                        backgroundColor: count > 0 ? platform.color + "20" : undefined,
                        color: count > 0 ? platform.color : undefined,
                      }}
                    >
                      {count}
                    </Badge>
                  </span>
                </TabsTrigger>
              );
            })}
          </TabsList>
        </div>

        {platforms.map((platform) => {
          const filteredRecords = getFilteredRecords(platform.key);
          const Icon = platform.icon;

          return (
            <TabsContent key={platform.key} value={platform.key} className="mt-0">
              {loading ? (
                <CardSkeleton count={6} />
              ) : filteredRecords.length === 0 ? (
                <Card className="border-0 shadow-sm">
                  <CardContent className="p-8 text-center">
                    <div className="flex flex-col items-center gap-3">
                      <Icon className={cn("h-12 w-12", platform.textColor)} />
                      <p className="text-slate-500">
                        {error
                          ? "Unable to load data"
                          : `No ${platform.label} links found. Click "Add Social Media" to create one.`}
                      </p>
                    </div>
                  </CardContent>
                </Card>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                  <AnimatePresence>
                    {filteredRecords.map((record, index) => {
                      const url = record[platform.key as keyof SocialMedia] as string;
                      return (
                        <motion.div
                          key={record.id}
                          initial={{ opacity: 0, scale: 0.95 }}
                          animate={{ opacity: 1, scale: 1 }}
                          exit={{ opacity: 0, scale: 0.95 }}
                          transition={{ duration: 0.2, delay: index * 0.05 }}
                        >
                          <Card className={cn(
                            "border-0 shadow-sm hover:shadow-md transition-all duration-200 overflow-hidden",
                            "hover:scale-[1.02] cursor-default"
                          )}>
                            <CardContent className="p-4 space-y-3">
                              {/* Client Info */}
                              <div className="flex items-start justify-between">
                                <div className="flex-1 min-w-0">
                                  <p className="font-semibold text-slate-900 dark:text-white truncate">
                                    {record.client_name || "N/A"}
                                  </p>
                                  <p className="text-xs text-slate-400 font-mono">
                                    {record.client_code}
                                  </p>
                                </div>
                                <Badge
                                  variant="outline"
                                  className={cn(
                                    "ml-2 flex-shrink-0",
                                    record.is_active
                                      ? "bg-green-50 text-green-700 border-green-200 dark:bg-green-900/20 dark:text-green-400 dark:border-green-800"
                                      : "bg-red-50 text-red-700 border-red-200 dark:bg-red-900/20 dark:text-red-400 dark:border-red-800"
                                  )}
                                >
                                  {record.is_active ? "Active" : "Inactive"}
                                </Badge>
                              </div>

                              {/* Platform URL */}
                              <div className="flex items-center gap-2">
                                <Icon className={cn("h-5 w-5 flex-shrink-0", platform.textColor)} />
                                {url ? (
                                  <a
                                    href={url}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className={cn(
                                      "text-sm truncate flex-1 hover:underline flex items-center gap-1",
                                      platform.textColor
                                    )}
                                  >
                                    <span className="truncate">{url}</span>
                                    <ExternalLink className="h-3 w-3 flex-shrink-0" />
                                  </a>
                                ) : (
                                  <span className="text-sm text-slate-400">Not set</span>
                                )}
                              </div>

                              {/* Actions */}
                              <div className="flex items-center justify-end gap-1 pt-2 border-t border-slate-100 dark:border-slate-800">
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => openEditDialog(record)}
                                  className="text-blue-600 hover:text-blue-700 hover:bg-blue-50 dark:hover:bg-blue-950/30 cursor-pointer"
                                >
                                  <Pencil className="h-4 w-4 mr-1" />
                                  Edit
                                </Button>
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => openDeleteDialog(record.id)}
                                  className="text-red-600 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-950/30 cursor-pointer"
                                >
                                  <Trash2 className="h-4 w-4 mr-1" />
                                  Delete
                                </Button>
                              </div>
                            </CardContent>
                          </Card>
                        </motion.div>
                      );
                    })}
                  </AnimatePresence>
                </div>
              )}
            </TabsContent>
          );
        })}
      </Tabs>

      {/* ===== PAGINATION ===== */}
      {totalPages > 1 && !loading && (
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
              className="cursor-pointer"
            >
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              disabled={currentPage === totalPages}
              className="cursor-pointer"
            >
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
      )}

      {/* ===== ADD/EDIT DIALOG ===== */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="sm:max-w-[550px] max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Sparkles className="h-5 w-5 text-red-500" />
              {editingRecord ? "Edit Social Media" : "Add Social Media"}
            </DialogTitle>
            <DialogDescription>
              {editingRecord
                ? "Update the social media links for this client."
                : "Fill in the social media links for a client."}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4">
            {/* Client Selection */}
            <div className="space-y-1.5">
              <Label className="text-sm font-medium">
                Client <span className="text-red-500">*</span>
              </Label>
              <Select
                value={formData.client_id || ""}
                onValueChange={(value: string | null) => {
                  setFormData({ ...formData, client_id: value ?? "" });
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
                <p className="text-xs text-red-500">{formErrors.client_id}</p>
              )}
            </div>

            {/* Platform URLs Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {platforms.map((platform) => {
                const Icon = platform.icon;
                const fieldValue = formData[platform.key as keyof typeof formData];
                const inputValue = typeof fieldValue === 'string' ? fieldValue : '';
                
                return (
                  <div key={platform.key} className="space-y-1">
                    <Label htmlFor={platform.key} className="text-xs font-medium flex items-center gap-1.5">
                      <Icon className={cn("h-3.5 w-3.5", platform.textColor)} />
                      {platform.label}
                    </Label>
                    <Input
                      id={platform.key}
                      placeholder={platform.placeholder}
                      value={inputValue}
                      onChange={(e) =>
                        setFormData({ ...formData, [platform.key]: e.target.value })
                      }
                      className="h-9 text-sm"
                    />
                  </div>
                );
              })}
            </div>

            {/* Active Status */}
            <div className="flex items-center space-x-2 pt-2">
              <Checkbox
                id="is_active"
                checked={formData.is_active}
                onCheckedChange={(checked: boolean) =>
                  setFormData({ ...formData, is_active: checked })
                }
              />
              <Label htmlFor="is_active" className="text-sm cursor-pointer">
                Active
              </Label>
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={closeDialog} className="cursor-pointer">
              Cancel
            </Button>
            <Button
              onClick={handleSubmit}
              disabled={isSubmitting}
              className="bg-red-600 hover:bg-red-700 cursor-pointer"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  {editingRecord ? "Updating..." : "Creating..."}
                </>
              ) : (
                <>{editingRecord ? "Update" : "Create"}</>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* ===== DELETE DIALOG ===== */}
      <Dialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>Delete Social Media Record</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete this social media record?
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
              className="cursor-pointer"
            >
              Cancel
            </Button>
            <Button variant="destructive" onClick={handleDelete} className="cursor-pointer">
              Delete
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </motion.div>
  );
}