"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import {
  Plus,
  Pencil,
  Trash2,
  Search,
  RefreshCw,
  ChevronLeft,
  ChevronRight,
  Eye,
  Calendar,
  MapPin,
  Users,
  Clock,
  CheckCircle,
  XCircle,
  Clock as ClockIcon,
  Loader2,
  CalendarDays,
  TrendingUp,
  ClipboardList,
  MessageSquare,
  Edit,
  Save,
  X,
  Upload,
  FileText,
  Download,
  UserPlus,
  UserCheck,
  UserX,
  Megaphone,
  Star,
  Timer,
  Target,
  Flame,
  Zap,
  Circle,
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
import {
  Card,
  CardContent,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Progress } from "@/components/ui/progress";
import { motion } from "framer-motion";

// ============================================================
// TYPES
// ============================================================

interface JansabhaAgenda {
  id: string;
  jansabha_id: string;
  title: string;
  description?: string;
  priority: "low" | "medium" | "high" | "urgent";
  start_time?: string;
  end_time?: string;
  duration?: string;
  status: "pending" | "in_progress" | "completed";
  minutes?: string;
  completed_at?: string;
  completed_by?: string;
  order: number;
  created_at: string;
  updated_at: string;
}

interface JansabhaAttendee {
  id: string;
  jansabha_id: string;
  name: string;
  email?: string;
  phone?: string;
  designation?: string;
  organization?: string;
  is_registered: boolean;
  is_present: boolean;
  registration_date?: string;
  check_in_time?: string;
  notes?: string;
  created_at: string;
}

interface JansabhaDocument {
  id: string;
  jansabha_id: string;
  document_name: string;
  document_url: string;
  document_type?: string;
  file_size?: number;
  description?: string;
  uploaded_by?: string;
  uploaded_at: string;
}

interface Jansabha {
  id: string;
  title: string;
  description?: string;
  purpose?: string;
  meeting_date: string;
  start_time?: string;
  end_time?: string;
  venue: string;
  district?: string;
  constituency?: string;
  state?: string;
  organizer?: string;
  contact_person?: string;
  contact_phone?: string;
  contact_email?: string;
  expected_attendees?: number;
  registered_attendees: number;
  status: "scheduled" | "ongoing" | "completed" | "cancelled";
  image_url?: string;
  key_highlights?: string[];
  client_id: string;
  created_by?: string;
  updated_by?: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
  agenda_items?: JansabhaAgenda[];
  attendees?: JansabhaAttendee[];
  documents?: JansabhaDocument[];
}

interface JansabhaListResponse {
  total: number;
  skip: number;
  limit: number;
  has_more: boolean;
  items: Jansabha[];
}

// ============================================================
// HELPER FUNCTIONS
// ============================================================

const getStatusColor = (status: string) => {
  const map: Record<string, string> = {
    scheduled: "bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-400",
    ongoing: "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400",
    completed: "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400",
    cancelled: "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400",
    pending: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400",
    in_progress: "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400",
    low: "bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-400",
    medium: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400",
    high: "bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-400",
    urgent: "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400",
  };
  return map[status] || map.pending;
};

const getStatusLabel = (status: string) => {
  const map: Record<string, string> = {
    scheduled: "Scheduled",
    ongoing: "Ongoing",
    completed: "Completed",
    cancelled: "Cancelled",
    pending: "Pending",
    in_progress: "In Progress",
    low: "Low",
    medium: "Medium",
    high: "High",
    urgent: "Urgent",
  };
  return map[status] || status;
};

const getPriorityIcon = (priority: string) => {
  const map: Record<string, any> = {
    urgent: Flame,
    high: Zap,
    medium: Target,
    low: Circle,
  };
  return map[priority] || Circle;
};

const formatDate = (dateStr?: string) => {
  if (!dateStr) return "N/A";
  try {
    const date = new Date(dateStr);
    return date.toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  } catch {
    return dateStr;
  }
};

const formatDateTime = (dateStr?: string) => {
  if (!dateStr) return "N/A";
  try {
    const date = new Date(dateStr);
    return date.toLocaleString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  } catch {
    return dateStr;
  }
};

const formatTime = (timeStr?: string) => {
  if (!timeStr) return "";
  try {
    const [hours, minutes] = timeStr.split(":");
    const h = parseInt(hours);
    const ampm = h >= 12 ? "PM" : "AM";
    const h12 = h % 12 || 12;
    return `${h12}:${minutes} ${ampm}`;
  } catch {
    return timeStr;
  }
};

const formatFileSize = (bytes?: number) => {
  if (!bytes) return "N/A";
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
};

// ============================================================
// STATS CARD COMPONENT
// ============================================================

const StatsCard = ({ 
  title, 
  value, 
  icon: Icon, 
  color, 
  subtitle, 
  trend, 
  trendValue 
}: { 
  title: string;
  value: string | number;
  icon: any;
  color: string;
  subtitle?: string;
  trend?: 'up' | 'down' | 'neutral';
  trendValue?: string;
}) => {
  return (
    <motion.div
      whileHover={{ y: -4, boxShadow: '0 8px 30px rgba(0,0,0,0.08)' }}
      className="bg-white dark:bg-slate-800 rounded-2xl p-5 border border-slate-200 dark:border-slate-700 shadow-sm transition-all duration-300"
    >
      <div className="flex justify-between items-start">
        <div>
          <div className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
            {title}
          </div>
          <div className="text-2xl font-bold text-slate-900 dark:text-white mt-1">
            {value}
          </div>
          {subtitle && (
            <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{subtitle}</div>
          )}
        </div>
        <div 
          className="w-12 h-12 rounded-xl flex items-center justify-center"
          style={{ background: color + '15' }}
        >
          <Icon size={22} color={color} />
        </div>
      </div>
    </motion.div>
  );
};

// ============================================================
// JAN SABHA CARD COMPONENT
// ============================================================

const JansabhaCard = ({ 
  jansabha, 
  onView, 
  onEdit, 
  onDelete, 
  onViewAgenda 
}: { 
  jansabha: Jansabha;
  onView: (jansabha: Jansabha) => void;
  onEdit: (jansabha: Jansabha) => void;
  onDelete: (id: string) => void;
  onViewAgenda: (jansabha: Jansabha) => void;
}) => {
  const agendaItems = jansabha.agenda_items || [];
  const completedItems = agendaItems.filter(item => item.status === 'completed').length;
  const progress = agendaItems.length > 0 ? Math.round((completedItems / agendaItems.length) * 100) : 0;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -6, boxShadow: '0 12px 40px rgba(0,0,0,0.08)' }}
      className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 overflow-hidden transition-all duration-300 shadow-sm"
    >
      <div className="h-44 overflow-hidden relative bg-slate-200 dark:bg-slate-700">
        <img 
          src={jansabha.image_url || 'https://images.unsplash.com/photo-1528605248644-14dd04022da1?w=800&h=400&fit=crop'} 
          alt={jansabha.title} 
          className="w-full h-full object-cover transition-transform duration-500 hover:scale-105"
          onError={(e) => {
            (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1528605248644-14dd04022da1?w=800&h=400&fit=crop';
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
        <div className={`absolute top-3 right-3 flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold border shadow-sm backdrop-blur-sm ${
          jansabha.status === 'scheduled' 
            ? 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30'
            : jansabha.status === 'completed'
              ? 'bg-green-500/20 text-green-400 border-green-500/30'
              : jansabha.status === 'ongoing'
                ? 'bg-blue-500/20 text-blue-400 border-blue-500/30'
                : 'bg-red-500/20 text-red-400 border-red-500/30'
        }`}>
          {jansabha.status === 'scheduled' && <ClockIcon size={12} />}
          {jansabha.status === 'completed' && <CheckCircle size={12} />}
          {jansabha.status === 'ongoing' && <ClockIcon size={12} />}
          {jansabha.status === 'cancelled' && <XCircle size={12} />}
          {getStatusLabel(jansabha.status)}
        </div>
        <div className="absolute bottom-3 left-4 right-4 text-white">
          <div className="font-bold text-lg line-clamp-1">{jansabha.title}</div>
          <div className="text-xs opacity-90 mt-0.5">
            {formatDate(jansabha.meeting_date)} at {jansabha.start_time || 'TBD'}
          </div>
        </div>
      </div>

      <div className="p-4">
        <div className="flex items-center gap-1 text-xs text-slate-500 dark:text-slate-400 mb-1.5">
          <MapPin size={14} />
          <span className="truncate">{jansabha.venue}</span>
        </div>
        <p className="text-sm text-slate-600 dark:text-slate-400 line-clamp-2 mb-3">
          {jansabha.purpose || jansabha.description}
        </p>

        <div className="mb-3">
          <div className="flex justify-between items-center text-xs">
            <span className="text-slate-500 dark:text-slate-400">Agenda Progress</span>
            <span className="font-semibold text-slate-700 dark:text-slate-300">{progress}%</span>
          </div>
          <div className="h-1.5 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden">
            <div 
              className={`h-full rounded-full transition-all duration-500 ${
                progress === 100 ? 'bg-green-500' : 'bg-gradient-to-r from-slate-700 to-slate-500 dark:from-slate-500 dark:to-slate-400'
              }`}
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>

        <div className="flex flex-wrap gap-1 mb-3">
          {agendaItems.slice(0, 3).map((item) => (
            <span key={item.id} className={`text-[10px] px-2 py-0.5 rounded-full ${
              item.status === 'completed' 
                ? 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400' 
                : 'bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-400'
            }`}>
              {item.status === 'completed' && <CheckCircle size={10} className="inline mr-0.5" />}
              {item.title}
            </span>
          ))}
          {agendaItems.length > 3 && (
            <span className="text-[10px] px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-700 text-slate-500 dark:text-slate-400">
              +{agendaItems.length - 3} more
            </span>
          )}
        </div>

        <div className="flex items-center justify-between pt-3 border-t border-slate-200 dark:border-slate-700">
          <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
            <Users size={14} />
            {jansabha.registered_attendees}/{jansabha.expected_attendees || 0}
          </div>
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              className="h-8 px-3 text-xs gap-1 border-slate-300 dark:border-slate-600"
              onClick={() => onViewAgenda(jansabha)}
            >
              <ClipboardList size={12} /> Agenda
            </Button>
            <Button
              size="sm"
              className="h-8 px-3 text-xs gap-1 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white"
              onClick={() => onView(jansabha)}
            >
              <Eye size={12} /> Details
            </Button>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

// ============================================================
// MAIN JAN SABHA MODULE COMPONENT
// ============================================================

interface JansabhaModuleProps {
  clientId: string;
  jansabhaAPI: any;
  toast: {
    success: (title: string, description?: string) => void;
    error: (title: string, description?: string) => void;
  };
}

export function JansabhaModule({ clientId, jansabhaAPI, toast }: JansabhaModuleProps) {
  // ============================================================
  // STATE
  // ============================================================
  const [jansabhas, setJansabhas] = useState<Jansabha[]>([]);
  const [jansabhasTotal, setJansabhasTotal] = useState(0);
  const [jansabhasLoading, setJansabhasLoading] = useState(false);
  const [jansabhaSearch, setJansabhaSearch] = useState("");
  const [jansabhaStatusFilter, setJansabhaStatusFilter] = useState<string>("");
  const [jansabhaPage, setJansabhaPage] = useState(1);
  const jansabhasPerPage = 10;

  const [jansabhaStats, setJansabhaStats] = useState({
    total_meetings: 0,
    upcoming: 0,
    completed: 0,
    total_attendees: 0,
    registration_rate: 0,
  });

  // Dialog states
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [isViewDialogOpen, setIsViewDialogOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [isAgendaDialogOpen, setIsAgendaDialogOpen] = useState(false);
  const [isMinutesDialogOpen, setIsMinutesDialogOpen] = useState(false);
  const [isDocumentDialogOpen, setIsDocumentDialogOpen] = useState(false);
  const [isAttendeeDialogOpen, setIsAttendeeDialogOpen] = useState(false);

  // Form states
  const [editingJansabha, setEditingJansabha] = useState<Jansabha | null>(null);
  const [viewingJansabha, setViewingJansabha] = useState<Jansabha | null>(null);
  const [deletingJansabhaId, setDeletingJansabhaId] = useState<string | null>(null);
  const [editingAgendaItem, setEditingAgendaItem] = useState<JansabhaAgenda | null>(null);
  const [jansabhaFormData, setJansabhaFormData] = useState<Partial<Jansabha>>({});
  const [jansabhaFormErrors, setJansabhaFormErrors] = useState<Record<string, string>>({});
  const [jansabhaSubmitting, setJansabhaSubmitting] = useState(false);
  const [selectedImageFile, setSelectedImageFile] = useState<File | null>(null);
  const [selectedDocumentFile, setSelectedDocumentFile] = useState<File | null>(null);
  const [documentFormData, setDocumentFormData] = useState<{
    document_name: string;
    document_type: string;
    description: string;
  }>({
    document_name: "",
    document_type: "",
    description: "",
  });
  const [attendeeFormData, setAttendeeFormData] = useState<{
    name: string;
    email: string;
    phone: string;
    designation: string;
    organization: string;
  }>({
    name: "",
    email: "",
    phone: "",
    designation: "",
    organization: "",
  });
  const [agendaItems, setAgendaItems] = useState<Array<{
    id: number;
    title: string;
    description: string;
    start_time: string;
    end_time: string;
    duration: string;
    priority: string;
  }>>([]);

  const imageInputRef = useRef<HTMLInputElement>(null);
  const documentInputRef = useRef<HTMLInputElement>(null);

  // ============================================================
  // FETCH FUNCTIONS
  // ============================================================

  const calculateStats = useCallback((items: Jansabha[]) => {
    let total_meetings = items.length;
    let upcoming = 0;
    let completed = 0;
    let total_attendees = 0;
    let total_expected = 0;

    items.forEach((item) => {
      if (item.status === "completed") completed++;
      if (item.status === "scheduled" || item.status === "ongoing") upcoming++;
      total_attendees += item.registered_attendees || 0;
      total_expected += item.expected_attendees || 0;
    });

    const registration_rate = total_expected > 0 
      ? Math.round((total_attendees / total_expected) * 100) 
      : 0;

    setJansabhaStats({
      total_meetings,
      upcoming,
      completed,
      total_attendees,
      registration_rate,
    });
  }, []);

  const fetchJansabhas = useCallback(async () => {
    if (!clientId) return;
    try {
      setJansabhasLoading(true);
      const response = await jansabhaAPI.getAll({
        client_id: clientId,
        skip: (jansabhaPage - 1) * jansabhasPerPage,
        limit: jansabhasPerPage,
        status: jansabhaStatusFilter || undefined,
        search: jansabhaSearch || undefined,
      });
      setJansabhas(response.items);
      setJansabhasTotal(response.total);
      calculateStats(response.items);
    } catch (error) {
      console.error("Error fetching jansabhas:", error);
      toast.error("Error", "Failed to fetch Jan Sabhas. Please try again.");
    } finally {
      setJansabhasLoading(false);
    }
  }, [clientId, jansabhaPage, jansabhaStatusFilter, jansabhaSearch, calculateStats]);

  useEffect(() => {
    fetchJansabhas();
  }, [fetchJansabhas]);

  // ============================================================
  // HANDLERS
  // ============================================================

  const openCreateDialog = () => {
    setJansabhaFormData({
      client_id: clientId,
      status: "scheduled",
      registered_attendees: 0,
      key_highlights: [],
      is_active: true,
    });
    setAgendaItems([
      { id: 1, title: "", description: "", start_time: "", end_time: "", duration: "", priority: "medium" }
    ]);
    setJansabhaFormErrors({});
    setSelectedImageFile(null);
    setIsCreateDialogOpen(true);
  };

  const openEditDialog = (jansabha: Jansabha) => {
    setEditingJansabha(jansabha);
    setJansabhaFormData(jansabha);
    setJansabhaFormErrors({});
    setSelectedImageFile(null);
    setIsEditDialogOpen(true);
  };

  const openViewDialog = (jansabha: Jansabha) => {
    setViewingJansabha(jansabha);
    setIsViewDialogOpen(true);
  };

  const openDeleteDialog = (id: string) => {
    setDeletingJansabhaId(id);
    setIsDeleteDialogOpen(true);
  };

  const openAgendaDialog = (jansabha: Jansabha) => {
    setViewingJansabha(jansabha);
    setIsAgendaDialogOpen(true);
  };

  const openMinutesDialog = (agendaItem: JansabhaAgenda) => {
    setEditingAgendaItem(agendaItem);
    setIsMinutesDialogOpen(true);
  };

  const openDocumentDialog = (jansabha: Jansabha) => {
    setViewingJansabha(jansabha);
    setDocumentFormData({
      document_name: "",
      document_type: "",
      description: "",
    });
    setSelectedDocumentFile(null);
    setIsDocumentDialogOpen(true);
  };

  const openAttendeeDialog = (jansabha: Jansabha) => {
    setViewingJansabha(jansabha);
    setAttendeeFormData({
      name: "",
      email: "",
      phone: "",
      designation: "",
      organization: "",
    });
    setIsAttendeeDialogOpen(true);
  };

  const closeCreateDialog = () => {
    setIsCreateDialogOpen(false);
    setJansabhaFormData({});
    setJansabhaFormErrors({});
    setSelectedImageFile(null);
    setAgendaItems([]);
    if (imageInputRef.current) {
      imageInputRef.current.value = "";
    }
  };

  const closeEditDialog = () => {
    setIsEditDialogOpen(false);
    setEditingJansabha(null);
    setJansabhaFormData({});
    setJansabhaFormErrors({});
    setSelectedImageFile(null);
    if (imageInputRef.current) {
      imageInputRef.current.value = "";
    }
  };

  const closeViewDialog = () => {
    setIsViewDialogOpen(false);
    setViewingJansabha(null);
  };

  const closeDeleteDialog = () => {
    setIsDeleteDialogOpen(false);
    setDeletingJansabhaId(null);
  };

  const closeAgendaDialog = () => {
    setIsAgendaDialogOpen(false);
    setViewingJansabha(null);
  };

  const closeMinutesDialog = () => {
    setIsMinutesDialogOpen(false);
    setEditingAgendaItem(null);
  };

  const closeDocumentDialog = () => {
    setIsDocumentDialogOpen(false);
    setSelectedDocumentFile(null);
    if (documentInputRef.current) {
      documentInputRef.current.value = "";
    }
  };

  const closeAttendeeDialog = () => {
    setIsAttendeeDialogOpen(false);
    setAttendeeFormData({
      name: "",
      email: "",
      phone: "",
      designation: "",
      organization: "",
    });
  };

  const addAgendaItem = () => {
    const newId = agendaItems.length > 0 ? Math.max(...agendaItems.map(i => i.id)) + 1 : 1;
    setAgendaItems([...agendaItems, { 
      id: newId, 
      title: "", 
      description: "", 
      start_time: "", 
      end_time: "", 
      duration: "",
      priority: "medium" 
    }]);
  };

  const removeAgendaItem = (id: number) => {
    if (agendaItems.length > 1) {
      setAgendaItems(agendaItems.filter(item => item.id !== id));
    }
  };

  const updateAgendaItem = (id: number, field: string, value: string) => {
    setAgendaItems(agendaItems.map(item => {
      if (item.id === id) {
        const updated = { ...item, [field]: value };
        if (field === 'start_time' || field === 'end_time') {
          const start = field === 'start_time' ? value : item.start_time;
          const end = field === 'end_time' ? value : item.end_time;
          if (start && end) {
            try {
              const startDate = new Date(`1970-01-01T${start}`);
              const endDate = new Date(`1970-01-01T${end}`);
              const diffMinutes = Math.round((endDate.getTime() - startDate.getTime()) / 60000);
              if (diffMinutes > 0) {
                if (diffMinutes < 60) {
                  updated.duration = `${diffMinutes} mins`;
                } else {
                  const hours = Math.floor(diffMinutes / 60);
                  const mins = diffMinutes % 60;
                  updated.duration = mins > 0 ? `${hours}h ${mins}m` : `${hours}h`;
                }
              }
            } catch {
              updated.duration = "N/A";
            }
          }
        }
        return updated;
      }
      return item;
    }));
  };

  const validateForm = () => {
    const errors: Record<string, string> = {};
    if (!jansabhaFormData.title?.trim()) errors.title = "Title is required";
    if (!jansabhaFormData.meeting_date) errors.meeting_date = "Meeting date is required";
    if (!jansabhaFormData.venue?.trim()) errors.venue = "Venue is required";
    setJansabhaFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleCreate = async () => {
    if (!validateForm()) return;
    try {
      setJansabhaSubmitting(true);
      
      const formData = new FormData();
      
      if (jansabhaFormData.title) formData.append("title", jansabhaFormData.title);
      if (jansabhaFormData.description) formData.append("description", jansabhaFormData.description);
      if (jansabhaFormData.purpose) formData.append("purpose", jansabhaFormData.purpose);
      if (jansabhaFormData.meeting_date) formData.append("meeting_date", jansabhaFormData.meeting_date);
      if (jansabhaFormData.start_time) formData.append("start_time", jansabhaFormData.start_time);
      if (jansabhaFormData.end_time) formData.append("end_time", jansabhaFormData.end_time);
      if (jansabhaFormData.venue) formData.append("venue", jansabhaFormData.venue);
      if (jansabhaFormData.district) formData.append("district", jansabhaFormData.district);
      if (jansabhaFormData.constituency) formData.append("constituency", jansabhaFormData.constituency);
      if (jansabhaFormData.state) formData.append("state", jansabhaFormData.state);
      if (jansabhaFormData.organizer) formData.append("organizer", jansabhaFormData.organizer);
      if (jansabhaFormData.contact_person) formData.append("contact_person", jansabhaFormData.contact_person);
      if (jansabhaFormData.contact_phone) formData.append("contact_phone", jansabhaFormData.contact_phone);
      if (jansabhaFormData.contact_email) formData.append("contact_email", jansabhaFormData.contact_email);
      if (jansabhaFormData.expected_attendees) {
        formData.append("expected_attendees", String(jansabhaFormData.expected_attendees));
      }
      if (jansabhaFormData.status) formData.append("status", jansabhaFormData.status);
      
      if (selectedImageFile) {
        formData.append("image", selectedImageFile);
      }

      // Add agenda items
      const validAgendaItems = agendaItems
        .filter(item => item.title.trim() !== '')
        .map((item, index) => ({
          title: item.title.trim(),
          description: item.description || '',
          priority: item.priority as 'low' | 'medium' | 'high' | 'urgent',
          start_time: item.start_time || '',
          end_time: item.end_time || '',
          duration: item.duration || '',
          order: index + 1,
        }));

      if (validAgendaItems.length > 0) {
        formData.append("agenda_items", JSON.stringify(validAgendaItems));
      }

      await jansabhaAPI.create(formData);
      toast.success("Success", "Jan Sabha scheduled successfully.");
      await fetchJansabhas();
      closeCreateDialog();
    } catch (error: any) {
      console.error("Error creating jansabha:", error);
      toast.error("Error", error.response?.data?.detail || "Failed to create Jan Sabha.");
    } finally {
      setJansabhaSubmitting(false);
    }
  };

  const handleUpdate = async () => {
    if (!validateForm() || !editingJansabha) return;
    try {
      setJansabhaSubmitting(true);
      
      const formData = new FormData();
      
      if (jansabhaFormData.title) formData.append("title", jansabhaFormData.title);
      if (jansabhaFormData.description) formData.append("description", jansabhaFormData.description);
      if (jansabhaFormData.purpose) formData.append("purpose", jansabhaFormData.purpose);
      if (jansabhaFormData.meeting_date) formData.append("meeting_date", jansabhaFormData.meeting_date);
      if (jansabhaFormData.start_time) formData.append("start_time", jansabhaFormData.start_time);
      if (jansabhaFormData.end_time) formData.append("end_time", jansabhaFormData.end_time);
      if (jansabhaFormData.venue) formData.append("venue", jansabhaFormData.venue);
      if (jansabhaFormData.district) formData.append("district", jansabhaFormData.district);
      if (jansabhaFormData.constituency) formData.append("constituency", jansabhaFormData.constituency);
      if (jansabhaFormData.state) formData.append("state", jansabhaFormData.state);
      if (jansabhaFormData.organizer) formData.append("organizer", jansabhaFormData.organizer);
      if (jansabhaFormData.contact_person) formData.append("contact_person", jansabhaFormData.contact_person);
      if (jansabhaFormData.contact_phone) formData.append("contact_phone", jansabhaFormData.contact_phone);
      if (jansabhaFormData.contact_email) formData.append("contact_email", jansabhaFormData.contact_email);
      if (jansabhaFormData.expected_attendees) {
        formData.append("expected_attendees", String(jansabhaFormData.expected_attendees));
      }
      if (jansabhaFormData.status) formData.append("status", jansabhaFormData.status);
      
      if (selectedImageFile) {
        formData.append("image", selectedImageFile);
      }

      await jansabhaAPI.update(editingJansabha.id, formData);
      toast.success("Success", "Jan Sabha updated successfully.");
      await fetchJansabhas();
      closeEditDialog();
    } catch (error: any) {
      console.error("Error updating jansabha:", error);
      toast.error("Error", error.response?.data?.detail || "Failed to update Jan Sabha.");
    } finally {
      setJansabhaSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (!deletingJansabhaId) return;
    try {
      await jansabhaAPI.delete(deletingJansabhaId);
      toast.success("Success", "Jan Sabha deleted successfully.");
      await fetchJansabhas();
      closeDeleteDialog();
    } catch (error: any) {
      console.error("Error deleting jansabha:", error);
      toast.error("Error", error.response?.data?.detail || "Failed to delete Jan Sabha.");
    }
  };

  const handleUpdateMinutes = async () => {
    if (!editingAgendaItem || !editingAgendaItem.id) return;
    try {
      await jansabhaAPI.updateAgendaMinutes(
        editingAgendaItem.id, 
        editingAgendaItem.minutes || ""
      );
      toast.success("Success", "Minutes updated successfully.");
      await fetchJansabhas();
      closeMinutesDialog();
    } catch (error: any) {
      console.error("Error updating minutes:", error);
      toast.error("Error", error.response?.data?.detail || "Failed to update minutes.");
    }
  };

  const handleMarkAgendaComplete = async (agendaId: string) => {
    try {
      await jansabhaAPI.updateAgendaMinutes(agendaId, "Completed");
      toast.success("Success", "Agenda item marked as completed.");
      await fetchJansabhas();
    } catch (error: any) {
      console.error("Error marking agenda complete:", error);
      toast.error("Error", error.response?.data?.detail || "Failed to update agenda.");
    }
  };

  const handleDocumentUpload = async () => {
    if (!viewingJansabha || !selectedDocumentFile) {
      toast.error("Error", "Please select a file to upload.");
      return;
    }
    try {
      setJansabhaSubmitting(true);
      const formData = new FormData();
      formData.append("file", selectedDocumentFile);
      
      if (documentFormData.document_name) {
        formData.append("document_name", documentFormData.document_name);
      }
      if (documentFormData.document_type) {
        formData.append("document_type", documentFormData.document_type);
      }
      if (documentFormData.description) {
        formData.append("description", documentFormData.description);
      }

      await jansabhaAPI.addDocument(viewingJansabha.id, formData);
      toast.success("Success", "Document uploaded successfully.");
      await fetchJansabhas();
      closeDocumentDialog();
    } catch (error: any) {
      console.error("Error uploading document:", error);
      toast.error("Error", error.response?.data?.detail || "Failed to upload document.");
    } finally {
      setJansabhaSubmitting(false);
    }
  };

  const handleAddAttendee = async () => {
    if (!viewingJansabha) return;
    if (!attendeeFormData.name.trim()) {
      toast.error("Error", "Attendee name is required.");
      return;
    }
    try {
      await jansabhaAPI.addAttendee(viewingJansabha.id, attendeeFormData);
      toast.success("Success", "Attendee added successfully.");
      await fetchJansabhas();
      closeAttendeeDialog();
    } catch (error: any) {
      console.error("Error adding attendee:", error);
      toast.error("Error", error.response?.data?.detail || "Failed to add attendee.");
    }
  };

  const handleMarkAttendeePresent = async (attendeeId: string) => {
    try {
      await jansabhaAPI.markAttendeePresent(attendeeId);
      toast.success("Success", "Attendee marked as present.");
      await fetchJansabhas();
    } catch (error: any) {
      console.error("Error marking attendee present:", error);
      toast.error("Error", error.response?.data?.detail || "Failed to update attendee.");
    }
  };

  // ============================================================
  // RENDER FUNCTIONS
  // ============================================================

  const renderStatusBadge = (status: string) => {
    return (
      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(status)}`}>
        {getStatusLabel(status)}
      </span>
    );
  };

  const renderPriorityBadge = (priority: string) => {
    const Icon = getPriorityIcon(priority);
    return (
      <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(priority)}`}>
        <Icon size={10} />
        {getStatusLabel(priority)}
      </span>
    );
  };

  const renderStatsCards = () => {
    return (
      <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
        <StatsCard 
          title="Total Meetings" 
          value={jansabhaStats.total_meetings} 
          icon={CalendarDays} 
          color="#8b5cf6" 
        />
        <StatsCard 
          title="Upcoming" 
          value={jansabhaStats.upcoming} 
          icon={ClockIcon} 
          color="#f59e0b" 
        />
        <StatsCard 
          title="Completed" 
          value={jansabhaStats.completed} 
          icon={CheckCircle} 
          color="#22c55e" 
        />
        <StatsCard 
          title="Total Attendees" 
          value={jansabhaStats.total_attendees} 
          icon={Users} 
          color="#ef4444" 
        />
        <StatsCard 
          title="Registration Rate" 
          value={`${jansabhaStats.registration_rate}%`} 
          icon={TrendingUp} 
          color="#22c55e" 
        />
      </div>
    );
  };

  const renderCards = () => {
    if (jansabhasLoading) {
      return (
        <div className="flex items-center justify-center py-12">
          <Loader2 className="h-8 w-8 animate-spin text-slate-400" />
        </div>
      );
    }

    if (jansabhas.length === 0) {
      return (
        <div className="text-center py-12 bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700">
          <Calendar className="h-12 w-12 mx-auto mb-3 text-slate-300 dark:text-slate-600" />
          <p className="text-slate-500 dark:text-slate-400 font-medium">No Jan Sabhas found</p>
          <p className="text-sm text-slate-400 dark:text-slate-500">Click "Schedule Jan Sabha" to create one</p>
        </div>
      );
    }

    return (
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {jansabhas.map((jansabha) => (
          <JansabhaCard
            key={jansabha.id}
            jansabha={jansabha}
            onView={openViewDialog}
            onEdit={openEditDialog}
            onDelete={openDeleteDialog}
            onViewAgenda={openAgendaDialog}
          />
        ))}
      </div>
    );
  };

  // ============================================================
  // MAIN RENDER
  // ============================================================

  return (
    <div className="space-y-4">
      {/* Stats */}
      {renderStatsCards()}

      {/* Toolbar */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <Input
            placeholder="Search Jan Sabhas by title, venue..."
            value={jansabhaSearch}
            onChange={(e) => setJansabhaSearch(e.target.value)}
            className="pl-9 h-10 bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700"
            onKeyDown={(e) => e.key === "Enter" && fetchJansabhas()}
          />
        </div>
        <Select
          value={jansabhaStatusFilter}
          onValueChange={(v) => setJansabhaStatusFilter(v || "")}
        >
          <SelectTrigger className="w-[180px] h-10 bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700">
            <SelectValue placeholder="All Status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="">All Status</SelectItem>
            <SelectItem value="scheduled">Scheduled</SelectItem>
            <SelectItem value="ongoing">Ongoing</SelectItem>
            <SelectItem value="completed">Completed</SelectItem>
            <SelectItem value="cancelled">Cancelled</SelectItem>
          </SelectContent>
        </Select>
        <Button 
          variant="outline" 
          onClick={() => {
            setJansabhaPage(1);
            fetchJansabhas();
          }} 
          className="h-10 border-slate-200 dark:border-slate-700"
        >
          <RefreshCw className="h-4 w-4 mr-2" />
          Refresh
        </Button>
        <Button 
          onClick={openCreateDialog} 
          className="h-10 bg-gradient-to-r from-red-600 to-red-700 hover:from-red-700 hover:to-red-800 text-white"
        >
          <Plus className="h-4 w-4 mr-2" />
          Schedule Jan Sabha
        </Button>
      </div>

      {/* Cards */}
      {renderCards()}

      {/* Pagination */}
      {jansabhasTotal > jansabhasPerPage && (
        <div className="flex items-center justify-between">
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Showing {(jansabhaPage - 1) * jansabhasPerPage + 1} to{" "}
            {Math.min(jansabhaPage * jansabhasPerPage, jansabhasTotal)} of {jansabhasTotal}
          </p>
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              disabled={jansabhaPage === 1}
              onClick={() => setJansabhaPage((p) => p - 1)}
              className="border-slate-200 dark:border-slate-700"
            >
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <Button
              variant="outline"
              size="sm"
              disabled={jansabhaPage * jansabhasPerPage >= jansabhasTotal}
              onClick={() => setJansabhaPage((p) => p + 1)}
              className="border-slate-200 dark:border-slate-700"
            >
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
      )}

      {/* ============================================================
          CREATE DIALOG
          ============================================================ */}
      <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
        <DialogContent className="sm:max-w-[700px] max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-xl flex items-center gap-2">
              <Megaphone className="h-5 w-5 text-red-600" />
              Schedule New Jan Sabha
            </DialogTitle>
            <DialogDescription>
              Fill in the details below to schedule a new Jan Sabha meeting.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="title" className="text-sm font-medium">Title *</Label>
                <Input
                  id="title"
                  value={jansabhaFormData.title || ""}
                  onChange={(e) => setJansabhaFormData({...jansabhaFormData, title: e.target.value})}
                  placeholder="Enter meeting title"
                  className="h-10"
                />
                {jansabhaFormErrors.title && (
                  <p className="text-xs text-red-500">{jansabhaFormErrors.title}</p>
                )}
              </div>
              <div className="space-y-2">
                <Label htmlFor="meeting_date" className="text-sm font-medium">Date *</Label>
                <Input
                  id="meeting_date"
                  type="date"
                  value={jansabhaFormData.meeting_date || ""}
                  onChange={(e) => setJansabhaFormData({...jansabhaFormData, meeting_date: e.target.value})}
                  className="h-10"
                />
                {jansabhaFormErrors.meeting_date && (
                  <p className="text-xs text-red-500">{jansabhaFormErrors.meeting_date}</p>
                )}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="start_time" className="text-sm font-medium">Start Time</Label>
                <Input
                  id="start_time"
                  type="time"
                  value={jansabhaFormData.start_time || ""}
                  onChange={(e) => setJansabhaFormData({...jansabhaFormData, start_time: e.target.value})}
                  className="h-10"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="end_time" className="text-sm font-medium">End Time</Label>
                <Input
                  id="end_time"
                  type="time"
                  value={jansabhaFormData.end_time || ""}
                  onChange={(e) => setJansabhaFormData({...jansabhaFormData, end_time: e.target.value})}
                  className="h-10"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="venue" className="text-sm font-medium">Venue *</Label>
              <Input
                id="venue"
                value={jansabhaFormData.venue || ""}
                onChange={(e) => setJansabhaFormData({...jansabhaFormData, venue: e.target.value})}
                placeholder="Enter venue"
                className="h-10"
              />
              {jansabhaFormErrors.venue && (
                <p className="text-xs text-red-500">{jansabhaFormErrors.venue}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="purpose" className="text-sm font-medium">Purpose</Label>
              <Textarea
                id="purpose"
                value={jansabhaFormData.purpose || ""}
                onChange={(e) => setJansabhaFormData({...jansabhaFormData, purpose: e.target.value})}
                placeholder="Enter meeting purpose"
                rows={2}
                className="resize-none"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="organizer" className="text-sm font-medium">Organizer</Label>
                <Input
                  id="organizer"
                  value={jansabhaFormData.organizer || ""}
                  onChange={(e) => setJansabhaFormData({...jansabhaFormData, organizer: e.target.value})}
                  placeholder="Enter organizer name"
                  className="h-10"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="expected_attendees" className="text-sm font-medium">Expected Attendees</Label>
                <Input
                  id="expected_attendees"
                  type="number"
                  min="0"
                  value={jansabhaFormData.expected_attendees || ""}
                  onChange={(e) => setJansabhaFormData({...jansabhaFormData, expected_attendees: parseInt(e.target.value) || 0})}
                  placeholder="Number of attendees"
                  className="h-10"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="district" className="text-sm font-medium">District</Label>
                <Input
                  id="district"
                  value={jansabhaFormData.district || ""}
                  onChange={(e) => setJansabhaFormData({...jansabhaFormData, district: e.target.value})}
                  placeholder="Enter district"
                  className="h-10"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="constituency" className="text-sm font-medium">Constituency</Label>
                <Input
                  id="constituency"
                  value={jansabhaFormData.constituency || ""}
                  onChange={(e) => setJansabhaFormData({...jansabhaFormData, constituency: e.target.value})}
                  placeholder="Enter constituency"
                  className="h-10"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="contact_phone" className="text-sm font-medium">Contact Phone</Label>
                <Input
                  id="contact_phone"
                  value={jansabhaFormData.contact_phone || ""}
                  onChange={(e) => setJansabhaFormData({...jansabhaFormData, contact_phone: e.target.value})}
                  placeholder="Enter contact number"
                  className="h-10"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="contact_email" className="text-sm font-medium">Contact Email</Label>
                <Input
                  id="contact_email"
                  type="email"
                  value={jansabhaFormData.contact_email || ""}
                  onChange={(e) => setJansabhaFormData({...jansabhaFormData, contact_email: e.target.value})}
                  placeholder="Enter email"
                  className="h-10"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="image" className="text-sm font-medium">Meeting Image</Label>
              <Input
                id="image"
                type="file"
                ref={imageInputRef}
                onChange={(e) => {
                  if (e.target.files && e.target.files.length > 0) {
                    setSelectedImageFile(e.target.files[0]);
                  }
                }}
                className="h-10"
                accept="image/*"
              />
              {selectedImageFile && (
                <p className="text-xs text-green-600">
                  Selected: {selectedImageFile.name} ({formatFileSize(selectedImageFile.size)})
                </p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="status" className="text-sm font-medium">Status</Label>
              <Select
                value={jansabhaFormData.status || "scheduled"}
                onValueChange={(v) => setJansabhaFormData({...jansabhaFormData, status: v as any})}
              >
                <SelectTrigger className="h-10">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="scheduled">Scheduled</SelectItem>
                  <SelectItem value="ongoing">Ongoing</SelectItem>
                  <SelectItem value="completed">Completed</SelectItem>
                  <SelectItem value="cancelled">Cancelled</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Agenda Items */}
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <Label className="text-sm font-medium">Agenda Items</Label>
                <Button type="button" variant="outline" size="sm" onClick={addAgendaItem}>
                  <Plus className="h-4 w-4 mr-1" /> Add Item
                </Button>
              </div>

              {agendaItems.map((item, index) => (
                <div key={item.id} className="p-3 bg-slate-50 dark:bg-slate-800/50 rounded-lg border border-slate-200 dark:border-slate-700">
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-xs font-semibold text-slate-500">Item #{index + 1}</span>
                    {agendaItems.length > 1 && (
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        className="h-6 px-2 text-red-500 hover:text-red-600 hover:bg-red-50 text-xs"
                        onClick={() => removeAgendaItem(item.id)}
                      >
                        <X size={14} /> Remove
                      </Button>
                    )}
                  </div>

                  <div className="space-y-2">
                    <Input
                      placeholder="Agenda item title"
                      value={item.title}
                      onChange={(e) => updateAgendaItem(item.id, 'title', e.target.value)}
                      className="h-9 text-sm"
                    />

                    <div className="grid grid-cols-3 gap-2">
                      <div>
                        <Label className="text-[10px] text-slate-500 font-medium">Start Time</Label>
                        <Input
                          type="time"
                          value={item.start_time}
                          onChange={(e) => updateAgendaItem(item.id, 'start_time', e.target.value)}
                          className="h-8 text-xs"
                        />
                      </div>
                      <div>
                        <Label className="text-[10px] text-slate-500 font-medium">End Time</Label>
                        <Input
                          type="time"
                          value={item.end_time}
                          onChange={(e) => updateAgendaItem(item.id, 'end_time', e.target.value)}
                          className="h-8 text-xs"
                        />
                      </div>
                      <div>
                        <Label className="text-[10px] text-slate-500 font-medium">Duration</Label>
                        <Input
                          value={item.duration || "N/A"}
                          className="h-8 text-xs bg-slate-100 dark:bg-slate-700"
                          disabled
                        />
                      </div>
                    </div>

                    <Select
                      value={item.priority}
                      onValueChange={(v) => {
                        if (v) updateAgendaItem(item.id, 'priority', v);
                      }}
                    >
                      <SelectTrigger className="h-8 text-xs">
                        <SelectValue placeholder="Priority" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="urgent">? Urgent</SelectItem>
                        <SelectItem value="high">? High</SelectItem>
                        <SelectItem value="medium">? Medium</SelectItem>
                        <SelectItem value="low">? Low</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={closeCreateDialog}>Cancel</Button>
            <Button onClick={handleCreate} disabled={jansabhaSubmitting} className="bg-red-600 hover:bg-red-700 text-white">
              {jansabhaSubmitting ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <Calendar className="h-4 w-4 mr-2" />}
              Schedule Meeting
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* ============================================================
          VIEW DIALOG
          ============================================================ */}
      <Dialog open={isViewDialogOpen} onOpenChange={setIsViewDialogOpen}>
        <DialogContent className="sm:max-w-[700px] max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-xl flex items-center gap-2">
              <Eye className="h-5 w-5 text-blue-600" />
              Jan Sabha Details
            </DialogTitle>
            <DialogDescription>
              Complete information about the meeting.
            </DialogDescription>
          </DialogHeader>

          {viewingJansabha && (
            <div className="space-y-4 py-4">
              <div className="bg-slate-50 dark:bg-slate-800/50 rounded-lg p-4 border border-slate-200 dark:border-slate-700">
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="text-lg font-semibold text-slate-900 dark:text-white">
                      {viewingJansabha.title}
                    </h3>
                    <div className="flex items-center gap-2 mt-1">
                      {renderStatusBadge(viewingJansabha.status)}
                      <Badge variant="outline" className="text-xs">
                        {viewingJansabha.registered_attendees} / {viewingJansabha.expected_attendees || 0} attendees
                      </Badge>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-xs text-slate-500">Created</div>
                    <div className="text-sm font-medium text-slate-700 dark:text-slate-300">
                      {formatDateTime(viewingJansabha.created_at)}
                    </div>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <Label className="text-xs text-slate-500">Date</Label>
                  <div className="text-sm font-medium text-slate-900 dark:text-white">
                    {formatDate(viewingJansabha.meeting_date)}
                  </div>
                </div>
                <div className="space-y-1">
                  <Label className="text-xs text-slate-500">Time</Label>
                  <div className="text-sm font-medium text-slate-900 dark:text-white">
                    {viewingJansabha.start_time ? `${formatTime(viewingJansabha.start_time)} - ${formatTime(viewingJansabha.end_time)}` : "TBD"}
                  </div>
                </div>
              </div>

              <div className="space-y-1">
                <Label className="text-xs text-slate-500">Venue</Label>
                <div className="text-sm text-slate-900 dark:text-white flex items-center gap-2">
                  <MapPin className="h-4 w-4 text-slate-400" />
                  {viewingJansabha.venue}
                </div>
              </div>

              <div className="space-y-1">
                <Label className="text-xs text-slate-500">Purpose</Label>
                <div className="text-sm text-slate-900 dark:text-white p-2 bg-white dark:bg-slate-800 rounded border border-slate-200 dark:border-slate-700">
                  {viewingJansabha.purpose || "No purpose specified."}
                </div>
              </div>

              {viewingJansabha.key_highlights && viewingJansabha.key_highlights.length > 0 && (
                <div className="space-y-1">
                  <Label className="text-xs text-slate-500">Key Highlights</Label>
                  <div className="space-y-1">
                    {viewingJansabha.key_highlights.map((highlight, i) => (
                      <div key={i} className="flex items-start gap-2 text-sm p-1.5 bg-white dark:bg-slate-800 rounded">
                        <Star className="h-4 w-4 text-yellow-500 mt-0.5" />
                        <span className="text-slate-700 dark:text-slate-300">{highlight}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {viewingJansabha.attendees && viewingJansabha.attendees.length > 0 && (
                <div className="space-y-1">
                  <Label className="text-xs text-slate-500">Attendees ({viewingJansabha.attendees.length})</Label>
                  <div className="space-y-1 max-h-40 overflow-y-auto">
                    {viewingJansabha.attendees.map((attendee) => (
                      <div key={attendee.id} className="flex items-center justify-between text-sm p-2 bg-white dark:bg-slate-800 rounded border border-slate-200 dark:border-slate-700">
                        <div>
                          <span className="font-medium text-slate-900 dark:text-white">{attendee.name}</span>
                          {attendee.designation && (
                            <span className="text-xs text-slate-500 ml-2">{attendee.designation}</span>
                          )}
                        </div>
                        <div className="flex items-center gap-2">
                          {attendee.is_present ? (
                            <Badge variant="default" className="bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400">
                              Present
                            </Badge>
                          ) : (
                            <Button
                              variant="ghost"
                              size="sm"
                              className="h-6 px-2 text-xs text-blue-600 hover:text-blue-700"
                              onClick={() => handleMarkAttendeePresent(attendee.id)}
                            >
                              <UserCheck className="h-3 w-3 mr-1" /> Mark Present
                            </Button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {viewingJansabha.documents && viewingJansabha.documents.length > 0 && (
                <div className="space-y-1">
                  <Label className="text-xs text-slate-500">Documents</Label>
                  <div className="space-y-1">
                    {viewingJansabha.documents.map((doc) => (
                      <div key={doc.id} className="flex items-center justify-between text-sm p-2 bg-white dark:bg-slate-800 rounded border border-slate-200 dark:border-slate-700">
                        <div className="flex items-center gap-2">
                          <FileText className="h-4 w-4 text-blue-600" />
                          <span className="text-slate-700 dark:text-slate-300">{doc.document_name}</span>
                          <span className="text-xs text-slate-400">{formatFileSize(doc.file_size)}</span>
                        </div>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-6 w-6 text-blue-600 hover:text-blue-700"
                          onClick={() => window.open(doc.document_url, '_blank')}
                        >
                          <Download className="h-3 w-3" />
                        </Button>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          <DialogFooter className="flex-wrap gap-2">
            {viewingJansabha && (
              <>
                <Button variant="outline" onClick={() => {
                  closeViewDialog();
                  openAgendaDialog(viewingJansabha);
                }}>
                  <ClipboardList className="h-4 w-4 mr-2" />
                  Agenda
                </Button>
                <Button variant="outline" onClick={() => {
                  closeViewDialog();
                  openAttendeeDialog(viewingJansabha);
                }}>
                  <UserPlus className="h-4 w-4 mr-2" />
                  Add Attendee
                </Button>
                <Button variant="outline" onClick={() => {
                  closeViewDialog();
                  openDocumentDialog(viewingJansabha);
                }}>
                  <Upload className="h-4 w-4 mr-2" />
                  Upload Document
                </Button>
                <Button className="bg-blue-600 hover:bg-blue-700 text-white" onClick={() => {
                  closeViewDialog();
                  openEditDialog(viewingJansabha);
                }}>
                  <Pencil className="h-4 w-4 mr-2" />
                  Edit
                </Button>
              </>
            )}
            <Button variant="outline" onClick={closeViewDialog}>Close</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* ============================================================
          AGENDA DIALOG
          ============================================================ */}
      <Dialog open={isAgendaDialogOpen} onOpenChange={setIsAgendaDialogOpen}>
        <DialogContent className="sm:max-w-[700px] max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-xl flex items-center gap-2">
              <ClipboardList className="h-5 w-5 text-blue-600" />
              Agenda & Minutes
            </DialogTitle>
            <DialogDescription>
              Manage agenda items and minutes for "{viewingJansabha?.title}"
            </DialogDescription>
          </DialogHeader>

          {viewingJansabha && (
            <div className="space-y-4 py-4">
              {viewingJansabha.agenda_items && viewingJansabha.agenda_items.length > 0 ? (
                <div className="space-y-3">
                  {viewingJansabha.agenda_items.map((item, index) => {
                    const PriorityIcon = getPriorityIcon(item.priority);
                    return (
                      <div key={item.id} className={`p-4 rounded-lg border-2 ${
                        item.status === 'completed' 
                          ? 'border-green-200 bg-green-50 dark:bg-green-900/20 dark:border-green-700' 
                          : item.status === 'in_progress' 
                            ? 'border-yellow-200 bg-yellow-50 dark:bg-yellow-900/20 dark:border-yellow-700'
                            : 'border-slate-200 bg-white dark:bg-slate-800 dark:border-slate-700'
                      }`}>
                        <div className="flex justify-between items-start">
                          <div className="flex items-center gap-3">
                            <span className="text-xs font-bold text-slate-500 bg-slate-200 dark:bg-slate-700 px-2 py-0.5 rounded">
                              #{index + 1}
                            </span>
                            <h4 className="font-semibold text-slate-900 dark:text-white">{item.title}</h4>
                          </div>
                          <div className="flex items-center gap-2">
                            {renderPriorityBadge(item.priority)}
                            {renderStatusBadge(item.status)}
                          </div>
                        </div>

                        {item.description && (
                          <p className="text-sm text-slate-600 dark:text-slate-400 mt-2 ml-9">
                            {item.description}
                          </p>
                        )}

                        <div className="flex items-center gap-3 text-xs text-slate-500 dark:text-slate-400 mt-2 ml-9">
                          <Clock size={14} />
                          <span>{item.start_time || 'TBD'} - {item.end_time || 'TBD'}</span>
                          <span className="bg-slate-100 dark:bg-slate-700 px-2 py-0.5 rounded">
                            {item.duration || 'N/A'}
                          </span>
                        </div>

                        {item.minutes && (
                          <div className="mt-3 ml-9 p-3 bg-white dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-600">
                            <div className="flex items-start gap-2">
                              <MessageSquare className="h-4 w-4 text-slate-400 mt-0.5" />
                              <div>
                                <span className="text-xs font-semibold text-slate-500">Minutes:</span>
                                <p className="text-sm text-slate-700 dark:text-slate-300 mt-0.5">{item.minutes}</p>
                              </div>
                            </div>
                          </div>
                        )}

                        <div className="flex gap-2 mt-3 ml-9">
                          {item.status !== 'completed' && (
                            <Button
                              variant="outline"
                              size="sm"
                              className="h-7 text-xs text-green-600 border-green-300 hover:bg-green-50"
                              onClick={() => handleMarkAgendaComplete(item.id)}
                            >
                              <CheckCircle className="h-3 w-3 mr-1" /> Mark Complete
                            </Button>
                          )}
                          <Button
                            variant="outline"
                            size="sm"
                            className="h-7 text-xs"
                            onClick={() => {
                              setEditingAgendaItem(item);
                              setIsMinutesDialogOpen(true);
                            }}
                          >
                            <Pencil className="h-3 w-3 mr-1" /> Edit Minutes
                          </Button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="text-center py-8 text-slate-500">
                  <ClipboardList className="h-12 w-12 mx-auto mb-3 text-slate-300" />
                  <p>No agenda items</p>
                </div>
              )}
            </div>
          )}

          <DialogFooter>
            <Button variant="outline" onClick={closeAgendaDialog}>Close</Button>
            {viewingJansabha && (
              <Button className="bg-blue-600 hover:bg-blue-700 text-white" onClick={() => {
                closeAgendaDialog();
                openAttendeeDialog(viewingJansabha);
              }}>
                <UserPlus className="h-4 w-4 mr-2" />
                Add Attendee
              </Button>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* ============================================================
          MINUTES DIALOG
          ============================================================ */}
      <Dialog open={isMinutesDialogOpen} onOpenChange={setIsMinutesDialogOpen}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle className="text-xl flex items-center gap-2">
              <MessageSquare className="h-5 w-5 text-blue-600" />
              Edit Minutes
            </DialogTitle>
            <DialogDescription>
              Update minutes for "{editingAgendaItem?.title}"
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="minutes" className="text-sm font-medium">Minutes</Label>
              <Textarea
                id="minutes"
                value={editingAgendaItem?.minutes || ""}
                onChange={(e) => setEditingAgendaItem({...editingAgendaItem!, minutes: e.target.value})}
                placeholder="Enter detailed minutes..."
                rows={6}
                className="resize-none"
              />
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={closeMinutesDialog}>Cancel</Button>
            <Button onClick={handleUpdateMinutes} className="bg-blue-600 hover:bg-blue-700 text-white">
              <Save className="h-4 w-4 mr-2" />
              Save Minutes
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* ============================================================
          DOCUMENT UPLOAD DIALOG
          ============================================================ */}
      <Dialog open={isDocumentDialogOpen} onOpenChange={setIsDocumentDialogOpen}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle className="text-xl flex items-center gap-2">
              <Upload className="h-5 w-5 text-blue-600" />
              Upload Document
            </DialogTitle>
            <DialogDescription>
              Upload a document for "{viewingJansabha?.title}"
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="doc_file" className="text-sm font-medium">Document File *</Label>
              <Input
                id="doc_file"
                type="file"
                ref={documentInputRef}
                onChange={(e) => {
                  if (e.target.files && e.target.files.length > 0) {
                    setSelectedDocumentFile(e.target.files[0]);
                    if (!documentFormData.document_name) {
                      setDocumentFormData({
                        ...documentFormData,
                        document_name: e.target.files[0].name
                      });
                    }
                  }
                }}
                className="h-10"
                accept="*/*"
              />
              {selectedDocumentFile && (
                <p className="text-xs text-green-600">
                  Selected: {selectedDocumentFile.name} ({formatFileSize(selectedDocumentFile.size)})
                </p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="doc_name" className="text-sm font-medium">Document Name</Label>
              <Input
                id="doc_name"
                value={documentFormData.document_name}
                onChange={(e) => setDocumentFormData({...documentFormData, document_name: e.target.value})}
                placeholder="Enter document name"
                className="h-10"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="doc_type" className="text-sm font-medium">Document Type</Label>
              <Select
                value={documentFormData.document_type}
                onValueChange={(v) => setDocumentFormData({...documentFormData, document_type: v || ""})}
              >
                <SelectTrigger className="h-10">
                  <SelectValue placeholder="Select document type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Agenda">Agenda</SelectItem>
                  <SelectItem value="Minutes">Minutes</SelectItem>
                  <SelectItem value="Presentation">Presentation</SelectItem>
                  <SelectItem value="Report">Report</SelectItem>
                  <SelectItem value="Other">Other</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="doc_description" className="text-sm font-medium">Description</Label>
              <Textarea
                id="doc_description"
                value={documentFormData.description}
                onChange={(e) => setDocumentFormData({...documentFormData, description: e.target.value})}
                placeholder="Enter document description"
                rows={2}
                className="resize-none"
              />
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={closeDocumentDialog}>Cancel</Button>
            <Button onClick={handleDocumentUpload} disabled={jansabhaSubmitting} className="bg-blue-600 hover:bg-blue-700 text-white">
              {jansabhaSubmitting ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <Upload className="h-4 w-4 mr-2" />}
              Upload Document
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* ============================================================
          ATTENDEE DIALOG
          ============================================================ */}
      <Dialog open={isAttendeeDialogOpen} onOpenChange={setIsAttendeeDialogOpen}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle className="text-xl flex items-center gap-2">
              <UserPlus className="h-5 w-5 text-blue-600" />
              Add Attendee
            </DialogTitle>
            <DialogDescription>
              Add a new attendee to "{viewingJansabha?.title}"
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="attendee_name" className="text-sm font-medium">Name *</Label>
              <Input
                id="attendee_name"
                value={attendeeFormData.name}
                onChange={(e) => setAttendeeFormData({...attendeeFormData, name: e.target.value})}
                placeholder="Enter attendee name"
                className="h-10"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="attendee_email" className="text-sm font-medium">Email</Label>
              <Input
                id="attendee_email"
                type="email"
                value={attendeeFormData.email}
                onChange={(e) => setAttendeeFormData({...attendeeFormData, email: e.target.value})}
                placeholder="Enter email address"
                className="h-10"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="attendee_phone" className="text-sm font-medium">Phone</Label>
              <Input
                id="attendee_phone"
                value={attendeeFormData.phone}
                onChange={(e) => setAttendeeFormData({...attendeeFormData, phone: e.target.value})}
                placeholder="Enter phone number"
                className="h-10"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="attendee_designation" className="text-sm font-medium">Designation</Label>
              <Input
                id="attendee_designation"
                value={attendeeFormData.designation}
                onChange={(e) => setAttendeeFormData({...attendeeFormData, designation: e.target.value})}
                placeholder="Enter designation"
                className="h-10"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="attendee_organization" className="text-sm font-medium">Organization</Label>
              <Input
                id="attendee_organization"
                value={attendeeFormData.organization}
                onChange={(e) => setAttendeeFormData({...attendeeFormData, organization: e.target.value})}
                placeholder="Enter organization"
                className="h-10"
              />
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={closeAttendeeDialog}>Cancel</Button>
            <Button onClick={handleAddAttendee} className="bg-blue-600 hover:bg-blue-700 text-white">
              <UserPlus className="h-4 w-4 mr-2" />
              Add Attendee
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* ============================================================
          DELETE DIALOG
          ============================================================ */}
      <Dialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <DialogContent className="sm:max-w-[400px]">
          <DialogHeader>
            <DialogTitle className="text-xl flex items-center gap-2 text-red-600">
              <Trash2 className="h-5 w-5" />
              Delete Jan Sabha
            </DialogTitle>
            <DialogDescription>
              Are you sure you want to delete this Jan Sabha? This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="gap-2">
            <Button variant="outline" onClick={closeDeleteDialog}>Cancel</Button>
            <Button onClick={handleDelete} className="bg-red-600 hover:bg-red-700 text-white">
              Delete
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

export default JansabhaModule;