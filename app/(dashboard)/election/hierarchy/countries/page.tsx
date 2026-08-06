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
  Eye,
  EyeOff,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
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

interface Country {
  id: string;
  code: string;
  name: string;
  is_active: boolean;
  iso_code: string;
  phone_code: string;
  currency: string;
  capital: string;
  region: string;
  sub_region: string;
  flag_url: string;
  state_count: number;
  created_at: string;
  updated_at: string;
}

const countrySchema = z.object({
  name: z.string().min(1, "Country name is required"),
  code: z.string().min(1, "Country code is required"),
  iso_code: z.string().optional(),
  phone_code: z.string().optional(),
  currency: z.string().optional(),
  capital: z.string().optional(),
  region: z.string().optional(),
  sub_region: z.string().optional(),
  flag_url: z.string().optional(),
  is_active: z.boolean().default(true),
});

type CountryFormData = z.infer<typeof countrySchema>;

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
              className="h-4 w-16 bg-slate-200 dark:bg-slate-700 rounded"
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
              className="h-4 w-16 bg-slate-200 dark:bg-slate-700 rounded"
            />
          </TableCell>
          <TableCell>
            <motion.div
              animate={{ opacity: [0.5, 1, 0.5] }}
              transition={{ duration: 1.5, repeat: Infinity, delay: 0.6 }}
              className="h-5 w-16 bg-slate-200 dark:bg-slate-700 rounded-full"
            />
          </TableCell>
          <TableCell className="text-center">
            <motion.div
              animate={{ opacity: [0.5, 1, 0.5] }}
              transition={{ duration: 1.5, repeat: Infinity, delay: 0.7 }}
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

export default function CountriesManagement() {
  const [countries, setCountries] = useState<Country[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [retryCount, setRetryCount] = useState(0);

  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [editingCountry, setEditingCountry] = useState<Country | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    watch,
    setValue,
    formState: { errors },
  } = useForm<CountryFormData>({
    resolver: zodResolver(countrySchema) as any,
    defaultValues: {
      name: "",
      code: "",
      iso_code: "",
      phone_code: "",
      currency: "",
      capital: "",
      region: "",
      sub_region: "",
      flag_url: "",
      is_active: true,
    },
  });

  const formData = watch();

  const fetchCountries = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await hierarchyAPI.countries.getAll();
      setCountries(response || []);
      setRetryCount(0);
    } catch (error: any) {
      console.error("Error fetching countries:", error);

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
        setError("❌ Failed to load countries. Please try again.");
        toast.error("Failed to Load", {
          description: "Could not load countries. Please refresh.",
        });
      }

      setCountries([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchCountries();
  }, [fetchCountries]);

  useEffect(() => {
    if (error && retryCount < 3) {
      const timer = setTimeout(() => {
        setRetryCount((prev) => prev + 1);
        fetchCountries();
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, [error, retryCount, fetchCountries]);

  const onSubmit = async (data: CountryFormData) => {
    setIsSubmitting(true);

    try {
      if (editingCountry) {
        await hierarchyAPI.countries.update(editingCountry.id, data);
        toast.success("Updated Successfully", {
          description: `${data.name} has been updated.`,
        });
      } else {
        await hierarchyAPI.countries.create(data);
        toast.success("Created Successfully", {
          description: `${data.name} has been added.`,
        });
      }
      await fetchCountries();
      closeDialog();
    } catch (error) {
      console.error("Error saving country:", error);
      toast.error("Operation Failed", {
        description: "Could not save country. Please try again.",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (!deletingId) return;

    try {
      await hierarchyAPI.countries.delete(deletingId);
      toast.success("Deleted Successfully", {
        description: "Country has been deleted.",
      });
      await fetchCountries();
      setIsDeleteDialogOpen(false);
      setDeletingId(null);
    } catch (error) {
      console.error("Error deleting country:", error);
      toast.error("Delete Failed", {
        description: "Could not delete country. Please try again.",
      });
    }
  };

  const openCreateDialog = () => {
    setEditingCountry(null);
    reset({
      name: "",
      code: "",
      iso_code: "",
      phone_code: "",
      currency: "",
      capital: "",
      region: "",
      sub_region: "",
      flag_url: "",
      is_active: true,
    });
    setIsDialogOpen(true);
  };

  const openEditDialog = (country: Country) => {
    setEditingCountry(country);
    reset({
      name: country.name,
      code: country.code,
      iso_code: country.iso_code || "",
      phone_code: country.phone_code || "",
      currency: country.currency || "",
      capital: country.capital || "",
      region: country.region || "",
      sub_region: country.sub_region || "",
      flag_url: country.flag_url || "",
      is_active: country.is_active,
    });
    setIsDialogOpen(true);
  };

  const closeDialog = () => {
    setIsDialogOpen(false);
    setEditingCountry(null);
    reset({
      name: "",
      code: "",
      iso_code: "",
      phone_code: "",
      currency: "",
      capital: "",
      region: "",
      sub_region: "",
      flag_url: "",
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

  const filteredCountries = countries.filter(
    (country) =>
      country.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      country.code.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const totalPages = Math.ceil(filteredCountries.length / itemsPerPage);
  const paginatedCountries = filteredCountries.slice(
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
            Countries
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Manage all countries in the system
          </p>
        </div>
        <Button
          onClick={openCreateDialog}
          className="h-10 bg-red-600 hover:bg-red-700 cursor-pointer"
        >
          <Plus className="h-4 w-4 mr-2" />
          Add Country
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
              onClick={() => fetchCountries()}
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
              onClick={() => fetchCountries()}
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
                  ISO
                </TableHead>
                <TableHead className="text-left text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                  Phone
                </TableHead>
                <TableHead className="text-left text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                  Currency
                </TableHead>
                <TableHead className="text-left text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                  Status
                </TableHead>
                <TableHead className="text-center text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                  States
                </TableHead>
                <TableHead className="text-right text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider px-8">
                  Actions
                </TableHead>
              </TableRow>
            </TableHeader>

            {loading ? (
              <TableSkeleton rows={5} />
            ) : paginatedCountries.length === 0 ? (
              <TableBody>
                <TableRow>
                  <TableCell
                    colSpan={9}
                    className="text-center py-8 text-slate-500"
                  >
                    {error
                      ? "Unable to load data"
                      : "No countries found. Click 'Add Country' to create one."}
                  </TableCell>
                </TableRow>
              </TableBody>
            ) : (
              <TableBody>
                <AnimatePresence>
                  {paginatedCountries.map((country, index) => (
                    <motion.tr
                      key={country.id}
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
                        {country.code}
                      </TableCell>
                      <TableCell className="font-medium text-slate-900 dark:text-white">
                        {country.name}
                      </TableCell>
                      <TableCell className="text-slate-600 dark:text-slate-300">
                        {country.iso_code || "-"}
                      </TableCell>
                      <TableCell className="text-slate-600 dark:text-slate-300">
                        {country.phone_code || "-"}
                      </TableCell>
                      <TableCell className="text-slate-600 dark:text-slate-300">
                        {country.currency || "-"}
                      </TableCell>
                      <TableCell>
                        <span
                          className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                            country.is_active
                              ? "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400"
                              : "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400"
                          }`}
                        >
                          {country.is_active ? "Active" : "Inactive"}
                        </span>
                      </TableCell>
                      <TableCell className="text-center">
                        <span className="inline-flex items-center justify-center px-2 py-0.5 rounded-full bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 text-xs font-medium">
                          {country.state_count || 0}
                        </span>
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex items-center justify-end gap-1">
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => openEditDialog(country)}
                            className="h-8 w-8 text-blue-600 hover:text-blue-700 hover:bg-blue-50 dark:hover:bg-blue-950/30 cursor-pointer"
                          >
                            <Pencil className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => openDeleteDialog(country.id)}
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
            {Math.min(currentPage * itemsPerPage, filteredCountries.length)} of{" "}
            {filteredCountries.length} entries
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
              {editingCountry ? "Edit Country" : "Add Country"}
            </DialogTitle>
            <DialogDescription>
              {editingCountry
                ? "Update the country details below."
                : "Fill in the details to create a new country."}
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSubmit(onSubmit)}>
            <div className="space-y-4 py-4">
              {/* Name */}
              <div className="space-y-2">
                <Label htmlFor="name" className="cursor-pointer">
                  Country Name <span className="text-red-500">*</span>
                </Label>
                <Input
                  id="name"
                  placeholder="e.g., India"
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
                  Country Code <span className="text-red-500">*</span>
                </Label>
                <Input
                  id="code"
                  placeholder="e.g., IN"
                  className={errors.code ? "border-red-500" : ""}
                  {...register("code")}
                />
                {errors.code && (
                  <p className="text-sm text-red-500">{errors.code.message}</p>
                )}
              </div>

              {/* ISO Code */}
              <div className="space-y-2">
                <Label htmlFor="iso_code" className="cursor-pointer">
                  ISO Code
                </Label>
                <Input
                  id="iso_code"
                  placeholder="e.g., 33242"
                  {...register("iso_code")}
                />
              </div>

              {/* Phone Code */}
              <div className="space-y-2">
                <Label htmlFor="phone_code" className="cursor-pointer">
                  Phone Code
                </Label>
                <Input
                  id="phone_code"
                  placeholder="e.g., +91"
                  {...register("phone_code")}
                />
              </div>

              {/* Currency */}
              <div className="space-y-2">
                <Label htmlFor="currency" className="cursor-pointer">
                  Currency
                </Label>
                <Input
                  id="currency"
                  placeholder="e.g., INR"
                  {...register("currency")}
                />
              </div>

              {/* Capital */}
              <div className="space-y-2">
                <Label htmlFor="capital" className="cursor-pointer">
                  Capital
                </Label>
                <Input
                  id="capital"
                  placeholder="e.g., New Delhi"
                  {...register("capital")}
                />
              </div>

              {/* Region */}
              <div className="space-y-2">
                <Label htmlFor="region" className="cursor-pointer">
                  Region
                </Label>
                <Input
                  id="region"
                  placeholder="e.g., South Asia"
                  {...register("region")}
                />
              </div>

              {/* Sub Region */}
              <div className="space-y-2">
                <Label htmlFor="sub_region" className="cursor-pointer">
                  Sub Region
                </Label>
                <Input
                  id="sub_region"
                  placeholder="e.g., Southern Asia"
                  {...register("sub_region")}
                />
              </div>

              {/* Flag URL */}
              <div className="space-y-2">
                <Label htmlFor="flag_url" className="cursor-pointer">
                  Flag URL
                </Label>
                <Input
                  id="flag_url"
                  placeholder="e.g., https://example.com/flag.png"
                  {...register("flag_url")}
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
                    {editingCountry ? "Updating..." : "Creating..."}
                  </>
                ) : (
                  <>{editingCountry ? "Update" : "Create"}</>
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
            <DialogTitle>Delete Country</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete this country?
              <br />
              <span className="text-red-500 font-medium mt-2 block">
                ⚠️ Countries with associated states cannot be deleted.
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