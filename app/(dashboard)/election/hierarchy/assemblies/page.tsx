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

interface PCDistrict {
  id: string;
  name: string;
  code: string;
}

interface Assembly {
  id: string;
  code: string;
  name: string;
  is_active: boolean;
  pc_district_id: string;
  pc_district_name: string;
  state_name: string;
  country_name: string;
  assembly_number: number;
  constituency_type: string | null;
  population: string;
  block_count: number;
  created_at: string;
  updated_at: string;
}

const assemblySchema = z.object({
  name: z.string().min(1, "Assembly name is required"),
  code: z.string().min(1, "Assembly code is required"),
  pc_district_id: z.string().min(1, "Please select a PC District"),
  assembly_number: z.number().optional(),
  constituency_type: z.string().optional(),
  population: z.string().optional(),
  is_active: z.boolean().default(true),
});

type AssemblyFormData = z.infer<typeof assemblySchema>;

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
              className="h-4 w-24 bg-slate-200 dark:bg-slate-700 rounded"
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

export default function AssembliesManagement() {
  const [assemblies, setAssemblies] = useState<Assembly[]>([]);
  const [pcDistricts, setPcDistricts] = useState<PCDistrict[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [retryCount, setRetryCount] = useState(0);

  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<Assembly | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    watch,
    setValue,
    formState: { errors },
  } = useForm<AssemblyFormData>({
    resolver: zodResolver(assemblySchema) as any,
    defaultValues: {
      name: "",
      code: "",
      pc_district_id: "",
      assembly_number: 0,
      constituency_type: "",
      population: "",
      is_active: true,
    },
  });

  const formData = watch();

  const fetchPcDistricts = useCallback(async () => {
    try {
      const response = await hierarchyAPI.pcDistricts.getAll();
      setPcDistricts(response || []);
    } catch (error) {
      console.error("Error fetching PC Districts:", error);
      toast.error("Failed to Load PC Districts", {
        description: "Could not load PC Districts list.",
      });
    }
  }, []);

  const fetchAssemblies = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await hierarchyAPI.assemblies.getAll();
      setAssemblies(response || []);
      setRetryCount(0);
    } catch (error: any) {
      console.error("Error fetching Assemblies:", error);

      if (error.code === "ERR_NETWORK" || error.message === "Network Error") {
        setError(
          "🚨 Cannot connect to server. Please check if the backend server is running.",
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
        setError("❌ Failed to load Assemblies. Please try again.");
        toast.error("Failed to Load", {
          description: "Could not load Assemblies. Please refresh.",
        });
      }

      setAssemblies([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAssemblies();
    fetchPcDistricts();
  }, [fetchAssemblies, fetchPcDistricts]);

  useEffect(() => {
    if (error && retryCount < 3) {
      const timer = setTimeout(() => {
        setRetryCount((prev) => prev + 1);
        fetchAssemblies();
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, [error, retryCount, fetchAssemblies]);

  const onSubmit = async (data: AssemblyFormData) => {
    setIsSubmitting(true);

    try {
      if (editingItem) {
        await hierarchyAPI.assemblies.update(editingItem.id, data);
        toast.success("Updated Successfully", {
          description: `${data.name} has been updated.`,
        });
      } else {
        await hierarchyAPI.assemblies.create(data);
        toast.success("Created Successfully", {
          description: `${data.name} has been added.`,
        });
      }
      await fetchAssemblies();
      closeDialog();
    } catch (error) {
      console.error("Error saving Assembly:", error);
      toast.error("Operation Failed", {
        description: "Could not save Assembly. Please try again.",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (!deletingId) return;

    try {
      await hierarchyAPI.assemblies.delete(deletingId);
      toast.success("Deleted Successfully", {
        description: "Assembly has been deleted.",
      });
      await fetchAssemblies();
      setIsDeleteDialogOpen(false);
      setDeletingId(null);
    } catch (error) {
      console.error("Error deleting Assembly:", error);
      toast.error("Delete Failed", {
        description: "Could not delete Assembly. Please try again.",
      });
    }
  };

  const openCreateDialog = () => {
    setEditingItem(null);
    reset({
      name: "",
      code: "",
      pc_district_id: "",
      assembly_number: 0,
      constituency_type: "",
      population: "",
      is_active: true,
    });
    setIsDialogOpen(true);
  };

  const openEditDialog = (item: Assembly) => {
    setEditingItem(item);
    reset({
      name: item.name,
      code: item.code,
      pc_district_id: item.pc_district_id,
      assembly_number: item.assembly_number || 0,
      constituency_type: item.constituency_type || "",
      population: item.population || "",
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
      pc_district_id: "",
      assembly_number: 0,
      constituency_type: "",
      population: "",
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

  const filteredItems = assemblies.filter(
    (item) =>
      item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.code.toLowerCase().includes(searchTerm.toLowerCase()),
  );

  const totalPages = Math.ceil(filteredItems.length / itemsPerPage);
  const paginatedItems = filteredItems.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage,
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
            Assemblies
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Manage all Assembly Constituencies in the system
          </p>
        </div>
        <Button
          onClick={openCreateDialog}
          className="h-10 bg-red-600 hover:bg-red-700 cursor-pointer"
        >
          <Plus className="h-4 w-4 mr-2" />
          Add Assembly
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
            onClick={() => fetchAssemblies()}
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
              onClick={() => fetchAssemblies()}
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
                  PC District
                </TableHead>
                <TableHead className="text-left text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                  State
                </TableHead>
                <TableHead className="text-left text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                  Status
                </TableHead>
                <TableHead className="text-center text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                  Blocks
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
                      : "No Assemblies found. Click 'Add Assembly' to create one."}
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
                        {item.pc_district_name || "-"}
                      </TableCell>
                      <TableCell className="text-slate-600 dark:text-slate-300">
                        {item.state_name || "-"}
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
                          {item.block_count || 0}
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
              {editingItem ? "Edit Assembly" : "Add Assembly"}
            </DialogTitle>
            <DialogDescription>
              {editingItem
                ? "Update the Assembly details below."
                : "Fill in the details to create a new Assembly."}
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSubmit(onSubmit)}>
            <div className="space-y-4 py-4">
              {/* PC District Dropdown */}
              <div className="space-y-2">
                <Label htmlFor="pc_district_id" className="cursor-pointer">
                  PC District <span className="text-red-500">*</span>
                </Label>
                <Select
                  value={formData.pc_district_id || ""}
                  onValueChange={(value: string | null) => {
                    if (value) {
                      setValue("pc_district_id", value);
                    }
                  }}
                >
                  <SelectTrigger
                    className={errors.pc_district_id ? "border-red-500" : ""}
                  >
                    <SelectValue placeholder="Select a PC District" />
                  </SelectTrigger>
                  <SelectContent>
                    {pcDistricts.map((item) => (
                      <SelectItem
                        key={item.id}
                        value={item.id}
                        className="cursor-pointer"
                      >
                        {item.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {errors.pc_district_id && (
                  <p className="text-sm text-red-500">
                    {errors.pc_district_id.message}
                  </p>
                )}
              </div>

              {/* Name */}
              <div className="space-y-2">
                <Label htmlFor="name" className="cursor-pointer">
                  Assembly Name <span className="text-red-500">*</span>
                </Label>
                <Input
                  id="name"
                  placeholder="e.g., Rajnagar"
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
                  Assembly Code <span className="text-red-500">*</span>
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

              {/* Assembly Number */}
              <div className="space-y-2">
                <Label htmlFor="assembly_number" className="cursor-pointer">
                  Assembly Number
                </Label>
                <Input
                  id="assembly_number"
                  type="number"
                  placeholder="e.g., 1"
                  {...register("assembly_number", { valueAsNumber: true })}
                />
              </div>

              {/* Constituency Type */}
              <div className="space-y-2">
                <Label htmlFor="constituency_type" className="cursor-pointer">
                  Constituency Type
                </Label>
                <Input
                  id="constituency_type"
                  placeholder="e.g., General, SC, ST"
                  {...register("constituency_type")}
                />
              </div>

              {/* Population */}
              <div className="space-y-2">
                <Label htmlFor="population" className="cursor-pointer">
                  Population
                </Label>
                <Input
                  id="population"
                  placeholder="e.g., 250,000"
                  {...register("population")}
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
            <DialogTitle>Delete Assembly</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete this Assembly?
              <br />
              <span className="text-red-500 font-medium mt-2 block">
                ⚠️ Assemblies with associated Blocks cannot be deleted.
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
