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
  Loader2,
  WifiOff,
  Palette,
  Hash,
  Tag,
  FileText,
  X,
  Check,
  AlertCircle,
  Info,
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
import { Textarea } from "@/components/ui/textarea";
import { clientsAPI, importantPersonTypesAPI } from "@/app/services/api";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { z } from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

// ============================================
// 📋 TYPE DEFINITIONS
// ============================================

interface Client {
  id: string;
  client_name: string;
  client_code: string;
}

interface PersonType {
  id: string;
  name: string;
  code: string;
  description: string;
  color_code: string;
  icon: string;
  priority: number;
  is_active: boolean;
  client_id: string;
  person_count: number;
  created_at: string;
  updated_at: string;
}

// ============================================
// 📝 ZOD VALIDATION SCHEMA
// ============================================

const personTypeSchema = z.object({
  name: z.string()
    .min(2, "Name must be at least 2 characters")
    .max(100, "Name must be less than 100 characters")
    .regex(/^[a-zA-Z0-9\s\-_&]+$/, "Name contains invalid characters"),
  code: z.string()
    .min(1, "Code is required")
    .max(20, "Code must be less than 20 characters")
    .regex(/^[A-Z0-9_]+$/, "Code must be uppercase letters, numbers, or underscores"),
  description: z.string().max(500, "Description must be less than 500 characters").optional(),
  color_code: z.string().regex(/^#[0-9a-fA-F]{6}$/, "Invalid color format").default("#3b82f6"),
  icon: z.string().max(10, "Icon must be a single emoji").optional(),
  priority: z.number().min(0, "Priority must be 0 or greater").max(999, "Priority too high"),
  is_active: z.boolean().default(true),
});

type PersonTypeFormData = z.infer<typeof personTypeSchema>;

// ============================================
// 🖥️ MAIN COMPONENT
// ============================================

export default function ImportantPersonTypesManagement() {
  // ========== STATE ==========
  const [types, setTypes] = useState<PersonType[]>([]);
  const [clients, setClients] = useState<Client[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedClientId, setSelectedClientId] = useState<string>("");

  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const [totalItems, setTotalItems] = useState(0);
  const itemsPerPage = 10;

  // Dialog states
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [editingType, setEditingType] = useState<PersonType | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // ========== REACT HOOK FORM ==========
  const {
    register,
    handleSubmit,
    reset,
    watch,
    setValue,
    formState: { errors, isDirty, isValid },
  } = useForm<PersonTypeFormData>({
    resolver: zodResolver(personTypeSchema) as any,
    defaultValues: {
      name: "",
      code: "",
      description: "",
      color_code: "#3b82f6",
      icon: "",
      priority: 0,
      is_active: true,
    },
    mode: "onChange",
  });

  const formData = watch();

  // ========== API CALLS ==========

  const fetchClients = useCallback(async () => {
    try {
      const response = await clientsAPI.getAll(0, 100);
      setClients(response.items || []);
      if (response.items?.length > 0 && !selectedClientId) {
        setSelectedClientId(response.items[0].id);
      }
    } catch (error) {
      console.error("Error fetching clients:", error);
      toast.error("Failed to Load Clients");
    }
  }, [selectedClientId]);

  const fetchTypes = useCallback(async () => {
    if (!selectedClientId) return;
    try {
      setLoading(true);
      setError(null);
      const params: any = {
        client_id: selectedClientId,
        skip: (currentPage - 1) * itemsPerPage,
        limit: itemsPerPage,
        is_active: true,
      };

      const response = await importantPersonTypesAPI.getAll(params);
      setTypes(response || []);
      setTotalItems(response?.length || 0);
    } catch (error: any) {
      console.error("Error fetching types:", error);
      if (error.code === "ERR_NETWORK" || error.message === "Network Error") {
        setError("🚨 Cannot connect to server. Please check your network.");
      } else {
        setError("❌ Failed to load types. Please try again.");
      }
      setTypes([]);
    } finally {
      setLoading(false);
    }
  }, [selectedClientId, currentPage, itemsPerPage]);

  useEffect(() => {
    fetchClients();
  }, [fetchClients]);

  useEffect(() => {
    if (selectedClientId) {
      fetchTypes();
    }
  }, [selectedClientId, fetchTypes]);

  // ========== CRUD OPERATIONS ==========

  const onSubmit = async (data: PersonTypeFormData) => {
    setIsSubmitting(true);
    try {
      if (editingType) {
        await importantPersonTypesAPI.update(
          editingType.id,
          {
            name: data.name,
            code: data.code,
            description: data.description || "",
            color_code: data.color_code,
            icon: data.icon || "",
            priority: data.priority,
            is_active: data.is_active,
          },
          selectedClientId
        );
        toast.success("✅ Type Updated", {
          description: `${data.name} has been updated successfully.`,
          icon: <Check className="h-4 w-4" />,
        });
      } else {
        await importantPersonTypesAPI.create({
          ...data,
          client_id: selectedClientId,
        });
        toast.success("✅ Type Created", {
          description: `${data.name} has been created successfully.`,
          icon: <Check className="h-4 w-4" />,
        });
      }
      await fetchTypes();
      closeDialog();
    } catch (error) {
      console.error("Error saving type:", error);
      toast.error("❌ Failed to Save", {
        description: "Could not save type. Please try again.",
        icon: <AlertCircle className="h-4 w-4" />,
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (!deletingId) return;
    try {
      await importantPersonTypesAPI.delete(deletingId, selectedClientId);
      toast.success("🗑️ Type Deleted", {
        description: "Type has been deleted successfully.",
      });
      await fetchTypes();
      setIsDeleteDialogOpen(false);
      setDeletingId(null);
    } catch (error) {
      console.error("Error deleting type:", error);
      toast.error("❌ Delete Failed", {
        description: "Could not delete type. Please try again.",
        icon: <AlertCircle className="h-4 w-4" />,
      });
    }
  };

  // ========== DIALOG HANDLERS ==========

  const openCreateDialog = () => {
    setEditingType(null);
    reset({
      name: "",
      code: "",
      description: "",
      color_code: "#3b82f6",
      icon: "",
      priority: 0,
      is_active: true,
    });
    setIsDialogOpen(true);
  };

  const openEditDialog = (type: PersonType) => {
    setEditingType(type);
    reset({
      name: type.name,
      code: type.code,
      description: type.description || "",
      color_code: type.color_code || "#3b82f6",
      icon: type.icon || "",
      priority: type.priority || 0,
      is_active: type.is_active,
    });
    setIsDialogOpen(true);
  };

  const closeDialog = () => {
    setIsDialogOpen(false);
    setEditingType(null);
    reset();
  };

  const openDeleteDialog = (id: string) => {
    setDeletingId(id);
    setIsDeleteDialogOpen(true);
  };

  // ========== FILTERING & PAGINATION ==========

  const filteredTypes = types.filter((type) =>
    type.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    type.code.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const totalPages = Math.ceil(totalItems / itemsPerPage);

  // ========== RENDER ==========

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
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white tracking-tight">
            Important Person Types
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Manage categories/types for important persons
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
            <Button onClick={openCreateDialog} className="h-10 bg-red-600 hover:bg-red-700 cursor-pointer">
              <Plus className="h-4 w-4 mr-2" />
              Add Type
            </Button>
          </motion.div>
          <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
            <Button
              variant="outline"
              onClick={() => fetchTypes()}
              className="h-10 cursor-pointer"
              disabled={loading}
            >
              <RefreshCw className={cn("h-4 w-4 mr-2", loading && "animate-spin")} />
              Refresh
            </Button>
          </motion.div>
        </div>
      </div>

      {/* ===== CLIENT SELECTOR & SEARCH ===== */}
      <Card className="border-0 shadow-sm">
        <CardContent className="p-4">
          <div className="flex flex-col md:flex-row gap-4 items-end">
            <div className="flex-1 w-full md:w-auto">
              <Label htmlFor="client" className="text-sm font-medium">
                Select Client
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
                <SelectTrigger className="h-10 mt-1 w-full md:w-[280px] cursor-pointer">
                  <SelectValue placeholder="Select a client" />
                </SelectTrigger>
                <SelectContent>
                  {clients.map((client) => (
                    <SelectItem key={client.id} value={client.id} className="cursor-pointer">
                      {client.client_name} ({client.client_code})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="flex-1 w-full md:flex-none">
              <Label htmlFor="search" className="text-sm font-medium">
                Search
              </Label>
              <div className="relative mt-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 pointer-events-none" />
                <Input
                  id="search"
                  placeholder="Search by name or code..."
                  value={searchTerm}
                  onChange={(e) => { setSearchTerm(e.target.value); setCurrentPage(1); }}
                  className="pl-9 h-10 w-full md:w-[280px]"
                />
                {searchTerm && (
                  <button
                    onClick={() => setSearchTerm("")}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors cursor-pointer"
                    type="button"
                  >
                    <X className="h-4 w-4" />
                  </button>
                )}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* ===== STATS BADGE ===== */}
      <div className="flex items-center gap-3">
        <Badge variant="outline" className="bg-blue-50 text-blue-600 dark:bg-blue-950/30 dark:text-blue-400 px-3 py-1">
          <Info className="h-3 w-3 mr-1" />
          Total: {totalItems} types
        </Badge>
        <Badge variant="outline" className="bg-green-50 text-green-600 dark:bg-green-950/30 dark:text-green-400 px-3 py-1">
          <Check className="h-3 w-3 mr-1" />
          Active: {types.filter(t => t.is_active).length}
        </Badge>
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
            </div>
            <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
              <Button
                variant="outline"
                size="sm"
                onClick={() => fetchTypes()}
                className="border-red-200 text-red-600 hover:bg-red-50 cursor-pointer"
              >
                Retry
              </Button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ===== TABLE ===== */}
      <Card className="border-0 shadow-sm">
        <CardContent className="p-0 overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow className="bg-slate-50 dark:bg-slate-800/50">
                <TableHead className="w-12">#</TableHead>
                <TableHead>Name</TableHead>
                <TableHead>Code</TableHead>
                <TableHead>Color</TableHead>
                <TableHead>Priority</TableHead>
                <TableHead>Persons</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                <TableRow>
                  <TableCell colSpan={8} className="text-center py-12">
                    <motion.div
                      animate={{ rotate: 360 }}
                      transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                      className="inline-block"
                    >
                      <Loader2 className="h-8 w-8 text-slate-400" />
                    </motion.div>
                    <p className="mt-2 text-sm text-slate-500">Loading types...</p>
                  </TableCell>
                </TableRow>
              ) : filteredTypes.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={8} className="text-center py-12">
                    <div className="flex flex-col items-center gap-2">
                      <FileText className="h-12 w-12 text-slate-300" />
                      <p className="text-sm text-slate-500">No types found</p>
                      <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                        <Button onClick={openCreateDialog} variant="outline" size="sm" className="mt-2 cursor-pointer">
                          <Plus className="h-4 w-4 mr-1" />
                          Add Type
                        </Button>
                      </motion.div>
                    </div>
                  </TableCell>
                </TableRow>
              ) : (
                <AnimatePresence>
                  {filteredTypes.map((type, index) => (
                    <motion.tr
                      key={type.id}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: 20 }}
                      transition={{ duration: 0.2, delay: index * 0.05 }}
                      className="hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors"
                    >
                      <TableCell>{(currentPage - 1) * itemsPerPage + index + 1}</TableCell>
                      <TableCell className="font-medium text-slate-900 dark:text-white">
                        <div className="flex items-center gap-2">
                          {type.color_code && (
                            <span
                              className="w-3 h-3 rounded-full flex-shrink-0"
                              style={{ backgroundColor: type.color_code }}
                            />
                          )}
                          {type.icon && <span className="text-lg">{type.icon}</span>}
                          {type.name}
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline" className="font-mono">
                          {type.code}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        {type.color_code ? (
                          <div className="flex items-center gap-2">
                            <span
                              className="w-6 h-6 rounded border flex-shrink-0"
                              style={{ backgroundColor: type.color_code }}
                            />
                            <span className="text-xs font-mono text-slate-500">{type.color_code}</span>
                          </div>
                        ) : (
                          <span className="text-slate-400">-</span>
                        )}
                      </TableCell>
                      <TableCell>
                        <Badge variant="secondary" className="font-mono">
                          {type.priority || 0}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline" className="bg-blue-50 text-blue-600 dark:bg-blue-950/30 dark:text-blue-400">
                          {type.person_count || 0}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <Badge
                          className={cn(
                            type.is_active
                              ? "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400"
                              : "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400"
                          )}
                        >
                          {type.is_active ? "Active" : "Inactive"}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex items-center justify-end gap-1">
                          <motion.div whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }}>
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => openEditDialog(type)}
                              className="h-8 w-8 text-blue-600 hover:text-blue-700 hover:bg-blue-50 cursor-pointer"
                            >
                              <Pencil className="h-4 w-4" />
                            </Button>
                          </motion.div>
                          <motion.div whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }}>
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => openDeleteDialog(type.id)}
                              className="h-8 w-8 text-red-600 hover:text-red-700 hover:bg-red-50 cursor-pointer"
                              disabled={type.person_count > 0}
                              title={type.person_count > 0 ? "Cannot delete: Has associated persons" : "Delete type"}
                            >
                              <Trash2 className={cn("h-4 w-4", type.person_count > 0 && "opacity-50")} />
                            </Button>
                          </motion.div>
                        </div>
                      </TableCell>
                    </motion.tr>
                  ))}
                </AnimatePresence>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* ===== PAGINATION ===== */}
      {totalPages > 1 && (
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-sm text-slate-500">
            Showing {(currentPage - 1) * itemsPerPage + 1} to{" "}
            {Math.min(currentPage * itemsPerPage, totalItems)} of {totalItems} entries
          </p>
          <div className="flex gap-2">
            <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                disabled={currentPage === 1}
                className="cursor-pointer"
              >
                <ChevronLeft className="h-4 w-4" />
                Previous
              </Button>
            </motion.div>
            <div className="flex items-center gap-1">
              {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                let pageNum;
                if (totalPages <= 5) {
                  pageNum = i + 1;
                } else if (currentPage <= 3) {
                  pageNum = i + 1;
                } else if (currentPage >= totalPages - 2) {
                  pageNum = totalPages - 4 + i;
                } else {
                  pageNum = currentPage - 2 + i;
                }
                return (
                  <motion.div key={pageNum} whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }}>
                    <Button
                      variant={currentPage === pageNum ? "default" : "outline"}
                      size="sm"
                      onClick={() => setCurrentPage(pageNum)}
                      className={cn(
                        "min-w-[36px] cursor-pointer",
                        currentPage === pageNum && "bg-red-600 hover:bg-red-700"
                      )}
                    >
                      {pageNum}
                    </Button>
                  </motion.div>
                );
              })}
            </div>
            <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                disabled={currentPage === totalPages}
                className="cursor-pointer"
              >
                Next
                <ChevronRight className="h-4 w-4" />
              </Button>
            </motion.div>
          </div>
        </div>
      )}

      {/* ===== ADD/EDIT DIALOG ===== */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="sm:max-w-[550px]">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
          >
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                {editingType ? (
                  <>
                    <Pencil className="h-5 w-5 text-blue-600" />
                    Edit Person Type
                  </>
                ) : (
                  <>
                    <Plus className="h-5 w-5 text-green-600" />
                    Add Person Type
                  </>
                )}
              </DialogTitle>
              <DialogDescription>
                {editingType
                  ? "Update the person type details below."
                  : "Fill in the details to create a new person type."}
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleSubmit(onSubmit)}>
              <div className="space-y-4 py-4">
                <div className="space-y-2">
                  <Label htmlFor="name" className="flex items-center gap-1">
                    Name <span className="text-red-500">*</span>
                  </Label>
                  <Input
                    id="name"
                    placeholder="e.g., Booth President"
                    {...register("name")}
                    className={cn(errors.name ? "border-red-500 focus-visible:ring-red-500" : "")}
                  />
                  {errors.name && (
                    <motion.p
                      initial={{ opacity: 0, y: -5 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="text-sm text-red-500 flex items-center gap-1"
                    >
                      <AlertCircle className="h-3 w-3" />
                      {errors.name.message}
                    </motion.p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="code" className="flex items-center gap-1">
                    Code <span className="text-red-500">*</span>
                  </Label>
                  <Input
                    id="code"
                    placeholder="e.g., BP"
                    {...register("code")}
                    className={cn(errors.code ? "border-red-500 focus-visible:ring-red-500" : "")}
                  />
                  {errors.code && (
                    <motion.p
                      initial={{ opacity: 0, y: -5 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="text-sm text-red-500 flex items-center gap-1"
                    >
                      <AlertCircle className="h-3 w-3" />
                      {errors.code.message}
                    </motion.p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="description">Description</Label>
                  <Textarea
                    id="description"
                    placeholder="Brief description of this type..."
                    {...register("description")}
                    rows={2}
                    className={cn(errors.description ? "border-red-500 focus-visible:ring-red-500" : "")}
                  />
                  {errors.description && (
                    <motion.p
                      initial={{ opacity: 0, y: -5 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="text-sm text-red-500 flex items-center gap-1"
                    >
                      <AlertCircle className="h-3 w-3" />
                      {errors.description.message}
                    </motion.p>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="color_code">Color Code</Label>
                    <div className="flex gap-2">
                      <Input
                        id="color_code"
                        placeholder="#3b82f6"
                        {...register("color_code")}
                        className="flex-1"
                      />
                      <input
                        type="color"
                        value={formData.color_code || "#3b82f6"}
                        onChange={(e) => setValue("color_code", e.target.value)}
                        className="w-10 h-10 rounded border cursor-pointer flex-shrink-0"
                      />
                    </div>
                    {errors.color_code && (
                      <p className="text-sm text-red-500">{errors.color_code.message}</p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="icon">Icon (Emoji)</Label>
                    <Input
                      id="icon"
                      placeholder="e.g., 👤"
                      {...register("icon")}
                    />
                    {errors.icon && (
                      <p className="text-sm text-red-500">{errors.icon.message}</p>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="priority">Priority</Label>
                    <Input
                      id="priority"
                      type="number"
                      placeholder="0"
                      {...register("priority", { valueAsNumber: true })}
                    />
                    {errors.priority && (
                      <p className="text-sm text-red-500">{errors.priority.message}</p>
                    )}
                  </div>

                  <div className="flex items-center space-x-2 pt-6">
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input
                        type="checkbox"
                        checked={formData.is_active}
                        onChange={(e) => setValue("is_active", e.target.checked)}
                        className="sr-only peer"
                      />
                      <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 dark:peer-focus:ring-blue-800 rounded-full peer dark:bg-slate-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all dark:border-slate-600 peer-checked:bg-blue-600"></div>
                      <span className="ml-3 text-sm font-medium text-slate-900 dark:text-slate-300">
                        Active
                      </span>
                    </label>
                  </div>
                </div>
              </div>
              <DialogFooter>
                <Button
                  type="button"
                  variant="outline"
                  onClick={closeDialog}
                  className="cursor-pointer"
                >
                  Cancel
                </Button>
                <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
                  <Button
                    type="submit"
                    disabled={isSubmitting || !isDirty}
                    className="bg-red-600 hover:bg-red-700 cursor-pointer disabled:opacity-50"
                  >
                    {isSubmitting ? (
                      <>
                        <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                        {editingType ? "Updating..." : "Creating..."}
                      </>
                    ) : (
                      editingType ? "Update" : "Create"
                    )}
                  </Button>
                </motion.div>
              </DialogFooter>
            </form>
          </motion.div>
        </DialogContent>
      </Dialog>

      {/* ===== DELETE DIALOG ===== */}
      <Dialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <DialogContent className="sm:max-w-[425px]">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
          >
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2 text-red-600">
                <Trash2 className="h-5 w-5" />
                Delete Person Type
              </DialogTitle>
              <DialogDescription>
                Are you sure you want to delete this person type?
                <br />
                <span className="text-red-500 font-medium mt-2 block">
                  ⚠️ This action cannot be undone. Types with persons cannot be deleted.
                </span>
              </DialogDescription>
            </DialogHeader>
            <DialogFooter className="mt-4">
              <Button
                variant="outline"
                onClick={() => setIsDeleteDialogOpen(false)}
                className="cursor-pointer"
              >
                Cancel
              </Button>
              <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                <Button
                  variant="destructive"
                  onClick={handleDelete}
                  className="cursor-pointer"
                >
                  Delete
                </Button>
              </motion.div>
            </DialogFooter>
          </motion.div>
        </DialogContent>
      </Dialog>
    </motion.div>
  );
}