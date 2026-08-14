"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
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
  Eye,
  Upload,
  FileSpreadsheet,
  Users,
  User,
  Phone,
  Mail,
  MapPin,
  Building,
  CheckCircle,
  XCircle,
  AlertCircle,
  Info,
  X,
  Filter,
  UserCheck,
  UserX,
  Calendar,
  Hash,
  FileText,
  Download,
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
import { clientsAPI, importantPersonsAPI, importantPersonTypesAPI, hierarchyAPI } from "@/app/services/api";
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
  color_code: string;
}

interface Booth {
  id: string;
  name: string;
  code: string;
}

interface ImportantPerson {
  id: string;
  full_name: string;
  father_name: string;
  mother_name: string;
  gender: string;
  date_of_birth: string;
  age: number;
  email: string;
  phone: string;
  alternate_phone: string;
  whatsapp_number: string;
  address: string;
  city: string;
  state: string;
  pincode: string;
  voter_id: string;
  aadhar_number: string;
  pan_number: string;
  profile_image: string;
  designation: string;
  organization: string;
  notes: string;
  is_active: boolean;
  is_verified: boolean;
  client_id: string;
  booth_id: string;
  person_type_id: string;
  person_type_name: string;
  person_type_code: string;
  booth_name: string;
  verified_by: string;
  verified_at: string;
  created_by: string;
  created_at: string;
  updated_at: string;
}

// ============================================
// 📝 ZOD VALIDATION SCHEMA
// ============================================

const personSchema = z.object({
  full_name: z.string()
    .min(2, "Full name must be at least 2 characters")
    .max(100, "Full name must be less than 100 characters"),
  father_name: z.string()
    .min(2, "Father name must be at least 2 characters")
    .max(100, "Father name must be less than 100 characters"),
  mother_name: z.string().max(100, "Mother name must be less than 100 characters").optional(),
  gender: z.string().min(1, "Gender is required"),
  date_of_birth: z.string().optional(),
  age: z.number().min(0, "Age must be 0 or greater").max(150, "Age must be less than 150").optional(),
  email: z.string().email("Invalid email format").min(1, "Email is required"),
  phone: z.string()
    .min(10, "Phone must be at least 10 digits")
    .max(15, "Phone must be less than 15 digits")
    .regex(/^[0-9+\-\s()]+$/, "Invalid phone format"),
  alternate_phone: z.string().optional(),
  whatsapp_number: z.string().optional(),
  address: z.string().min(5, "Address must be at least 5 characters"),
  city: z.string().optional(),
  state: z.string().optional(),
  pincode: z.string().optional(),
  voter_id: z.string().optional(),
  aadhar_number: z.string().optional(),
  pan_number: z.string().optional(),
  profile_image: z.string().optional(),
  designation: z.string().optional(),
  organization: z.string().optional(),
  notes: z.string().max(500, "Notes must be less than 500 characters").optional(),
  is_active: z.boolean().default(true),
  is_verified: z.boolean().default(false),
  client_id: z.string().min(1, "Client is required"),
  booth_id: z.string().min(1, "Booth is required"),
  person_type_id: z.string().min(1, "Person type is required"),
});

type PersonFormData = z.infer<typeof personSchema>;

// ============================================
// 🖥️ MAIN COMPONENT
// ============================================

export default function ImportantPersonsManagement() {
  // ========== STATE ==========
  const [persons, setPersons] = useState<ImportantPerson[]>([]);
  const [clients, setClients] = useState<Client[]>([]);
  const [personTypes, setPersonTypes] = useState<PersonType[]>([]);
  const [booths, setBooths] = useState<Booth[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedClientId, setSelectedClientId] = useState<string>("");
  const [selectedTypeId, setSelectedTypeId] = useState<string>("");
  const [selectedBoothId, setSelectedBoothId] = useState<string>("");
  const [stats, setStats] = useState<any>(null);

  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const [totalItems, setTotalItems] = useState(0);
  const itemsPerPage = 10;

  // Dialog states
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [isImportDialogOpen, setIsImportDialogOpen] = useState(false);
  const [editingPerson, setEditingPerson] = useState<ImportantPerson | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [importFile, setImportFile] = useState<File | null>(null);
  const [isImporting, setIsImporting] = useState(false);

  // ========== REACT HOOK FORM ==========
  const {
    register,
    handleSubmit,
    reset,
    watch,
    setValue,
    formState: { errors, isDirty, isValid },
  } = useForm<PersonFormData>({
    resolver: zodResolver(personSchema) as any,
    defaultValues: {
      full_name: "",
      father_name: "",
      mother_name: "",
      gender: "",
      date_of_birth: "",
      age: 0,
      email: "",
      phone: "",
      alternate_phone: "",
      whatsapp_number: "",
      address: "",
      city: "",
      state: "",
      pincode: "",
      voter_id: "",
      aadhar_number: "",
      pan_number: "",
      profile_image: "",
      designation: "",
      organization: "",
      notes: "",
      is_active: true,
      is_verified: false,
      client_id: "",
      booth_id: "",
      person_type_id: "",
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
        setValue("client_id", response.items[0].id);
      }
    } catch (error) {
      console.error("Error fetching clients:", error);
      toast.error("Failed to Load Clients");
    }
  }, [selectedClientId, setValue]);

  const fetchPersonTypes = useCallback(async () => {
    if (!selectedClientId) return;
    try {
      const response = await importantPersonTypesAPI.getAll({
        client_id: selectedClientId,
        is_active: true,
      });
      setPersonTypes(response || []);
    } catch (error) {
      console.error("Error fetching person types:", error);
    }
  }, [selectedClientId]);

  const fetchBooths = useCallback(async () => {
    try {
      const response = await hierarchyAPI.pollingBooths.getAll();
      setBooths(response || []);
    } catch (error) {
      console.error("Error fetching booths:", error);
    }
  }, []);

  const fetchStats = useCallback(async () => {
    if (!selectedClientId) return;
    try {
      const response = await importantPersonsAPI.getStats(selectedClientId);
      setStats(response);
    } catch (error) {
      console.error("Error fetching stats:", error);
    }
  }, [selectedClientId]);

  const fetchPersons = useCallback(async () => {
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
      if (selectedTypeId) params.person_type_id = selectedTypeId;
      if (selectedBoothId) params.booth_id = selectedBoothId;
      if (searchTerm) params.search = searchTerm;

      const response = await importantPersonsAPI.getAll(params);
      setPersons(response || []);
      setTotalItems(response?.length || 0);
    } catch (error: any) {
      console.error("Error fetching persons:", error);
      if (error.code === "ERR_NETWORK" || error.message === "Network Error") {
        setError("🚨 Cannot connect to server. Please check your network.");
      } else {
        setError("❌ Failed to load persons. Please try again.");
      }
      setPersons([]);
    } finally {
      setLoading(false);
    }
  }, [selectedClientId, selectedTypeId, selectedBoothId, searchTerm, currentPage, itemsPerPage]);

  useEffect(() => {
    fetchClients();
    fetchBooths();
  }, [fetchClients, fetchBooths]);

  useEffect(() => {
    if (selectedClientId) {
      fetchPersonTypes();
      fetchStats();
      fetchPersons();
    }
  }, [selectedClientId, fetchPersonTypes, fetchStats, fetchPersons]);

  // ========== CRUD OPERATIONS ==========

  const onSubmit = async (data: PersonFormData) => {
    setIsSubmitting(true);
    try {
      if (editingPerson) {
        await importantPersonsAPI.update(
          editingPerson.id,
          {
            full_name: data.full_name,
            father_name: data.father_name,
            mother_name: data.mother_name || "",
            gender: data.gender,
            date_of_birth: data.date_of_birth || "",
            age: data.age || 0,
            email: data.email,
            phone: data.phone,
            alternate_phone: data.alternate_phone || "",
            whatsapp_number: data.whatsapp_number || "",
            address: data.address,
            city: data.city || "",
            state: data.state || "",
            pincode: data.pincode || "",
            voter_id: data.voter_id || "",
            aadhar_number: data.aadhar_number || "",
            pan_number: data.pan_number || "",
            profile_image: data.profile_image || "",
            designation: data.designation || "",
            organization: data.organization || "",
            notes: data.notes || "",
            is_active: data.is_active,
            is_verified: data.is_verified,
            booth_id: data.booth_id,
            person_type_id: data.person_type_id,
          },
          selectedClientId
        );
        toast.success("✅ Person Updated", {
          description: `${data.full_name} has been updated successfully.`,
          icon: <CheckCircle className="h-4 w-4" />,
        });
      } else {
        await importantPersonsAPI.create({
          ...data,
          client_id: selectedClientId,
        });
        toast.success("✅ Person Created", {
          description: `${data.full_name} has been created successfully.`,
          icon: <CheckCircle className="h-4 w-4" />,
        });
      }
      await fetchPersons();
      await fetchStats();
      closeDialog();
    } catch (error) {
      console.error("Error saving person:", error);
      toast.error("❌ Failed to Save", {
        description: "Could not save person. Please try again.",
        icon: <AlertCircle className="h-4 w-4" />,
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (!deletingId) return;
    try {
      await importantPersonsAPI.delete(deletingId, selectedClientId);
      toast.success("🗑️ Person Deleted", {
        description: "Person has been deleted successfully.",
      });
      await fetchPersons();
      await fetchStats();
      setIsDeleteDialogOpen(false);
      setDeletingId(null);
    } catch (error) {
      console.error("Error deleting person:", error);
      toast.error("❌ Delete Failed", {
        description: "Could not delete person. Please try again.",
        icon: <AlertCircle className="h-4 w-4" />,
      });
    }
  };

  // ========== IMPORT ==========

  const handleImport = async () => {
    if (!importFile || !selectedClientId) return;
    setIsImporting(true);
    try {
      await importantPersonsAPI.import(selectedClientId, importFile);
      toast.success("✅ Import Successful", {
        description: "Persons imported successfully.",
        icon: <FileSpreadsheet className="h-4 w-4" />,
      });
      setIsImportDialogOpen(false);
      setImportFile(null);
      await fetchPersons();
      await fetchStats();
    } catch (error) {
      console.error("Error importing persons:", error);
      toast.error("❌ Import Failed", {
        description: "Could not import persons. Please try again.",
        icon: <AlertCircle className="h-4 w-4" />,
      });
    } finally {
      setIsImporting(false);
    }
  };

  // ========== DIALOG HANDLERS ==========

  const openCreateDialog = () => {
    setEditingPerson(null);
    reset({
      full_name: "",
      father_name: "",
      mother_name: "",
      gender: "",
      date_of_birth: "",
      age: 0,
      email: "",
      phone: "",
      alternate_phone: "",
      whatsapp_number: "",
      address: "",
      city: "",
      state: "",
      pincode: "",
      voter_id: "",
      aadhar_number: "",
      pan_number: "",
      profile_image: "",
      designation: "",
      organization: "",
      notes: "",
      is_active: true,
      is_verified: false,
      client_id: selectedClientId,
      booth_id: "",
      person_type_id: "",
    });
    setIsDialogOpen(true);
  };

  const openEditDialog = (person: ImportantPerson) => {
    setEditingPerson(person);
    reset({
      full_name: person.full_name,
      father_name: person.father_name,
      mother_name: person.mother_name || "",
      gender: person.gender,
      date_of_birth: person.date_of_birth?.split("T")[0] || "",
      age: person.age || 0,
      email: person.email,
      phone: person.phone,
      alternate_phone: person.alternate_phone || "",
      whatsapp_number: person.whatsapp_number || "",
      address: person.address,
      city: person.city || "",
      state: person.state || "",
      pincode: person.pincode || "",
      voter_id: person.voter_id || "",
      aadhar_number: person.aadhar_number || "",
      pan_number: person.pan_number || "",
      profile_image: person.profile_image || "",
      designation: person.designation || "",
      organization: person.organization || "",
      notes: person.notes || "",
      is_active: person.is_active,
      is_verified: person.is_verified || false,
      client_id: selectedClientId,
      booth_id: person.booth_id,
      person_type_id: person.person_type_id,
    });
    setIsDialogOpen(true);
  };

  const closeDialog = () => {
    setIsDialogOpen(false);
    setEditingPerson(null);
    reset();
  };

  const openDeleteDialog = (id: string) => {
    setDeletingId(id);
    setIsDeleteDialogOpen(true);
  };

  // ========== FILTERING & PAGINATION ==========

  const filteredPersons = persons.filter((person) =>
    person.full_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    person.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
    person.phone.includes(searchTerm)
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
            Important Persons
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Manage all important persons with their types
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
            <Button
              variant="outline"
              onClick={() => setIsImportDialogOpen(true)}
              className="h-10 cursor-pointer"
            >
              <Upload className="h-4 w-4 mr-2" />
              Import Excel
            </Button>
          </motion.div>
          <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
            <Button onClick={openCreateDialog} className="h-10 bg-red-600 hover:bg-red-700 cursor-pointer">
              <Plus className="h-4 w-4 mr-2" />
              Add Person
            </Button>
          </motion.div>
          <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
            <Button
              variant="outline"
              onClick={() => { fetchPersons(); fetchStats(); }}
              className="h-10 cursor-pointer"
              disabled={loading}
            >
              <RefreshCw className={cn("h-4 w-4 mr-2", loading && "animate-spin")} />
              Refresh
            </Button>
          </motion.div>
        </div>
      </div>

      {/* ===== STATS CARDS ===== */}
      {stats && (
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-3">
          <motion.div whileHover={{ scale: 1.02 }} transition={{ duration: 0.2 }}>
            <Card className="border-0 shadow-sm bg-gradient-to-br from-blue-50 to-blue-100 dark:from-blue-950/30 dark:to-blue-900/30">
              <CardContent className="p-4 text-center">
                <Users className="h-5 w-5 mx-auto text-blue-600 dark:text-blue-400" />
                <p className="text-2xl font-bold text-blue-600 dark:text-blue-400">{stats.total_persons || 0}</p>
                <p className="text-xs text-slate-500 dark:text-slate-400">Total</p>
              </CardContent>
            </Card>
          </motion.div>
          <motion.div whileHover={{ scale: 1.02 }} transition={{ duration: 0.2 }}>
            <Card className="border-0 shadow-sm bg-gradient-to-br from-green-50 to-green-100 dark:from-green-950/30 dark:to-green-900/30">
              <CardContent className="p-4 text-center">
                <User className="h-5 w-5 mx-auto text-green-600 dark:text-green-400" />
                <p className="text-2xl font-bold text-green-600 dark:text-green-400">{stats.gender_breakdown?.male || 0}</p>
                <p className="text-xs text-slate-500 dark:text-slate-400">Male</p>
              </CardContent>
            </Card>
          </motion.div>
          <motion.div whileHover={{ scale: 1.02 }} transition={{ duration: 0.2 }}>
            <Card className="border-0 shadow-sm bg-gradient-to-br from-pink-50 to-pink-100 dark:from-pink-950/30 dark:to-pink-900/30">
              <CardContent className="p-4 text-center">
                <User className="h-5 w-5 mx-auto text-pink-600 dark:text-pink-400" />
                <p className="text-2xl font-bold text-pink-600 dark:text-pink-400">{stats.gender_breakdown?.female || 0}</p>
                <p className="text-xs text-slate-500 dark:text-slate-400">Female</p>
              </CardContent>
            </Card>
          </motion.div>
          <motion.div whileHover={{ scale: 1.02 }} transition={{ duration: 0.2 }}>
            <Card className="border-0 shadow-sm bg-gradient-to-br from-purple-50 to-purple-100 dark:from-purple-950/30 dark:to-purple-900/30">
              <CardContent className="p-4 text-center">
                <Hash className="h-5 w-5 mx-auto text-purple-600 dark:text-purple-400" />
                <p className="text-2xl font-bold text-purple-600 dark:text-purple-400">{stats.type_breakdown?.length || 0}</p>
                <p className="text-xs text-slate-500 dark:text-slate-400">Types</p>
              </CardContent>
            </Card>
          </motion.div>
          <motion.div whileHover={{ scale: 1.02 }} transition={{ duration: 0.2 }}>
            <Card className="border-0 shadow-sm bg-gradient-to-br from-green-50 to-green-100 dark:from-green-950/30 dark:to-green-900/30">
              <CardContent className="p-4 text-center">
                <UserCheck className="h-5 w-5 mx-auto text-green-600 dark:text-green-400" />
                <p className="text-2xl font-bold text-green-600 dark:text-green-400">{stats.verified_count || 0}</p>
                <p className="text-xs text-slate-500 dark:text-slate-400">Verified</p>
              </CardContent>
            </Card>
          </motion.div>
          <motion.div whileHover={{ scale: 1.02 }} transition={{ duration: 0.2 }}>
            <Card className="border-0 shadow-sm bg-gradient-to-br from-amber-50 to-amber-100 dark:from-amber-950/30 dark:to-amber-900/30">
              <CardContent className="p-4 text-center">
                <UserX className="h-5 w-5 mx-auto text-amber-600 dark:text-amber-400" />
                <p className="text-2xl font-bold text-amber-600 dark:text-amber-400">{stats.unverified_count || 0}</p>
                <p className="text-xs text-slate-500 dark:text-slate-400">Unverified</p>
              </CardContent>
            </Card>
          </motion.div>
        </div>
      )}

      {/* ===== CLIENT SELECTOR & FILTERS ===== */}
      <Card className="border-0 shadow-sm">
        <CardContent className="p-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            <div>
              <Label htmlFor="client" className="text-sm font-medium">Client</Label>
              <Select
                value={selectedClientId || ""}
                onValueChange={(value: string | null) => {
                  if (value) { 
                    setSelectedClientId(value); 
                    setValue("client_id", value);
                    setCurrentPage(1); 
                  }
                }}
              >
                <SelectTrigger className="h-9 mt-1 cursor-pointer">
                  <SelectValue placeholder="Select a client" />
                </SelectTrigger>
                <SelectContent>
                  {clients.map((client) => (
                    <SelectItem key={client.id} value={client.id} className="cursor-pointer">
                      {client.client_name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label htmlFor="type" className="text-sm font-medium">Person Type</Label>
              <Select
                value={selectedTypeId}
                onValueChange={(value) => { setSelectedTypeId(value || ""); setCurrentPage(1); }}
              >
                <SelectTrigger className="h-9 mt-1 cursor-pointer">
                  <SelectValue placeholder="All Types" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="">All Types</SelectItem>
                  {personTypes.map((type) => (
                    <SelectItem key={type.id} value={type.id} className="cursor-pointer">
                      <div className="flex items-center gap-2">
                        <span
                          className="w-2 h-2 rounded-full"
                          style={{ backgroundColor: type.color_code || "#e2e8f0" }}
                        />
                        {type.name}
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label htmlFor="booth" className="text-sm font-medium">Booth</Label>
              <Select
                value={selectedBoothId}
                onValueChange={(value) => { setSelectedBoothId(value || ""); setCurrentPage(1); }}
              >
                <SelectTrigger className="h-9 mt-1 cursor-pointer">
                  <SelectValue placeholder="All Booths" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="">All Booths</SelectItem>
                  {booths.map((booth) => (
                    <SelectItem key={booth.id} value={booth.id} className="cursor-pointer">
                      {booth.name || booth.code}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="lg:col-span-2">
              <Label htmlFor="search" className="text-sm font-medium">Search</Label>
              <div className="relative mt-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 pointer-events-none" />
                <Input
                  id="search"
                  placeholder="Search by name, email or phone..."
                  value={searchTerm}
                  onChange={(e) => { setSearchTerm(e.target.value); setCurrentPage(1); }}
                  className="pl-9 h-9"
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

      {/* ===== ACTIVE FILTERS BADGES ===== */}
      {(selectedTypeId || selectedBoothId || searchTerm) && (
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-sm text-slate-500 flex items-center gap-1">
            <Filter className="h-3 w-3" />
            Filters:
          </span>
          {selectedTypeId && (
            <Badge className="bg-blue-100 text-blue-600 hover:bg-blue-200 cursor-pointer" onClick={() => { setSelectedTypeId(""); setCurrentPage(1); }}>
              Type: {personTypes.find(t => t.id === selectedTypeId)?.name || selectedTypeId}
              <X className="h-3 w-3 ml-1" />
            </Badge>
          )}
          {selectedBoothId && (
            <Badge className="bg-purple-100 text-purple-600 hover:bg-purple-200 cursor-pointer" onClick={() => { setSelectedBoothId(""); setCurrentPage(1); }}>
              Booth: {booths.find(b => b.id === selectedBoothId)?.name || selectedBoothId}
              <X className="h-3 w-3 ml-1" />
            </Badge>
          )}
          {searchTerm && (
            <Badge className="bg-slate-100 text-slate-600 hover:bg-slate-200 cursor-pointer" onClick={() => { setSearchTerm(""); setCurrentPage(1); }}>
              Search: {searchTerm}
              <X className="h-3 w-3 ml-1" />
            </Badge>
          )}
          <Button
            variant="ghost"
            size="sm"
            onClick={() => { setSelectedTypeId(""); setSelectedBoothId(""); setSearchTerm(""); setCurrentPage(1); }}
            className="text-red-500 hover:text-red-600 hover:bg-red-50"
          >
            Clear All
          </Button>
        </div>
      )}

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
                onClick={() => fetchPersons()}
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
                <TableHead>Type</TableHead>
                <TableHead>Gender</TableHead>
                <TableHead className="hidden md:table-cell">Email</TableHead>
                <TableHead className="hidden sm:table-cell">Phone</TableHead>
                <TableHead className="hidden lg:table-cell">Booth</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Verified</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                <TableRow>
                  <TableCell colSpan={10} className="text-center py-12">
                    <motion.div
                      animate={{ rotate: 360 }}
                      transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                      className="inline-block"
                    >
                      <Loader2 className="h-8 w-8 text-slate-400" />
                    </motion.div>
                    <p className="mt-2 text-sm text-slate-500">Loading persons...</p>
                  </TableCell>
                </TableRow>
              ) : filteredPersons.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={10} className="text-center py-12">
                    <div className="flex flex-col items-center gap-2">
                      <Users className="h-12 w-12 text-slate-300" />
                      <p className="text-sm text-slate-500">No persons found</p>
                      <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                        <Button onClick={openCreateDialog} variant="outline" size="sm" className="mt-2 cursor-pointer">
                          <Plus className="h-4 w-4 mr-1" />
                          Add Person
                        </Button>
                      </motion.div>
                    </div>
                  </TableCell>
                </TableRow>
              ) : (
                <AnimatePresence>
                  {filteredPersons.map((person, index) => (
                    <motion.tr
                      key={person.id}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: 20 }}
                      transition={{ duration: 0.2, delay: index * 0.03 }}
                      className="hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors"
                    >
                      <TableCell>{(currentPage - 1) * itemsPerPage + index + 1}</TableCell>
                      <TableCell className="font-medium text-slate-900 dark:text-white">
                        <Link 
                          href={`/election/important-persons/${person.id}`} 
                          className="hover:text-red-600 hover:underline transition-colors flex items-center gap-2 group"
                        >
                          <span className="w-8 h-8 rounded-full bg-slate-200 dark:bg-slate-700 flex items-center justify-center text-xs font-bold text-slate-600 dark:text-slate-300">
                            {person.full_name.charAt(0).toUpperCase()}
                          </span>
                          <span>{person.full_name}</span>
                        </Link>
                      </TableCell>
                      <TableCell>
                        <Badge
                          style={{
                            backgroundColor: personTypes.find(t => t.id === person.person_type_id)?.color_code || "#64748b",
                            color: "#fff",
                          }}
                          className="text-xs"
                        >
                          {person.person_type_name || person.person_type_code}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline" className={cn(
                          person.gender === "Male" && "border-blue-200 text-blue-600 bg-blue-50",
                          person.gender === "Female" && "border-pink-200 text-pink-600 bg-pink-50",
                          person.gender === "Other" && "border-purple-200 text-purple-600 bg-purple-50",
                        )}>
                          {person.gender || "-"}
                        </Badge>
                      </TableCell>
                      <TableCell className="hidden md:table-cell">
                        <div className="flex items-center gap-1 text-sm">
                          <Mail className="h-3 w-3 text-slate-400" />
                          <span className="truncate max-w-[120px]">{person.email}</span>
                        </div>
                      </TableCell>
                      <TableCell className="hidden sm:table-cell">
                        <div className="flex items-center gap-1 text-sm">
                          <Phone className="h-3 w-3 text-slate-400" />
                          {person.phone}
                        </div>
                      </TableCell>
                      <TableCell className="hidden lg:table-cell">
                        <Badge variant="outline" className="text-xs">
                          {person.booth_name || "-"}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <Badge
                          className={cn(
                            person.is_active
                              ? "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400"
                              : "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400"
                          )}
                        >
                          {person.is_active ? "Active" : "Inactive"}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        {person.is_verified ? (
                          <motion.div
                            initial={{ scale: 0 }}
                            animate={{ scale: 1 }}
                            transition={{ type: "spring", stiffness: 300 }}
                          >
                            <CheckCircle className="h-5 w-5 text-green-500" />
                          </motion.div>
                        ) : (
                          <XCircle className="h-5 w-5 text-slate-300" />
                        )}
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex items-center justify-end gap-1">
                          <motion.div whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }}>
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => openEditDialog(person)}
                              className="h-8 w-8 text-blue-600 hover:text-blue-700 hover:bg-blue-50 cursor-pointer"
                            >
                              <Pencil className="h-4 w-4" />
                            </Button>
                          </motion.div>
                          <motion.div whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }}>
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => openDeleteDialog(person.id)}
                              className="h-8 w-8 text-red-600 hover:text-red-700 hover:bg-red-50 cursor-pointer"
                            >
                              <Trash2 className="h-4 w-4" />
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
        <DialogContent className="sm:max-w-[650px] max-h-[90vh] overflow-y-auto">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
          >
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                {editingPerson ? (
                  <>
                    <Pencil className="h-5 w-5 text-blue-600" />
                    Edit Important Person
                  </>
                ) : (
                  <>
                    <Plus className="h-5 w-5 text-green-600" />
                    Add Important Person
                  </>
                )}
              </DialogTitle>
              <DialogDescription>
                {editingPerson
                  ? "Update the person details below."
                  : "Fill in the details to create a new important person."}
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleSubmit(onSubmit)}>
              <div className="space-y-4 py-4">
                {/* Client - Hidden */}
                <input type="hidden" {...register("client_id")} value={selectedClientId} />

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="full_name" className="flex items-center gap-1">
                      Full Name <span className="text-red-500">*</span>
                    </Label>
                    <Input
                      id="full_name"
                      placeholder="e.g., John Doe"
                      {...register("full_name")}
                      className={cn(errors.full_name ? "border-red-500 focus-visible:ring-red-500" : "")}
                    />
                    {errors.full_name && (
                      <motion.p
                        initial={{ opacity: 0, y: -5 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="text-sm text-red-500 flex items-center gap-1"
                      >
                        <AlertCircle className="h-3 w-3" />
                        {errors.full_name.message}
                      </motion.p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="gender" className="flex items-center gap-1">
                      Gender <span className="text-red-500">*</span>
                    </Label>
                    <Select
                      value={formData.gender}
                      onValueChange={(value) => {
                        setValue("gender", value ?? "");
                      }}
                    >
                      <SelectTrigger className={cn(errors.gender ? "border-red-500 focus-visible:ring-red-500" : "")}>
                        <SelectValue placeholder="Select gender" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Male">Male</SelectItem>
                        <SelectItem value="Female">Female</SelectItem>
                        <SelectItem value="Other">Other</SelectItem>
                      </SelectContent>
                    </Select>
                    {errors.gender && (
                      <motion.p
                        initial={{ opacity: 0, y: -5 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="text-sm text-red-500 flex items-center gap-1"
                      >
                        <AlertCircle className="h-3 w-3" />
                        {errors.gender.message}
                      </motion.p>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="father_name" className="flex items-center gap-1">
                      Father Name <span className="text-red-500">*</span>
                    </Label>
                    <Input
                      id="father_name"
                      placeholder="e.g., Ram Kumar"
                      {...register("father_name")}
                      className={cn(errors.father_name ? "border-red-500 focus-visible:ring-red-500" : "")}
                    />
                    {errors.father_name && (
                      <motion.p
                        initial={{ opacity: 0, y: -5 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="text-sm text-red-500 flex items-center gap-1"
                      >
                        <AlertCircle className="h-3 w-3" />
                        {errors.father_name.message}
                      </motion.p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="mother_name">Mother Name</Label>
                    <Input
                      id="mother_name"
                      placeholder="e.g., Sita Devi"
                      {...register("mother_name")}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="date_of_birth">Date of Birth</Label>
                    <Input
                      id="date_of_birth"
                      type="date"
                      {...register("date_of_birth")}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="age">Age</Label>
                    <Input
                      id="age"
                      type="number"
                      placeholder="e.g., 45"
                      {...register("age", { valueAsNumber: true })}
                    />
                    {errors.age && (
                      <p className="text-sm text-red-500">{errors.age.message}</p>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="email" className="flex items-center gap-1">
                      Email <span className="text-red-500">*</span>
                    </Label>
                    <Input
                      id="email"
                      type="email"
                      placeholder="john@example.com"
                      {...register("email")}
                      className={cn(errors.email ? "border-red-500 focus-visible:ring-red-500" : "")}
                    />
                    {errors.email && (
                      <motion.p
                        initial={{ opacity: 0, y: -5 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="text-sm text-red-500 flex items-center gap-1"
                      >
                        <AlertCircle className="h-3 w-3" />
                        {errors.email.message}
                      </motion.p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="phone" className="flex items-center gap-1">
                      Phone <span className="text-red-500">*</span>
                    </Label>
                    <Input
                      id="phone"
                      placeholder="e.g., 9876543210"
                      {...register("phone")}
                      className={cn(errors.phone ? "border-red-500 focus-visible:ring-red-500" : "")}
                    />
                    {errors.phone && (
                      <motion.p
                        initial={{ opacity: 0, y: -5 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="text-sm text-red-500 flex items-center gap-1"
                      >
                        <AlertCircle className="h-3 w-3" />
                        {errors.phone.message}
                      </motion.p>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="alternate_phone">Alternate Phone</Label>
                    <Input
                      id="alternate_phone"
                      placeholder="e.g., 9876543211"
                      {...register("alternate_phone")}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="whatsapp_number">WhatsApp Number</Label>
                    <Input
                      id="whatsapp_number"
                      placeholder="e.g., 9876543212"
                      {...register("whatsapp_number")}
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="address" className="flex items-center gap-1">
                    Address <span className="text-red-500">*</span>
                  </Label>
                  <Input
                    id="address"
                    placeholder="e.g., 123, Main Road"
                    {...register("address")}
                    className={cn(errors.address ? "border-red-500 focus-visible:ring-red-500" : "")}
                  />
                  {errors.address && (
                    <motion.p
                      initial={{ opacity: 0, y: -5 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="text-sm text-red-500 flex items-center gap-1"
                    >
                      <AlertCircle className="h-3 w-3" />
                      {errors.address.message}
                    </motion.p>
                  )}
                </div>

                <div className="grid grid-cols-3 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="city">City</Label>
                    <Input
                      id="city"
                      placeholder="e.g., Lucknow"
                      {...register("city")}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="state">State</Label>
                    <Input
                      id="state"
                      placeholder="e.g., Uttar Pradesh"
                      {...register("state")}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="pincode">Pincode</Label>
                    <Input
                      id="pincode"
                      placeholder="e.g., 226001"
                      {...register("pincode")}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="booth_id" className="flex items-center gap-1">
                      Booth <span className="text-red-500">*</span>
                    </Label>
                    <Select
                      value={formData.booth_id}
                      onValueChange={(value) => {
                        setValue("booth_id", value ?? "");
                      }}
                    >
                      <SelectTrigger className={cn(errors.booth_id ? "border-red-500 focus-visible:ring-red-500" : "")}>
                        <SelectValue placeholder="Select booth" />
                      </SelectTrigger>
                      <SelectContent>
                        {booths.map((booth) => (
                          <SelectItem key={booth.id} value={booth.id}>
                            {booth.name || booth.code}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    {errors.booth_id && (
                      <motion.p
                        initial={{ opacity: 0, y: -5 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="text-sm text-red-500 flex items-center gap-1"
                      >
                        <AlertCircle className="h-3 w-3" />
                        {errors.booth_id.message}
                      </motion.p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="person_type_id" className="flex items-center gap-1">
                      Person Type <span className="text-red-500">*</span>
                    </Label>
                    <Select
                      value={formData.person_type_id}
                      onValueChange={(value) => {
                        setValue("person_type_id", value ?? "");
                      }}
                    >
                      <SelectTrigger className={cn(errors.person_type_id ? "border-red-500 focus-visible:ring-red-500" : "")}>
                        <SelectValue placeholder="Select type" />
                      </SelectTrigger>
                      <SelectContent>
                        {personTypes.map((type) => (
                          <SelectItem key={type.id} value={type.id}>
                            <div className="flex items-center gap-2">
                              <span
                                className="w-2 h-2 rounded-full"
                                style={{ backgroundColor: type.color_code || "#e2e8f0" }}
                              />
                              {type.name}
                            </div>
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    {errors.person_type_id && (
                      <motion.p
                        initial={{ opacity: 0, y: -5 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="text-sm text-red-500 flex items-center gap-1"
                      >
                        <AlertCircle className="h-3 w-3" />
                        {errors.person_type_id.message}
                      </motion.p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="designation">Designation</Label>
                    <Input
                      id="designation"
                      placeholder="e.g., Manager"
                      {...register("designation")}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="organization">Organization</Label>
                    <Input
                      id="organization"
                      placeholder="e.g., ABC Corp"
                      {...register("organization")}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="voter_id">Voter ID</Label>
                    <Input
                      id="voter_id"
                      placeholder="e.g., ABC123"
                      {...register("voter_id")}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="aadhar_number">Aadhar Number</Label>
                    <Input
                      id="aadhar_number"
                      placeholder="e.g., 1234-5678-9012"
                      {...register("aadhar_number")}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="pan_number">PAN Number</Label>
                    <Input
                      id="pan_number"
                      placeholder="e.g., ABCDE1234F"
                      {...register("pan_number")}
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="notes">Notes</Label>
                  <Textarea
                    id="notes"
                    placeholder="Additional notes..."
                    {...register("notes")}
                    rows={2}
                    className={cn(errors.notes ? "border-red-500 focus-visible:ring-red-500" : "")}
                  />
                  {errors.notes && (
                    <p className="text-sm text-red-500">{errors.notes.message}</p>
                  )}
                </div>

                <div className="flex items-center space-x-4">
                  <div className="flex items-center space-x-2">
                    <input
                      type="checkbox"
                      id="is_active"
                      checked={formData.is_active}
                      onChange={(e) => setValue("is_active", e.target.checked)}
                      className="h-4 w-4 rounded border-slate-300 text-red-600 focus:ring-red-500 cursor-pointer"
                    />
                    <Label htmlFor="is_active" className="cursor-pointer">
                      Active
                    </Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <input
                      type="checkbox"
                      id="is_verified"
                      checked={formData.is_verified}
                      onChange={(e) => setValue("is_verified", e.target.checked)}
                      className="h-4 w-4 rounded border-slate-300 text-red-600 focus:ring-red-500 cursor-pointer"
                    />
                    <Label htmlFor="is_verified" className="cursor-pointer">
                      Verified
                    </Label>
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
                        {editingPerson ? "Updating..." : "Creating..."}
                      </>
                    ) : (
                      editingPerson ? "Update" : "Create"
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
                Delete Person
              </DialogTitle>
              <DialogDescription>
                Are you sure you want to delete this person?
                <br />
                <span className="text-red-500 font-medium mt-2 block">
                  ⚠️ This action cannot be undone.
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

      {/* ===== IMPORT DIALOG ===== */}
      <Dialog open={isImportDialogOpen} onOpenChange={setIsImportDialogOpen}>
        <DialogContent className="sm:max-w-[500px]">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
          >
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <FileSpreadsheet className="h-5 w-5 text-green-600" />
                Import Important Persons
              </DialogTitle>
              <DialogDescription>
                Upload an Excel file with important person data.
                <br />
                <span className="text-xs text-slate-400 mt-1 block">
                  Supported formats: .xlsx, .xls
                </span>
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div 
                className={cn(
                  "border-2 border-dashed rounded-lg p-8 text-center transition-colors",
                  importFile ? "border-green-300 bg-green-50 dark:bg-green-950/20" : "border-slate-200 dark:border-slate-700 hover:border-slate-300"
                )}
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => {
                  e.preventDefault();
                  const file = e.dataTransfer.files?.[0];
                  if (file) setImportFile(file);
                }}
              >
                {importFile ? (
                  <div className="flex flex-col items-center gap-2">
                    <FileSpreadsheet className="h-12 w-12 text-green-500" />
                    <p className="text-sm font-medium text-slate-700 dark:text-slate-300">{importFile.name}</p>
                    <p className="text-xs text-slate-500">{(importFile.size / 1024).toFixed(2)} KB</p>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => setImportFile(null)}
                      className="text-red-500 hover:text-red-600"
                    >
                      <X className="h-4 w-4 mr-1" />
                      Remove
                    </Button>
                  </div>
                ) : (
                  <div className="flex flex-col items-center gap-2">
                    <FileSpreadsheet className="h-12 w-12 text-slate-400" />
                    <p className="text-sm text-slate-500">Drop your Excel file here or click to browse</p>
                    <p className="text-xs text-slate-400">Supported: .xlsx, .xls</p>
                    <Input
                      type="file"
                      accept=".xlsx,.xls"
                      onChange={(e) => setImportFile(e.target.files?.[0] || null)}
                      className="mt-2 cursor-pointer max-w-[200px]"
                    />
                  </div>
                )}
              </div>
              <div className="flex items-start gap-2 p-3 bg-blue-50 dark:bg-blue-950/30 rounded-lg">
                <Info className="h-4 w-4 text-blue-500 flex-shrink-0 mt-0.5" />
                <div className="text-xs text-blue-600 dark:text-blue-400">
                  <p className="font-medium">File Requirements:</p>
                  <ul className="list-disc list-inside space-y-0.5 mt-1">
                    <li>Columns must match the required fields</li>
                    <li>Name, email, phone, and address are required</li>
                    <li>Date format: YYYY-MM-DD</li>
                  </ul>
                </div>
              </div>
            </div>
            <DialogFooter>
              <Button
                variant="outline"
                onClick={() => setIsImportDialogOpen(false)}
                className="cursor-pointer"
              >
                Cancel
              </Button>
              <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
                <Button
                  onClick={handleImport}
                  disabled={!importFile || isImporting}
                  className="bg-red-600 hover:bg-red-700 cursor-pointer disabled:opacity-50"
                >
                  {isImporting ? (
                    <>
                      <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                      Importing...
                    </>
                  ) : (
                    <>
                      <Upload className="h-4 w-4 mr-2" />
                      Import
                    </>
                  )}
                </Button>
              </motion.div>
            </DialogFooter>
          </motion.div>
        </DialogContent>
      </Dialog>
    </motion.div>
  );
}