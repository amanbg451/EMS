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
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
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
import { hierarchyAPI } from "@/app/services/api";
import { motion, AnimatePresence } from "framer-motion";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

interface Block {
  id: string;
  name: string;
  code: string;
}

interface PanchayatWard {
  id: string;
  code: string;
  name: string;
  is_active: boolean;
  block_id: string;
  block_name: string;
  assembly_name: string;
  pc_district_name: string;
  state_name: string;
  country_name: string;
  ward_number: number;
  ward_type: string;
  population: number;
  area: number;
  pincode: string;
  latitude: number | null;
  longitude: number | null;
  polling_booth_count: number;
  created_at: string;
  updated_at: string;
}

const panchayatWardSchema = z.object({
  name: z.string().min(1, "Ward name is required"),
  code: z.string().min(1, "Ward code is required"),
  block_id: z.string().min(1, "Please select a Block"),
  ward_number: z.number().optional(),
  ward_type: z.string().optional(),
  population: z.number().optional(),
  area: z.number().optional(),
  pincode: z.string().optional(),
  latitude: z.number().optional(),
  longitude: z.number().optional(),
  is_active: z.boolean().default(true),
});

type PanchayatWardFormData = z.infer<typeof panchayatWardSchema>;

const TableSkeleton = ({ rows = 5 }: { rows?: number }) => {
  return (
    <TableBody>
      {Array.from({ length: rows }).map((_, index) => (
        <TableRow key={index}>
          <TableCell>
            <motion.div
              animate={{ opacity: [0.5, 1, 0.5] }}
              transition={{ duration: 1.5, repeat: Infinity }}
              className="h-4 w-6 bg-slate-200 dark:bg-slate-700 rounded"
            />
          </TableCell>
          <TableCell>
            <motion.div
              animate={{ opacity: [0.5, 1, 0.5] }}
              transition={{ duration: 1.5, repeat: Infinity, delay: 0.1 }}
              className="h-4 w-12 bg-slate-200 dark:bg-slate-700 rounded"
            />
          </TableCell>
          <TableCell>
            <motion.div
              animate={{ opacity: [0.5, 1, 0.5] }}
              transition={{ duration: 1.5, repeat: Infinity, delay: 0.2 }}
              className="h-4 w-32 bg-slate-200 dark:bg-slate-700 rounded"
            />
          </TableCell>
          <TableCell>
            <motion.div
              animate={{ opacity: [0.5, 1, 0.5] }}
              transition={{ duration: 1.5, repeat: Infinity, delay: 0.3 }}
              className="h-4 w-24 bg-slate-200 dark:bg-slate-700 rounded"
            />
          </TableCell>
          <TableCell>
            <motion.div
              animate={{ opacity: [0.5, 1, 0.5] }}
              transition={{ duration: 1.5, repeat: Infinity, delay: 0.4 }}
              className="h-4 w-12 bg-slate-200 dark:bg-slate-700 rounded"
            />
          </TableCell>
          <TableCell>
            <motion.div
              animate={{ opacity: [0.5, 1, 0.5] }}
              transition={{ duration: 1.5, repeat: Infinity, delay: 0.5 }}
              className="h-5 w-16 bg-slate-200 dark:bg-slate-700 rounded-full"
            />
          </TableCell>
          <TableCell className="text-center">
            <motion.div
              animate={{ opacity: [0.5, 1, 0.5] }}
              transition={{ duration: 1.5, repeat: Infinity, delay: 0.6 }}
              className="h-5 w-8 bg-slate-200 dark:bg-slate-700 rounded-full mx-auto"
            />
          </TableCell>
          <TableCell className="text-right">
            <div className="flex justify-end gap-1">
              {[1, 2].map((i) => (
                <motion.div
                  key={i}
                  animate={{ opacity: [0.5, 1, 0.5] }}
                  transition={{
                    duration: 1.5,
                    repeat: Infinity,
                    delay: 0.1 * i,
                  }}
                  className="h-8 w-8 bg-slate-200 dark:bg-slate-700 rounded"
                />
              ))}
            </div>
          </TableCell>
        </TableRow>
      ))}
    </TableBody>
  );
};

export default function PanchayatWardsManagement() {
  const [panchayatWards, setPanchayatWards] = useState<PanchayatWard[]>([]);
  const [blocks, setBlocks] = useState<Block[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [retryCount, setRetryCount] = useState(0);

  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<PanchayatWard | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    watch,
    setValue,
    formState: { errors },
  } = useForm<PanchayatWardFormData>({
    resolver: zodResolver(panchayatWardSchema) as any,
    defaultValues: {
      name: "",
      code: "",
      block_id: "",
      ward_number: 0,
      ward_type: "",
      population: 0,
      area: 0,
      pincode: "",
      latitude: 0,
      longitude: 0,
      is_active: true,
    },
  });

  const formData = watch();

  const fetchBlocks = useCallback(async () => {
    try {
      const response = await hierarchyAPI.blocks.getAll();
      setBlocks(response || []);
    } catch (error) {
      console.error("Error fetching Blocks:", error);
      toast.error("Failed to Load Blocks", {
        description: "Could not load Blocks list.",
      });
    }
  }, []);

  const fetchPanchayatWards = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await hierarchyAPI.panchayatWards.getAll();
      setPanchayatWards(response || []);
      setRetryCount(0);
    } catch (error: any) {
      console.error("Error fetching Panchayat Wards:", error);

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
        setError("❌ Failed to load Panchayat Wards. Please try again.");
        toast.error("Failed to Load", {
          description: "Could not load Panchayat Wards. Please refresh.",
        });
      }

      setPanchayatWards([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchPanchayatWards();
    fetchBlocks();
  }, [fetchPanchayatWards, fetchBlocks]);

  useEffect(() => {
    if (error && retryCount < 3) {
      const timer = setTimeout(() => {
        setRetryCount((prev) => prev + 1);
        fetchPanchayatWards();
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, [error, retryCount, fetchPanchayatWards]);

  const onSubmit = async (data: PanchayatWardFormData) => {
    setIsSubmitting(true);

    try {
      if (editingItem) {
        await hierarchyAPI.panchayatWards.update(editingItem.id, data);
        toast.success("Updated Successfully", {
          description: `${data.name} has been updated.`,
        });
      } else {
        await hierarchyAPI.panchayatWards.create(data);
        toast.success("Created Successfully", {
          description: `${data.name} has been added.`,
        });
      }
      await fetchPanchayatWards();
      closeDialog();
    } catch (error) {
      console.error("Error saving Panchayat Ward:", error);
      toast.error("Operation Failed", {
        description: "Could not save Panchayat Ward. Please try again.",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (!deletingId) return;

    try {
      await hierarchyAPI.panchayatWards.delete(deletingId);
      toast.success("Deleted Successfully", {
        description: "Panchayat Ward has been deleted.",
      });
      await fetchPanchayatWards();
      setIsDeleteDialogOpen(false);
      setDeletingId(null);
    } catch (error) {
      console.error("Error deleting Panchayat Ward:", error);
      toast.error("Delete Failed", {
        description: "Could not delete Panchayat Ward. Please try again.",
      });
    }
  };

  const openCreateDialog = () => {
    setEditingItem(null);
    reset({
      name: "",
      code: "",
      block_id: "",
      ward_number: 0,
      ward_type: "",
      population: 0,
      area: 0,
      pincode: "",
      latitude: 0,
      longitude: 0,
      is_active: true,
    });
    setIsDialogOpen(true);
  };

  const openEditDialog = (item: PanchayatWard) => {
    setEditingItem(item);
    reset({
      name: item.name,
      code: item.code,
      block_id: item.block_id,
      ward_number: item.ward_number || 0,
      ward_type: item.ward_type || "",
      population: item.population || 0,
      area: item.area || 0,
      pincode: item.pincode || "",
      latitude: item.latitude || 0,
      longitude: item.longitude || 0,
      is_active: item.is_active,
    });
    setIsDialogOpen(true);
  };

  const closeDialog = () => {
    setIsDialogOpen(false);
    setEditingItem(null);
    reset({
      name: "",
      code: "",
      block_id: "",
      ward_number: 0,
      ward_type: "",
      population: 0,
      area: 0,
      pincode: "",
      latitude: 0,
      longitude: 0,
      is_active: true,
    });
  };

  const openDeleteDialog = (id: string) => {
    setDeletingId(id);
    setIsDeleteDialogOpen(true);
  };

  const clearSearch = () => {
    setSearchTerm("");
  };

  const filteredItems = panchayatWards.filter(
    (item) =>
      item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.code.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const totalPages = Math.ceil(filteredItems.length / itemsPerPage);
  const paginatedItems = filteredItems.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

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
            Panchayat Wards
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Manage all Panchayat Wards in the system
          </p>
        </div>
        <Button
          onClick={openCreateDialog}
          className="h-10 bg-red-600 hover:bg-red-700 cursor-pointer"
        >
          <Plus className="h-4 w-4 mr-2" />
          Add Panchayat Ward
        </Button>
      </div>

      {/* ===== SEARCH BAR ===== */}
      {/* <Card className="border-0 shadow-sm"> */}
        <CardContent className="p-4">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
              <Input
                placeholder="Search by name or code..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-9 pr-10 h-10"
              />
              {searchTerm && (
                <button
                  type="button"
                  onClick={clearSearch}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 transition-colors cursor-pointer p-1 rounded-md hover:bg-slate-100 dark:hover:bg-slate-800"
                  aria-label="Clear search"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>
            <Button
              variant="outline"
              onClick={() => fetchPanchayatWards()}
              className="h-10 cursor-pointer"
              disabled={loading}
            >
              <RefreshCw
                className={cn("h-4 w-4 mr-2", loading && "animate-spin")}
              />
              Refresh
            </Button>
          </div>
        </CardContent>
      {/* </Card> */}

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
              onClick={() => fetchPanchayatWards()}
              className="border-red-200 text-red-600 hover:bg-red-50 cursor-pointer"
            >
              Retry Now
            </Button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ===== TABLE ===== */}
      <Card className="border-0 shadow-sm">
        <CardContent className="p-0 overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow className="bg-slate-50 dark:bg-slate-800/50">
                <TableHead className="w-12 text-left text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                  S.No.
                </TableHead>
                <TableHead className="text-left text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                  Code
                </TableHead>
                <TableHead className="text-left text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                  Name
                </TableHead>
                <TableHead className="text-left text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                  Block
                </TableHead>
                <TableHead className="text-left text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                  Ward #
                </TableHead>
                <TableHead className="text-left text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                  Status
                </TableHead>
                <TableHead className="text-center text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                  Booths
                </TableHead>
                <TableHead className="text-right text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider px-8">
                  Actions
                </TableHead>
              </TableRow>
            </TableHeader>

            {loading ? (
              <TableSkeleton rows={5} />
            ) : paginatedItems.length === 0 ? (
              <TableBody>
                <TableRow>
                  <TableCell
                    colSpan={8}
                    className="text-center py-8 text-slate-500"
                  >
                    {error
                      ? "Unable to load data"
                      : "No Panchayat Wards found. Click 'Add Panchayat Ward' to create one."}
                  </TableCell>
                </TableRow>
              </TableBody>
            ) : (
              <TableBody>
                <AnimatePresence>
                  {paginatedItems.map((item, index) => (
                    <motion.tr
                      key={item.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      transition={{ duration: 0.2, delay: index * 0.03 }}
                      className="border-b border-slate-100 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors"
                    >
                      <TableCell className="text-sm text-slate-500">
                        {(currentPage - 1) * itemsPerPage + index + 1}
                      </TableCell>
                      <TableCell className="font-mono text-sm text-slate-600 dark:text-slate-300">
                        {item.code}
                      </TableCell>
                      <TableCell className="font-medium text-slate-900 dark:text-white">
                        {item.name}
                      </TableCell>
                      <TableCell className="text-slate-600 dark:text-slate-300">
                        {item.block_name || "-"}
                      </TableCell>
                      <TableCell className="text-slate-600 dark:text-slate-300">
                        {item.ward_number || "-"}
                      </TableCell>
                      <TableCell>
                        <span
                          className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                            item.is_active
                              ? "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400"
                              : "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400"
                          }`}
                        >
                          {item.is_active ? "Active" : "Inactive"}
                        </span>
                      </TableCell>
                      <TableCell className="text-center">
                        <span className="inline-flex items-center justify-center px-2 py-0.5 rounded-full bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 text-xs font-medium">
                          {item.polling_booth_count || 0}
                        </span>
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex items-center justify-end gap-1">
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => openEditDialog(item)}
                            className="h-8 w-8 text-blue-600 hover:text-blue-700 hover:bg-blue-50 dark:hover:bg-blue-950/30 cursor-pointer"
                          >
                            <Pencil className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => openDeleteDialog(item.id)}
                            className="h-8 w-8 text-red-600 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-950/30 cursor-pointer"
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </motion.tr>
                  ))}
                </AnimatePresence>
              </TableBody>
            )}
          </Table>
        </CardContent>
      </Card>

      {/* ===== PAGINATION ===== */}
      {totalPages > 1 && !loading && (
        <div className="flex items-center justify-between">
          <p className="text-sm text-slate-500">
            Showing {(currentPage - 1) * itemsPerPage + 1} to{" "}
            {Math.min(currentPage * itemsPerPage, filteredItems.length)} of{" "}
            {filteredItems.length} entries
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
        <DialogContent className="sm:max-w-[500px] max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              {editingItem ? "Edit Panchayat Ward" : "Add Panchayat Ward"}
            </DialogTitle>
            <DialogDescription>
              {editingItem
                ? "Update the Panchayat Ward details below."
                : "Fill in the details to create a new Panchayat Ward."}
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSubmit(onSubmit)}>
            <div className="space-y-4 py-4">
              {/* Block Dropdown */}
              <div className="space-y-2">
                <Label htmlFor="block_id" className="cursor-pointer">
                  Block <span className="text-red-500">*</span>
                </Label>
                <Select
                  value={formData.block_id || ""}
                  onValueChange={(value: string | null) => {
                    if (value) {
                      setValue("block_id", value);
                    }
                  }}
                >
                  <SelectTrigger
                    className={errors.block_id ? "border-red-500" : ""}
                  >
                    <SelectValue placeholder="Select a Block" />
                  </SelectTrigger>
                  <SelectContent>
                    {blocks.map((item) => (
                      <SelectItem key={item.id} value={item.id} className="cursor-pointer">
                        {item.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {errors.block_id && (
                  <p className="text-sm text-red-500">
                    {errors.block_id.message}
                  </p>
                )}
              </div>

              {/* Name */}
              <div className="space-y-2">
                <Label htmlFor="name" className="cursor-pointer">
                  Ward Name <span className="text-red-500">*</span>
                </Label>
                <Input
                  id="name"
                  placeholder="e.g., Simri"
                  className={errors.name ? "border-red-500" : ""}
                  {...register("name")}
                />
                {errors.name && (
                  <p className="text-sm text-red-500">{errors.name.message}</p>
                )}
              </div>

              {/* Code */}
              <div className="space-y-2">
                <Label htmlFor="code" className="cursor-pointer">
                  Ward Code <span className="text-red-500">*</span>
                </Label>
                <Input
                  id="code"
                  placeholder="e.g., 0001"
                  className={errors.code ? "border-red-500" : ""}
                  {...register("code")}
                />
                {errors.code && (
                  <p className="text-sm text-red-500">{errors.code.message}</p>
                )}
              </div>

              {/* Ward Number */}
              <div className="space-y-2">
                <Label htmlFor="ward_number" className="cursor-pointer">
                  Ward Number
                </Label>
                <Input
                  id="ward_number"
                  type="number"
                  placeholder="e.g., 1"
                  {...register("ward_number", { valueAsNumber: true })}
                />
              </div>

              {/* Ward Type */}
              <div className="space-y-2">
                <Label htmlFor="ward_type" className="cursor-pointer">
                  Ward Type
                </Label>
                <Input
                  id="ward_type"
                  placeholder="e.g., Rural, Urban"
                  {...register("ward_type")}
                />
              </div>

              {/* Population */}
              <div className="space-y-2">
                <Label htmlFor="population" className="cursor-pointer">
                  Population
                </Label>
                <Input
                  id="population"
                  type="number"
                  placeholder="e.g., 5000"
                  {...register("population", { valueAsNumber: true })}
                />
              </div>

              {/* Area */}
              <div className="space-y-2">
                <Label htmlFor="area" className="cursor-pointer">
                  Area
                </Label>
                <Input
                  id="area"
                  type="number"
                  placeholder="e.g., 100"
                  {...register("area", { valueAsNumber: true })}
                />
              </div>

              {/* Pincode */}
              <div className="space-y-2">
                <Label htmlFor="pincode" className="cursor-pointer">
                  Pincode
                </Label>
                <Input
                  id="pincode"
                  placeholder="e.g., 847101"
                  {...register("pincode")}
                />
              </div>

              {/* Latitude */}
              <div className="space-y-2">
                <Label htmlFor="latitude" className="cursor-pointer">
                  Latitude
                </Label>
                <Input
                  id="latitude"
                  type="number"
                  step="any"
                  placeholder="e.g., 26.1234"
                  {...register("latitude", { valueAsNumber: true })}
                />
              </div>

              {/* Longitude */}
              <div className="space-y-2">
                <Label htmlFor="longitude" className="cursor-pointer">
                  Longitude
                </Label>
                <Input
                  id="longitude"
                  type="number"
                  step="any"
                  placeholder="e.g., 85.1234"
                  {...register("longitude", { valueAsNumber: true })}
                />
              </div>

              {/* Is Active */}
              <div className="flex items-center space-x-2 pt-2">
                <Checkbox
                  id="is_active"
                  checked={formData.is_active}
                  onCheckedChange={(checked) =>
                    setValue("is_active", checked as boolean)
                  }
                />
                <Label htmlFor="is_active" className="cursor-pointer">
                  Active
                </Label>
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
              <Button
                type="submit"
                className="bg-red-600 hover:bg-red-700 cursor-pointer"
                disabled={isSubmitting}
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    {editingItem ? "Updating..." : "Creating..."}
                  </>
                ) : (
                  <>{editingItem ? "Update" : "Create"}</>
                )}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* ===== DELETE DIALOG ===== */}
      <Dialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>Delete Panchayat Ward</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete this Panchayat Ward?
              <br />
              <span className="text-red-500 font-medium mt-2 block">
                ⚠️ Panchayat Wards with associated Polling Booths cannot be deleted.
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
            <Button
              variant="destructive"
              onClick={handleDelete}
              className="cursor-pointer"
            >
              Delete
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </motion.div>
  );
}