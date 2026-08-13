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
  Eye,
  Users,
  Phone,
  Mail,
  DoorOpen,
  DoorClosed,
  X,
  Loader2,
  UserCheck,
  UserX,
  Save,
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
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { motion } from "framer-motion";

// ============================================================
// TYPES
// ============================================================

interface Visitor {
  id: string;
  full_name: string;
  age?: number;
  date_of_birth?: string;
  gender?: string;
  email?: string;
  phone: string;
  alternate_phone?: string;
  address?: string;
  village?: string;
  district?: string;
  constituency?: string;
  state?: string;
  pincode?: string;
  id_proof_type?: string;
  id_proof_number?: string;
  purpose?: string;
  duration?: string;
  expected_duration?: string;
  visit_date?: string;
  visit_time?: string;
  status: "pending" | "in_progress" | "completed" | "cancelled";
  client_id: string;
  created_by?: string;
  updated_by?: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
  files?: any[];
  check_ins?: any[];
}

interface VisitorListResponse {
  total: number;
  skip: number;
  limit: number;
  has_more: boolean;
  items: Visitor[];
}

// ============================================================
// HELPER FUNCTIONS
// ============================================================

const getStatusColor = (status: string) => {
  const map: Record<string, string> = {
    pending: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400",
    in_progress: "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400",
    completed: "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400",
    cancelled: "bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-400",
  };
  return map[status] || map.pending;
};

const getStatusLabel = (status: string) => {
  const map: Record<string, string> = {
    pending: "Pending",
    in_progress: "In Progress",
    completed: "Completed",
    cancelled: "Cancelled",
  };
  return map[status] || status;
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

// ============================================================
// MAIN VISITORS MODULE COMPONENT
// ============================================================

interface VisitorsModuleProps {
  clientId: string;
  visitorAPI: any;
  toast: {
    success: (title: string, description?: string) => void;
    error: (title: string, description?: string) => void;
  };
}

export function VisitorsModule({ clientId, visitorAPI, toast }: VisitorsModuleProps) {
  // ============================================================
  // STATE
  // ============================================================
  const [visitors, setVisitors] = useState<Visitor[]>([]);
  const [visitorsTotal, setVisitorsTotal] = useState(0);
  const [visitorsLoading, setVisitorsLoading] = useState(false);
  const [visitorSearch, setVisitorSearch] = useState("");
  const [visitorStatusFilter, setVisitorStatusFilter] = useState<string>("");
  const [visitorPage, setVisitorPage] = useState(1);
  const visitorsPerPage = 10;

  // Dialog states
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [isViewDialogOpen, setIsViewDialogOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  
  // Form states
  const [editingVisitor, setEditingVisitor] = useState<Visitor | null>(null);
  const [viewingVisitor, setViewingVisitor] = useState<Visitor | null>(null);
  const [deletingVisitorId, setDeletingVisitorId] = useState<string | null>(null);
  const [visitorFormData, setVisitorFormData] = useState<Partial<Visitor>>({});
  const [visitorFormErrors, setVisitorFormErrors] = useState<Record<string, string>>({});
  const [visitorSubmitting, setVisitorSubmitting] = useState(false);

  // ============================================================
  // FETCH FUNCTIONS
  // ============================================================

  const fetchVisitors = useCallback(async () => {
    if (!clientId) return;
    try {
      setVisitorsLoading(true);
      const response = await visitorAPI.getAll({
        client_id: clientId,
        skip: (visitorPage - 1) * visitorsPerPage,
        limit: visitorsPerPage,
        status: visitorStatusFilter || undefined,
        search: visitorSearch || undefined,
      });
      setVisitors(response.items);
      setVisitorsTotal(response.total);
    } catch (error) {
      console.error("Error fetching visitors:", error);
      toast.error("Error", "Failed to fetch visitors. Please try again.");
    } finally {
      setVisitorsLoading(false);
    }
  }, [clientId, visitorPage, visitorStatusFilter, visitorSearch]);

  useEffect(() => {
    fetchVisitors();
  }, [fetchVisitors]);

  // ============================================================
  // HANDLERS
  // ============================================================

  const openCreateDialog = () => {
    setVisitorFormData({
      client_id: clientId,
      status: "pending",
      is_active: true,
    });
    setVisitorFormErrors({});
    setIsCreateDialogOpen(true);
  };

  const openEditDialog = (visitor: Visitor) => {
    setEditingVisitor(visitor);
    setVisitorFormData(visitor);
    setVisitorFormErrors({});
    setIsEditDialogOpen(true);
  };

  const openViewDialog = (visitor: Visitor) => {
    setViewingVisitor(visitor);
    setIsViewDialogOpen(true);
  };

  const openDeleteDialog = (id: string) => {
    setDeletingVisitorId(id);
    setIsDeleteDialogOpen(true);
  };

  const closeCreateDialog = () => {
    setIsCreateDialogOpen(false);
    setVisitorFormData({});
    setVisitorFormErrors({});
  };

  const closeEditDialog = () => {
    setIsEditDialogOpen(false);
    setEditingVisitor(null);
    setVisitorFormData({});
    setVisitorFormErrors({});
  };

  const closeViewDialog = () => {
    setIsViewDialogOpen(false);
    setViewingVisitor(null);
  };

  const closeDeleteDialog = () => {
    setIsDeleteDialogOpen(false);
    setDeletingVisitorId(null);
  };

  const validateForm = () => {
    const errors: Record<string, string> = {};
    if (!visitorFormData.full_name?.trim()) errors.full_name = "Full name is required";
    if (!visitorFormData.phone?.trim()) errors.phone = "Phone number is required";
    if (visitorFormData.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(visitorFormData.email)) {
      errors.email = "Invalid email format";
    }
    setVisitorFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleCreate = async () => {
    if (!validateForm()) return;
    try {
      setVisitorSubmitting(true);
      const data = { ...visitorFormData, client_id: clientId };
      await visitorAPI.create(data);
      toast.success("Success", "Visitor registered successfully.");
      await fetchVisitors();
      closeCreateDialog();
    } catch (error: any) {
      console.error("Error creating visitor:", error);
      toast.error("Error", error.response?.data?.detail || "Failed to create visitor.");
    } finally {
      setVisitorSubmitting(false);
    }
  };

  const handleUpdate = async () => {
    if (!validateForm() || !editingVisitor) return;
    try {
      setVisitorSubmitting(true);
      const data = { ...visitorFormData, client_id: clientId };
      await visitorAPI.update(editingVisitor.id, data);
      toast.success("Success", "Visitor updated successfully.");
      await fetchVisitors();
      closeEditDialog();
    } catch (error: any) {
      console.error("Error updating visitor:", error);
      toast.error("Error", error.response?.data?.detail || "Failed to update visitor.");
    } finally {
      setVisitorSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (!deletingVisitorId) return;
    try {
      await visitorAPI.delete(deletingVisitorId);
      toast.success("Success", "Visitor deleted successfully.");
      await fetchVisitors();
      closeDeleteDialog();
    } catch (error: any) {
      console.error("Error deleting visitor:", error);
      toast.error("Error", error.response?.data?.detail || "Failed to delete visitor.");
    }
  };

  const handleCheckIn = async (id: string) => {
    try {
      await visitorAPI.checkIn(id, {});
      toast.success("Success", "Visitor checked in successfully.");
      await fetchVisitors();
    } catch (error: any) {
      console.error("Error checking in:", error);
      toast.error("Error", error.response?.data?.detail || "Failed to check in visitor.");
    }
  };

  const handleCheckOut = async (id: string) => {
    try {
      await visitorAPI.checkOut(id);
      toast.success("Success", "Visitor checked out successfully.");
      await fetchVisitors();
    } catch (error: any) {
      console.error("Error checking out:", error);
      toast.error("Error", error.response?.data?.detail || "Failed to check out visitor.");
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

  const renderTable = () => {
    if (visitorsLoading) {
      return (
        <div className="flex items-center justify-center py-12">
          <Loader2 className="h-8 w-8 animate-spin text-slate-400" />
        </div>
      );
    }

    if (visitors.length === 0) {
      return (
        <div className="text-center py-12 bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700">
          <Users className="h-12 w-12 mx-auto mb-3 text-slate-300 dark:text-slate-600" />
          <p className="text-slate-500 dark:text-slate-400 font-medium">No visitors found</p>
          <p className="text-sm text-slate-400 dark:text-slate-500">Click "Register Visitor" to add one</p>
        </div>
      );
    }

    return (
      <div className="rounded-xl border border-slate-200 dark:border-slate-700 overflow-hidden bg-white dark:bg-slate-800">
        <Table>
          <TableHeader>
            <TableRow className="bg-slate-50 dark:bg-slate-800/50">
              <TableHead className="font-semibold text-slate-600 dark:text-slate-300">Name</TableHead>
              <TableHead className="font-semibold text-slate-600 dark:text-slate-300">Phone</TableHead>
              <TableHead className="font-semibold text-slate-600 dark:text-slate-300">Village</TableHead>
              <TableHead className="font-semibold text-slate-600 dark:text-slate-300">Visit Date</TableHead>
              <TableHead className="font-semibold text-slate-600 dark:text-slate-300">Status</TableHead>
              <TableHead className="font-semibold text-slate-600 dark:text-slate-300">Check-in</TableHead>
              <TableHead className="text-right font-semibold text-slate-600 dark:text-slate-300">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {visitors.map((visitor) => (
              <TableRow key={visitor.id} className="hover:bg-slate-50 dark:hover:bg-slate-700/50 transition-colors">
                <TableCell>
                  <div>
                    <div className="font-medium text-slate-900 dark:text-white">{visitor.full_name}</div>
                    {visitor.email && (
                      <div className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1">
                        <Mail className="h-3 w-3" />
                        {visitor.email}
                      </div>
                    )}
                  </div>
                </TableCell>
                <TableCell>
                  <div className="flex items-center gap-1">
                    <Phone className="h-3 w-3 text-slate-400" />
                    <span className="text-slate-700 dark:text-slate-300">{visitor.phone}</span>
                  </div>
                  {visitor.alternate_phone && (
                    <div className="text-xs text-slate-400">{visitor.alternate_phone}</div>
                  )}
                </TableCell>
                <TableCell>
                  {visitor.village || "N/A"}
                  {visitor.district && (
                    <div className="text-xs text-slate-400">{visitor.district}</div>
                  )}
                </TableCell>
                <TableCell>
                  {visitor.visit_date ? formatDate(visitor.visit_date) : "N/A"}
                  {visitor.visit_time && (
                    <div className="text-xs text-slate-400">{visitor.visit_time}</div>
                  )}
                </TableCell>
                <TableCell>{renderStatusBadge(visitor.status)}</TableCell>
                <TableCell>
                  {visitor.check_ins && visitor.check_ins.length > 0 ? (
                    <div className="flex items-center gap-1">
                      {visitor.check_ins[visitor.check_ins.length - 1].check_out_time ? (
                        <>
                          <DoorClosed className="h-4 w-4 text-green-600" />
                          <span className="text-green-600 text-sm font-medium">Checked Out</span>
                        </>
                      ) : (
                        <>
                          <DoorOpen className="h-4 w-4 text-blue-600" />
                          <span className="text-blue-600 text-sm font-medium">Checked In</span>
                        </>
                      )}
                    </div>
                  ) : (
                    <span className="text-slate-400 text-sm">Not checked in</span>
                  )}
                </TableCell>
                <TableCell className="text-right">
                  <div className="flex items-center justify-end gap-1">
                    {visitor.status !== "completed" && visitor.status !== "cancelled" && (
                      <>
                        {(!visitor.check_ins || visitor.check_ins.length === 0 || 
                          visitor.check_ins[visitor.check_ins.length - 1].check_out_time) ? (
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8 text-green-600 hover:text-green-700 hover:bg-green-50 dark:hover:bg-green-900/20"
                            onClick={() => handleCheckIn(visitor.id)}
                            title="Check In"
                          >
                            <DoorOpen className="h-4 w-4" />
                          </Button>
                        ) : (
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8 text-orange-600 hover:text-orange-700 hover:bg-orange-50 dark:hover:bg-orange-900/20"
                            onClick={() => handleCheckOut(visitor.id)}
                            title="Check Out"
                          >
                            <DoorClosed className="h-4 w-4" />
                          </Button>
                        )}
                      </>
                    )}
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8 text-blue-600 hover:text-blue-700 hover:bg-blue-50 dark:hover:bg-blue-900/20"
                      onClick={() => openViewDialog(visitor)}
                      title="View Details"
                    >
                      <Eye className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8 text-blue-600 hover:text-blue-700 hover:bg-blue-50 dark:hover:bg-blue-900/20"
                      onClick={() => openEditDialog(visitor)}
                      title="Edit"
                    >
                      <Pencil className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8 text-red-600 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-900/20"
                      onClick={() => openDeleteDialog(visitor.id)}
                      title="Delete"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    );
  };

  // ============================================================
  // MAIN RENDER
  // ============================================================

  return (
    <div className="space-y-4">
      {/* Toolbar */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <Input
            placeholder="Search visitors by name, phone, village..."
            value={visitorSearch}
            onChange={(e) => setVisitorSearch(e.target.value)}
            className="pl-9 h-10 bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700"
            onKeyDown={(e) => e.key === "Enter" && fetchVisitors()}
          />
        </div>
        <Select
          value={visitorStatusFilter}
          onValueChange={(v) => setVisitorStatusFilter(v || "")}
        >
          <SelectTrigger className="w-[180px] h-10 bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700">
            <SelectValue placeholder="All Status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="">All Status</SelectItem>
            <SelectItem value="pending">Pending</SelectItem>
            <SelectItem value="in_progress">In Progress</SelectItem>
            <SelectItem value="completed">Completed</SelectItem>
            <SelectItem value="cancelled">Cancelled</SelectItem>
          </SelectContent>
        </Select>
        <Button 
          variant="outline" 
          onClick={() => {
            setVisitorPage(1);
            fetchVisitors();
          }} 
          className="h-10 border-slate-200 dark:border-slate-700"
        >
          <RefreshCw className="h-4 w-4 mr-2" />
          Refresh
        </Button>
        <Button 
          onClick={openCreateDialog} 
          className="h-10 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white"
        >
          <Plus className="h-4 w-4 mr-2" />
          Register Visitor
        </Button>
      </div>

      {/* Table */}
      {renderTable()}

      {/* Pagination */}
      {visitorsTotal > visitorsPerPage && (
        <div className="flex items-center justify-between">
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Showing {(visitorPage - 1) * visitorsPerPage + 1} to{" "}
            {Math.min(visitorPage * visitorsPerPage, visitorsTotal)} of {visitorsTotal}
          </p>
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              disabled={visitorPage === 1}
              onClick={() => setVisitorPage((p) => p - 1)}
              className="border-slate-200 dark:border-slate-700"
            >
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <Button
              variant="outline"
              size="sm"
              disabled={visitorPage * visitorsPerPage >= visitorsTotal}
              onClick={() => setVisitorPage((p) => p + 1)}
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
        <DialogContent className="sm:max-w-[600px] max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-xl flex items-center gap-2">
              <Users className="h-5 w-5 text-blue-600" />
              Register New Visitor
            </DialogTitle>
            <DialogDescription>
              Enter the visitor details below. All fields marked with * are required.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="full_name" className="text-sm font-medium">
                  Full Name *
                </Label>
                <Input
                  id="full_name"
                  value={visitorFormData.full_name || ""}
                  onChange={(e) => setVisitorFormData({...visitorFormData, full_name: e.target.value})}
                  placeholder="Enter full name"
                  className="h-10"
                />
                {visitorFormErrors.full_name && (
                  <p className="text-xs text-red-500">{visitorFormErrors.full_name}</p>
                )}
              </div>
              <div className="space-y-2">
                <Label htmlFor="phone" className="text-sm font-medium">
                  Phone Number *
                </Label>
                <Input
                  id="phone"
                  value={visitorFormData.phone || ""}
                  onChange={(e) => setVisitorFormData({...visitorFormData, phone: e.target.value})}
                  placeholder="Enter phone number"
                  className="h-10"
                />
                {visitorFormErrors.phone && (
                  <p className="text-xs text-red-500">{visitorFormErrors.phone}</p>
                )}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="email" className="text-sm font-medium">Email</Label>
                <Input
                  id="email"
                  type="email"
                  value={visitorFormData.email || ""}
                  onChange={(e) => setVisitorFormData({...visitorFormData, email: e.target.value})}
                  placeholder="Enter email address"
                  className="h-10"
                />
                {visitorFormErrors.email && (
                  <p className="text-xs text-red-500">{visitorFormErrors.email}</p>
                )}
              </div>
              <div className="space-y-2">
                <Label htmlFor="alternate_phone" className="text-sm font-medium">Alternate Phone</Label>
                <Input
                  id="alternate_phone"
                  value={visitorFormData.alternate_phone || ""}
                  onChange={(e) => setVisitorFormData({...visitorFormData, alternate_phone: e.target.value})}
                  placeholder="Enter alternate phone"
                  className="h-10"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="address" className="text-sm font-medium">Address</Label>
              <Textarea
                id="address"
                value={visitorFormData.address || ""}
                onChange={(e) => setVisitorFormData({...visitorFormData, address: e.target.value})}
                placeholder="Enter full address"
                rows={2}
                className="resize-none"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="village" className="text-sm font-medium">Village</Label>
                <Input
                  id="village"
                  value={visitorFormData.village || ""}
                  onChange={(e) => setVisitorFormData({...visitorFormData, village: e.target.value})}
                  placeholder="Enter village"
                  className="h-10"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="district" className="text-sm font-medium">District</Label>
                <Input
                  id="district"
                  value={visitorFormData.district || ""}
                  onChange={(e) => setVisitorFormData({...visitorFormData, district: e.target.value})}
                  placeholder="Enter district"
                  className="h-10"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="constituency" className="text-sm font-medium">Constituency</Label>
                <Input
                  id="constituency"
                  value={visitorFormData.constituency || ""}
                  onChange={(e) => setVisitorFormData({...visitorFormData, constituency: e.target.value})}
                  placeholder="Enter constituency"
                  className="h-10"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="pincode" className="text-sm font-medium">Pincode</Label>
                <Input
                  id="pincode"
                  value={visitorFormData.pincode || ""}
                  onChange={(e) => setVisitorFormData({...visitorFormData, pincode: e.target.value})}
                  placeholder="Enter pincode"
                  className="h-10"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="visit_date" className="text-sm font-medium">Visit Date</Label>
                <Input
                  id="visit_date"
                  type="date"
                  value={visitorFormData.visit_date || ""}
                  onChange={(e) => setVisitorFormData({...visitorFormData, visit_date: e.target.value})}
                  className="h-10"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="visit_time" className="text-sm font-medium">Visit Time</Label>
                <Input
                  id="visit_time"
                  type="time"
                  value={visitorFormData.visit_time || ""}
                  onChange={(e) => setVisitorFormData({...visitorFormData, visit_time: e.target.value})}
                  className="h-10"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="purpose" className="text-sm font-medium">Purpose</Label>
              <Textarea
                id="purpose"
                value={visitorFormData.purpose || ""}
                onChange={(e) => setVisitorFormData({...visitorFormData, purpose: e.target.value})}
                placeholder="Enter purpose of visit"
                rows={2}
                className="resize-none"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="status" className="text-sm font-medium">Status</Label>
                <Select
                  value={visitorFormData.status || "pending"}
                  onValueChange={(v) => setVisitorFormData({...visitorFormData, status: v as any})}
                >
                  <SelectTrigger className="h-10">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="pending">Pending</SelectItem>
                    <SelectItem value="in_progress">In Progress</SelectItem>
                    <SelectItem value="completed">Completed</SelectItem>
                    <SelectItem value="cancelled">Cancelled</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="gender" className="text-sm font-medium">Gender</Label>
                <Select
                  value={visitorFormData.gender || ""}
                  onValueChange={(v) => setVisitorFormData({...visitorFormData, gender: v || undefined})}
                >
                  <SelectTrigger className="h-10">
                    <SelectValue placeholder="Select gender" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="male">Male</SelectItem>
                    <SelectItem value="female">Female</SelectItem>
                    <SelectItem value="other">Other</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="id_proof_type" className="text-sm font-medium">ID Proof Type</Label>
                <Select
                  value={visitorFormData.id_proof_type || ""}
                  onValueChange={(v) => setVisitorFormData({...visitorFormData, id_proof_type: v || undefined})}
                >
                  <SelectTrigger className="h-10">
                    <SelectValue placeholder="Select ID type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="aadhaar">Aadhaar</SelectItem>
                    <SelectItem value="voter_id">Voter ID</SelectItem>
                    <SelectItem value="pan">PAN Card</SelectItem>
                    <SelectItem value="passport">Passport</SelectItem>
                    <SelectItem value="other">Other</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="id_proof_number" className="text-sm font-medium">ID Proof Number</Label>
                <Input
                  id="id_proof_number"
                  value={visitorFormData.id_proof_number || ""}
                  onChange={(e) => setVisitorFormData({...visitorFormData, id_proof_number: e.target.value})}
                  placeholder="Enter ID number"
                  className="h-10"
                />
              </div>
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={closeCreateDialog}>Cancel</Button>
            <Button onClick={handleCreate} disabled={visitorSubmitting} className="bg-blue-600 hover:bg-blue-700 text-white">
              {visitorSubmitting ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <Plus className="h-4 w-4 mr-2" />}
              Register Visitor
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* ============================================================
          EDIT DIALOG
          ============================================================ */}
      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent className="sm:max-w-[600px] max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-xl flex items-center gap-2">
              <Pencil className="h-5 w-5 text-blue-600" />
              Edit Visitor
            </DialogTitle>
            <DialogDescription>
              Update the visitor details below.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4">
            {/* Same form fields as create dialog */}
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="edit_full_name" className="text-sm font-medium">
                  Full Name *
                </Label>
                <Input
                  id="edit_full_name"
                  value={visitorFormData.full_name || ""}
                  onChange={(e) => setVisitorFormData({...visitorFormData, full_name: e.target.value})}
                  placeholder="Enter full name"
                  className="h-10"
                />
                {visitorFormErrors.full_name && (
                  <p className="text-xs text-red-500">{visitorFormErrors.full_name}</p>
                )}
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit_phone" className="text-sm font-medium">
                  Phone Number *
                </Label>
                <Input
                  id="edit_phone"
                  value={visitorFormData.phone || ""}
                  onChange={(e) => setVisitorFormData({...visitorFormData, phone: e.target.value})}
                  placeholder="Enter phone number"
                  className="h-10"
                />
                {visitorFormErrors.phone && (
                  <p className="text-xs text-red-500">{visitorFormErrors.phone}</p>
                )}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="edit_email" className="text-sm font-medium">Email</Label>
                <Input
                  id="edit_email"
                  type="email"
                  value={visitorFormData.email || ""}
                  onChange={(e) => setVisitorFormData({...visitorFormData, email: e.target.value})}
                  placeholder="Enter email address"
                  className="h-10"
                />
                {visitorFormErrors.email && (
                  <p className="text-xs text-red-500">{visitorFormErrors.email}</p>
                )}
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit_alternate_phone" className="text-sm font-medium">Alternate Phone</Label>
                <Input
                  id="edit_alternate_phone"
                  value={visitorFormData.alternate_phone || ""}
                  onChange={(e) => setVisitorFormData({...visitorFormData, alternate_phone: e.target.value})}
                  placeholder="Enter alternate phone"
                  className="h-10"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="edit_address" className="text-sm font-medium">Address</Label>
              <Textarea
                id="edit_address"
                value={visitorFormData.address || ""}
                onChange={(e) => setVisitorFormData({...visitorFormData, address: e.target.value})}
                placeholder="Enter full address"
                rows={2}
                className="resize-none"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="edit_village" className="text-sm font-medium">Village</Label>
                <Input
                  id="edit_village"
                  value={visitorFormData.village || ""}
                  onChange={(e) => setVisitorFormData({...visitorFormData, village: e.target.value})}
                  placeholder="Enter village"
                  className="h-10"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit_district" className="text-sm font-medium">District</Label>
                <Input
                  id="edit_district"
                  value={visitorFormData.district || ""}
                  onChange={(e) => setVisitorFormData({...visitorFormData, district: e.target.value})}
                  placeholder="Enter district"
                  className="h-10"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="edit_constituency" className="text-sm font-medium">Constituency</Label>
                <Input
                  id="edit_constituency"
                  value={visitorFormData.constituency || ""}
                  onChange={(e) => setVisitorFormData({...visitorFormData, constituency: e.target.value})}
                  placeholder="Enter constituency"
                  className="h-10"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit_pincode" className="text-sm font-medium">Pincode</Label>
                <Input
                  id="edit_pincode"
                  value={visitorFormData.pincode || ""}
                  onChange={(e) => setVisitorFormData({...visitorFormData, pincode: e.target.value})}
                  placeholder="Enter pincode"
                  className="h-10"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="edit_visit_date" className="text-sm font-medium">Visit Date</Label>
                <Input
                  id="edit_visit_date"
                  type="date"
                  value={visitorFormData.visit_date || ""}
                  onChange={(e) => setVisitorFormData({...visitorFormData, visit_date: e.target.value})}
                  className="h-10"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit_visit_time" className="text-sm font-medium">Visit Time</Label>
                <Input
                  id="edit_visit_time"
                  type="time"
                  value={visitorFormData.visit_time || ""}
                  onChange={(e) => setVisitorFormData({...visitorFormData, visit_time: e.target.value})}
                  className="h-10"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="edit_purpose" className="text-sm font-medium">Purpose</Label>
              <Textarea
                id="edit_purpose"
                value={visitorFormData.purpose || ""}
                onChange={(e) => setVisitorFormData({...visitorFormData, purpose: e.target.value})}
                placeholder="Enter purpose of visit"
                rows={2}
                className="resize-none"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="edit_status" className="text-sm font-medium">Status</Label>
                <Select
                  value={visitorFormData.status || "pending"}
                  onValueChange={(v) => setVisitorFormData({...visitorFormData, status: v as any})}
                >
                  <SelectTrigger className="h-10">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="pending">Pending</SelectItem>
                    <SelectItem value="in_progress">In Progress</SelectItem>
                    <SelectItem value="completed">Completed</SelectItem>
                    <SelectItem value="cancelled">Cancelled</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit_gender" className="text-sm font-medium">Gender</Label>
                <Select
                  value={visitorFormData.gender || ""}
                  onValueChange={(v) => setVisitorFormData({...visitorFormData, gender: v || undefined})}
                >
                  <SelectTrigger className="h-10">
                    <SelectValue placeholder="Select gender" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="male">Male</SelectItem>
                    <SelectItem value="female">Female</SelectItem>
                    <SelectItem value="other">Other</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="edit_id_proof_type" className="text-sm font-medium">ID Proof Type</Label>
                <Select
                  value={visitorFormData.id_proof_type || ""}
                  onValueChange={(v) => setVisitorFormData({...visitorFormData, id_proof_type: v || undefined})}
                >
                  <SelectTrigger className="h-10">
                    <SelectValue placeholder="Select ID type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="aadhaar">Aadhaar</SelectItem>
                    <SelectItem value="voter_id">Voter ID</SelectItem>
                    <SelectItem value="pan">PAN Card</SelectItem>
                    <SelectItem value="passport">Passport</SelectItem>
                    <SelectItem value="other">Other</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit_id_proof_number" className="text-sm font-medium">ID Proof Number</Label>
                <Input
                  id="edit_id_proof_number"
                  value={visitorFormData.id_proof_number || ""}
                  onChange={(e) => setVisitorFormData({...visitorFormData, id_proof_number: e.target.value})}
                  placeholder="Enter ID number"
                  className="h-10"
                />
              </div>
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={closeEditDialog}>Cancel</Button>
            <Button onClick={handleUpdate} disabled={visitorSubmitting} className="bg-blue-600 hover:bg-blue-700 text-white">
              {visitorSubmitting ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <Save className="h-4 w-4 mr-2" />}
              Update Visitor
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* ============================================================
          VIEW DIALOG
          ============================================================ */}
      <Dialog open={isViewDialogOpen} onOpenChange={setIsViewDialogOpen}>
        <DialogContent className="sm:max-w-[600px] max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-xl flex items-center gap-2">
              <Eye className="h-5 w-5 text-blue-600" />
              Visitor Details
            </DialogTitle>
            <DialogDescription>
              Complete information about the visitor.
            </DialogDescription>
          </DialogHeader>

          {viewingVisitor && (
            <div className="space-y-4 py-4">
              <div className="bg-slate-50 dark:bg-slate-800/50 rounded-lg p-4 border border-slate-200 dark:border-slate-700">
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="text-lg font-semibold text-slate-900 dark:text-white">
                      {viewingVisitor.full_name}
                    </h3>
                    <div className="flex items-center gap-2 mt-1">
                      {renderStatusBadge(viewingVisitor.status)}
                      {viewingVisitor.check_ins && viewingVisitor.check_ins.length > 0 && (
                        <Badge variant="outline" className="text-xs">
                          {viewingVisitor.check_ins[viewingVisitor.check_ins.length - 1].check_out_time ? 
                            "Checked Out" : "Checked In"}
                        </Badge>
                      )}
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-xs text-slate-500">Registered</div>
                    <div className="text-sm font-medium text-slate-700 dark:text-slate-300">
                      {formatDateTime(viewingVisitor.created_at)}
                    </div>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <Label className="text-xs text-slate-500">Phone</Label>
                  <div className="text-sm font-medium text-slate-900 dark:text-white flex items-center gap-1">
                    <Phone className="h-3 w-3 text-slate-400" />
                    {viewingVisitor.phone}
                  </div>
                </div>
                <div className="space-y-1">
                  <Label className="text-xs text-slate-500">Email</Label>
                  <div className="text-sm font-medium text-slate-900 dark:text-white flex items-center gap-1">
                    <Mail className="h-3 w-3 text-slate-400" />
                    {viewingVisitor.email || "N/A"}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <Label className="text-xs text-slate-500">Village</Label>
                  <div className="text-sm text-slate-900 dark:text-white">
                    {viewingVisitor.village || "N/A"}
                  </div>
                </div>
                <div className="space-y-1">
                  <Label className="text-xs text-slate-500">District</Label>
                  <div className="text-sm text-slate-900 dark:text-white">
                    {viewingVisitor.district || "N/A"}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <Label className="text-xs text-slate-500">Constituency</Label>
                  <div className="text-sm text-slate-900 dark:text-white">
                    {viewingVisitor.constituency || "N/A"}
                  </div>
                </div>
                <div className="space-y-1">
                  <Label className="text-xs text-slate-500">Gender</Label>
                  <div className="text-sm text-slate-900 dark:text-white capitalize">
                    {viewingVisitor.gender || "N/A"}
                  </div>
                </div>
              </div>

              <div className="space-y-1">
                <Label className="text-xs text-slate-500">Address</Label>
                <div className="text-sm text-slate-900 dark:text-white p-2 bg-white dark:bg-slate-800 rounded border border-slate-200 dark:border-slate-700">
                  {viewingVisitor.address || "N/A"}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <Label className="text-xs text-slate-500">Visit Date</Label>
                  <div className="text-sm text-slate-900 dark:text-white">
                    {viewingVisitor.visit_date ? formatDate(viewingVisitor.visit_date) : "N/A"}
                  </div>
                </div>
                <div className="space-y-1">
                  <Label className="text-xs text-slate-500">Visit Time</Label>
                  <div className="text-sm text-slate-900 dark:text-white">
                    {viewingVisitor.visit_time || "N/A"}
                  </div>
                </div>
              </div>

              <div className="space-y-1">
                <Label className="text-xs text-slate-500">Purpose</Label>
                <div className="text-sm text-slate-900 dark:text-white p-2 bg-white dark:bg-slate-800 rounded border border-slate-200 dark:border-slate-700">
                  {viewingVisitor.purpose || "N/A"}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <Label className="text-xs text-slate-500">ID Proof Type</Label>
                  <div className="text-sm text-slate-900 dark:text-white">
                    {viewingVisitor.id_proof_type || "N/A"}
                  </div>
                </div>
                <div className="space-y-1">
                  <Label className="text-xs text-slate-500">ID Proof Number</Label>
                  <div className="text-sm text-slate-900 dark:text-white">
                    {viewingVisitor.id_proof_number || "N/A"}
                  </div>
                </div>
              </div>

              {viewingVisitor.check_ins && viewingVisitor.check_ins.length > 0 && (
                <div className="space-y-2">
                  <Label className="text-xs text-slate-500">Check-in History</Label>
                  <div className="space-y-1">
                    {viewingVisitor.check_ins.map((checkIn: any, index: number) => (
                      <div key={index} className="flex items-center justify-between text-sm p-2 bg-white dark:bg-slate-800 rounded border border-slate-200 dark:border-slate-700">
                        <span className="text-slate-700 dark:text-slate-300">
                          {formatDateTime(checkIn.check_in_time)}
                        </span>
                        {checkIn.check_out_time ? (
                          <span className="text-green-600">Checked Out: {formatDateTime(checkIn.check_out_time)}</span>
                        ) : (
                          <span className="text-blue-600">Currently Checked In</span>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          <DialogFooter>
            <Button variant="outline" onClick={closeViewDialog}>Close</Button>
            {viewingVisitor && (
              <Button 
                onClick={() => {
                  closeViewDialog();
                  openEditDialog(viewingVisitor);
                }}
                className="bg-blue-600 hover:bg-blue-700 text-white"
              >
                <Pencil className="h-4 w-4 mr-2" />
                Edit
              </Button>
            )}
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
              Delete Visitor
            </DialogTitle>
            <DialogDescription>
              Are you sure you want to delete this visitor? This action cannot be undone.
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

export default VisitorsModule;