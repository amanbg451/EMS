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
  UserPlus,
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
import { clientsAPI, boothVolunteerAPI } from "@/app/services/api";

// ============================================
// 📋 TYPE DEFINITIONS
// ============================================

interface Client {
  id: string;
  client_name: string;
  client_code: string;
}

interface BoothVolunteer {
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
  is_voter_linked: boolean;
  profile_image: string;
  aadhar_number: string;
  pan_number: string;
  is_active: boolean;
  is_verified: boolean;
  notes: string;
  client_id: string;
  booth_id: string;
  volunteer_type: string;
  shift_timing: string;
  availability_days: string;
  skills: string;
  assigned_task: string;
  created_by: string;
  created_at: string;
  updated_at: string;
  booth_name: string;
  client_name: string;
}

// ============================================
// 🖥️ MAIN COMPONENT
// ============================================

export default function BoothVolunteerManagement() {
  // ========== STATE ==========
  const [volunteers, setVolunteers] = useState<BoothVolunteer[]>([]);
  const [clients, setClients] = useState<Client[]>([]);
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
  const [isLinkVoterDialogOpen, setIsLinkVoterDialogOpen] = useState(false);
  const [editingVolunteer, setEditingVolunteer] = useState<BoothVolunteer | null>(null);
  const [selectedVolunteerId, setSelectedVolunteerId] = useState<string | null>(null);
  const [linkVoterId, setLinkVoterId] = useState("");

  // Form data
  const [formData, setFormData] = useState({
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
    profile_image: "",
    aadhar_number: "",
    pan_number: "",
    is_active: true,
    is_verified: false,
    notes: "",
    client_id: "",
    booth_id: "",
    volunteer_type: "",
    shift_timing: "",
    availability_days: "",
    skills: "",
    assigned_task: "",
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

  const fetchVolunteers = async () => {
    try {
      setLoading(true);
      const response = await boothVolunteerAPI.getAll({
        skip: (currentPage - 1) * itemsPerPage,
        limit: itemsPerPage,
        client_id: selectedClientId || undefined,
        is_active: true,
      });
      setVolunteers(response || []);
      setTotalItems(response?.length || 0);
    } catch (error) {
      console.error("Error fetching booth volunteers:", error);
      setVolunteers([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchClients();
  }, []);

  useEffect(() => {
    if (selectedClientId) {
      fetchVolunteers();
    }
  }, [selectedClientId, currentPage]);

  // ========== CRUD OPERATIONS ==========

  const validateForm = () => {
    const errors: Record<string, string> = {};
    if (!formData.full_name.trim()) errors.full_name = "Full name is required";
    if (!formData.father_name.trim()) errors.father_name = "Father name is required";
    if (!formData.gender) errors.gender = "Gender is required";
    if (!formData.email.trim()) errors.email = "Email is required";
    if (!formData.email.includes("@")) errors.email = "Invalid email format";
    if (!formData.phone.trim()) errors.phone = "Phone is required";
    if (!formData.address.trim()) errors.address = "Address is required";
    if (!formData.client_id) errors.client_id = "Please select a client";
    if (!formData.volunteer_type.trim()) errors.volunteer_type = "Volunteer type is required";
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async () => {
    if (!validateForm()) return;

    try {
      if (editingVolunteer) {
        await boothVolunteerAPI.update(editingVolunteer.id, formData);
      } else {
        await boothVolunteerAPI.create(formData);
      }
      await fetchVolunteers();
      closeDialog();
    } catch (error) {
      console.error("Error saving booth volunteer:", error);
    }
  };

  const handleDelete = async () => {
    if (!selectedVolunteerId) return;
    try {
      await boothVolunteerAPI.delete(selectedVolunteerId);
      await fetchVolunteers();
      setIsDeleteDialogOpen(false);
      setSelectedVolunteerId(null);
    } catch (error) {
      console.error("Error deleting booth volunteer:", error);
    }
  };

  const handleLinkVoter = async () => {
    if (!selectedVolunteerId || !linkVoterId) return;
    try {
      await boothVolunteerAPI.linkVoter(selectedVolunteerId, linkVoterId);
      setIsLinkVoterDialogOpen(false);
      setLinkVoterId("");
      setSelectedVolunteerId(null);
      await fetchVolunteers();
    } catch (error) {
      console.error("Error linking voter:", error);
    }
  };

  // ========== DIALOG HANDLERS ==========

  const openCreateDialog = () => {
    setEditingVolunteer(null);
    setFormData({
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
      profile_image: "",
      aadhar_number: "",
      pan_number: "",
      is_active: true,
      is_verified: false,
      notes: "",
      client_id: selectedClientId || "",
      booth_id: "",
      volunteer_type: "",
      shift_timing: "",
      availability_days: "",
      skills: "",
      assigned_task: "",
    });
    setFormErrors({});
    setIsDialogOpen(true);
  };

  const openEditDialog = (volunteer: BoothVolunteer) => {
    setEditingVolunteer(volunteer);
    setFormData({
      full_name: volunteer.full_name,
      father_name: volunteer.father_name,
      mother_name: volunteer.mother_name || "",
      gender: volunteer.gender,
      date_of_birth: volunteer.date_of_birth?.split("T")[0] || "",
      age: volunteer.age || 0,
      email: volunteer.email,
      phone: volunteer.phone,
      alternate_phone: volunteer.alternate_phone || "",
      whatsapp_number: volunteer.whatsapp_number || "",
      address: volunteer.address,
      city: volunteer.city || "",
      state: volunteer.state || "",
      pincode: volunteer.pincode || "",
      voter_id: volunteer.voter_id || "",
      profile_image: volunteer.profile_image || "",
      aadhar_number: volunteer.aadhar_number || "",
      pan_number: volunteer.pan_number || "",
      is_active: volunteer.is_active,
      is_verified: volunteer.is_verified || false,
      notes: volunteer.notes || "",
      client_id: volunteer.client_id,
      booth_id: volunteer.booth_id || "",
      volunteer_type: volunteer.volunteer_type || "",
      shift_timing: volunteer.shift_timing || "",
      availability_days: volunteer.availability_days || "",
      skills: volunteer.skills || "",
      assigned_task: volunteer.assigned_task || "",
    });
    setFormErrors({});
    setIsDialogOpen(true);
  };

  const closeDialog = () => {
    setIsDialogOpen(false);
    setEditingVolunteer(null);
    setFormData({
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
      profile_image: "",
      aadhar_number: "",
      pan_number: "",
      is_active: true,
      is_verified: false,
      notes: "",
      client_id: "",
      booth_id: "",
      volunteer_type: "",
      shift_timing: "",
      availability_days: "",
      skills: "",
      assigned_task: "",
    });
    setFormErrors({});
  };

  const openDeleteDialog = (id: string) => {
    setSelectedVolunteerId(id);
    setIsDeleteDialogOpen(true);
  };

  const openLinkVoterDialog = (id: string) => {
    setSelectedVolunteerId(id);
    setLinkVoterId("");
    setIsLinkVoterDialogOpen(true);
  };

  // ========== FILTERING & PAGINATION ==========

  const filteredVolunteers = volunteers.filter(
    (v) =>
      v.full_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      v.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      v.volunteer_type.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const totalPages = Math.ceil(totalItems / itemsPerPage);

  // ========== RENDER ==========

  const selectedClient = clients.find((c) => c.id === selectedClientId);

  return (
    <div className="space-y-6">
      {/* ===== PAGE HEADER ===== */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white tracking-tight">
            Booth Volunteers
          </h1>
          <p className="text-slate-500 dark:text-slate-400 mt-1">
            Manage booth volunteers for each client
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button onClick={openCreateDialog} className="h-10">
            <UserPlus className="h-4 w-4 mr-2" />
            Add Volunteer
          </Button>
          <Button variant="outline" onClick={fetchVolunteers} className="h-10">
            <RefreshCw className="h-4 w-4 mr-2" />
            Refresh
          </Button>
        </div>
      </div>

      {/* ===== CLIENT SELECTOR ===== */}
      <Card className="border-0 shadow-sm">
        <CardContent className="p-4">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex-1">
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
                <SelectTrigger className="h-10 mt-1">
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
            </div>
            <div className="relative w-full sm:w-64">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
              <Input
                placeholder="Search by name, email or type..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-9 h-10"
              />
            </div>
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
                <TableHead>Name</TableHead>
                <TableHead>Volunteer Type</TableHead>
                <TableHead>Shift</TableHead>
                <TableHead>Skills</TableHead>
                <TableHead>Task</TableHead>
                <TableHead>Voter Linked</TableHead>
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
              ) : filteredVolunteers.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={9} className="text-center py-8 text-slate-500">
                    No volunteers found. Click "Add Volunteer" to create one.
                  </TableCell>
                </TableRow>
              ) : (
                filteredVolunteers.map((volunteer, index) => (
                  <TableRow key={volunteer.id}>
                    <TableCell>
                      {(currentPage - 1) * itemsPerPage + index + 1}
                    </TableCell>
                    <TableCell className="font-medium">{volunteer.full_name}</TableCell>
                    <TableCell>
                      <Badge variant="outline">{volunteer.volunteer_type}</Badge>
                    </TableCell>
                    <TableCell>{volunteer.shift_timing || "-"}</TableCell>
                    <TableCell>{volunteer.skills || "-"}</TableCell>
                    <TableCell>{volunteer.assigned_task || "-"}</TableCell>
                    <TableCell>
                      {volunteer.is_voter_linked ? (
                        <Badge className="bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400">
                          Linked
                        </Badge>
                      ) : (
                        <Badge variant="outline" className="text-slate-400">
                          Not Linked
                        </Badge>
                      )}
                    </TableCell>
                    <TableCell>
                      <Badge
                        className={
                          volunteer.is_active
                            ? "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400"
                            : "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400"
                        }
                      >
                        {volunteer.is_active ? "Active" : "Inactive"}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => openEditDialog(volunteer)}
                        className="h-8 w-8 text-blue-600 hover:text-blue-700 hover:bg-blue-50"
                      >
                        <Pencil className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => openLinkVoterDialog(volunteer.id)}
                        className="h-8 w-8 text-purple-600 hover:text-purple-700 hover:bg-purple-50"
                        title="Link Voter"
                      >
                        <Link className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => openDeleteDialog(volunteer.id)}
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
        <DialogContent className="sm:max-w-[600px] max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              {editingVolunteer ? "Edit Booth Volunteer" : "Add Booth Volunteer"}
            </DialogTitle>
            <DialogDescription>
              {editingVolunteer
                ? "Update the booth volunteer details below."
                : "Fill in the details to create a new booth volunteer."}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            {/* Client - Disabled */}
            <div className="space-y-2">
              <Label>Client</Label>
              <Input value={selectedClient?.client_name || ""} disabled className="bg-slate-50" />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="full_name">Full Name *</Label>
                <Input
                  id="full_name"
                  placeholder="e.g., John Doe"
                  value={formData.full_name}
                  onChange={(e) => setFormData({ ...formData, full_name: e.target.value })}
                  className={formErrors.full_name ? "border-red-500" : ""}
                />
                {formErrors.full_name && <p className="text-sm text-red-500">{formErrors.full_name}</p>}
              </div>

              <div className="space-y-2">
                <Label htmlFor="gender">Gender *</Label>
                <Select
                  value={formData.gender}
                  onValueChange={(value) => setFormData({ ...formData, gender: value ?? ""})}
                >
                  <SelectTrigger className={formErrors.gender ? "border-red-500" : ""}>
                    <SelectValue placeholder="Select gender" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Male">Male</SelectItem>
                    <SelectItem value="Female">Female</SelectItem>
                    <SelectItem value="Other">Other</SelectItem>
                  </SelectContent>
                </Select>
                {formErrors.gender && <p className="text-sm text-red-500">{formErrors.gender}</p>}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="father_name">Father Name *</Label>
                <Input
                  id="father_name"
                  placeholder="e.g., Ram Kumar"
                  value={formData.father_name}
                  onChange={(e) => setFormData({ ...formData, father_name: e.target.value })}
                  className={formErrors.father_name ? "border-red-500" : ""}
                />
                {formErrors.father_name && <p className="text-sm text-red-500">{formErrors.father_name}</p>}
              </div>

              <div className="space-y-2">
                <Label htmlFor="mother_name">Mother Name</Label>
                <Input
                  id="mother_name"
                  placeholder="e.g., Sita Devi"
                  value={formData.mother_name}
                  onChange={(e) => setFormData({ ...formData, mother_name: e.target.value })}
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="date_of_birth">Date of Birth</Label>
                <Input
                  id="date_of_birth"
                  type="date"
                  value={formData.date_of_birth}
                  onChange={(e) => setFormData({ ...formData, date_of_birth: e.target.value })}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="age">Age</Label>
                <Input
                  id="age"
                  type="number"
                  placeholder="e.g., 45"
                  value={formData.age}
                  onChange={(e) => setFormData({ ...formData, age: parseInt(e.target.value) || 0 })}
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="email">Email *</Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="john@example.com"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  className={formErrors.email ? "border-red-500" : ""}
                />
                {formErrors.email && <p className="text-sm text-red-500">{formErrors.email}</p>}
              </div>

              <div className="space-y-2">
                <Label htmlFor="phone">Phone *</Label>
                <Input
                  id="phone"
                  placeholder="e.g., 9876543210"
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  className={formErrors.phone ? "border-red-500" : ""}
                />
                {formErrors.phone && <p className="text-sm text-red-500">{formErrors.phone}</p>}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="alternate_phone">Alternate Phone</Label>
                <Input
                  id="alternate_phone"
                  placeholder="e.g., 9876543211"
                  value={formData.alternate_phone}
                  onChange={(e) => setFormData({ ...formData, alternate_phone: e.target.value })}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="whatsapp_number">WhatsApp Number</Label>
                <Input
                  id="whatsapp_number"
                  placeholder="e.g., 9876543212"
                  value={formData.whatsapp_number}
                  onChange={(e) => setFormData({ ...formData, whatsapp_number: e.target.value })}
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="address">Address *</Label>
              <Input
                id="address"
                placeholder="e.g., 123, Main Road"
                value={formData.address}
                onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                className={formErrors.address ? "border-red-500" : ""}
              />
              {formErrors.address && <p className="text-sm text-red-500">{formErrors.address}</p>}
            </div>

            <div className="grid grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label htmlFor="city">City</Label>
                <Input
                  id="city"
                  placeholder="e.g., Lucknow"
                  value={formData.city}
                  onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="state">State</Label>
                <Input
                  id="state"
                  placeholder="e.g., Uttar Pradesh"
                  value={formData.state}
                  onChange={(e) => setFormData({ ...formData, state: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="pincode">Pincode</Label>
                <Input
                  id="pincode"
                  placeholder="e.g., 226001"
                  value={formData.pincode}
                  onChange={(e) => setFormData({ ...formData, pincode: e.target.value })}
                />
              </div>
            </div>

            {/* Volunteer Specific Fields */}
            <div className="space-y-2">
              <Label htmlFor="volunteer_type">Volunteer Type *</Label>
              <Input
                id="volunteer_type"
                placeholder="e.g., Event Volunteer, Field Volunteer"
                value={formData.volunteer_type}
                onChange={(e) => setFormData({ ...formData, volunteer_type: e.target.value })}
                className={formErrors.volunteer_type ? "border-red-500" : ""}
              />
              {formErrors.volunteer_type && <p className="text-sm text-red-500">{formErrors.volunteer_type}</p>}
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="shift_timing">Shift Timing</Label>
                <Input
                  id="shift_timing"
                  placeholder="e.g., Morning 9AM-1PM"
                  value={formData.shift_timing}
                  onChange={(e) => setFormData({ ...formData, shift_timing: e.target.value })}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="availability_days">Availability Days</Label>
                <Input
                  id="availability_days"
                  placeholder="e.g., Mon, Wed, Fri"
                  value={formData.availability_days}
                  onChange={(e) => setFormData({ ...formData, availability_days: e.target.value })}
                />  
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="skills">Skills</Label>
                <Input
                  id="skills"
                  placeholder="e.g., Communication, Leadership"
                  value={formData.skills}
                  onChange={(e) => setFormData({ ...formData, skills: e.target.value })}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="assigned_task">Assigned Task</Label>
                <Input
                  id="assigned_task"
                  placeholder="e.g., Voter Outreach"
                  value={formData.assigned_task}
                  onChange={(e) => setFormData({ ...formData, assigned_task: e.target.value })}
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="aadhar_number">Aadhar Number</Label>
                <Input
                  id="aadhar_number"
                  placeholder="e.g., 1234-5678-9012"
                  value={formData.aadhar_number}
                  onChange={(e) => setFormData({ ...formData, aadhar_number: e.target.value })}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="pan_number">PAN Number</Label>
                <Input
                  id="pan_number"
                  placeholder="e.g., ABCDE1234F"
                  value={formData.pan_number}
                  onChange={(e) => setFormData({ ...formData, pan_number: e.target.value })}
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="notes">Notes</Label>
              <Input
                id="notes"
                placeholder="Additional notes..."
                value={formData.notes}
                onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
              />
            </div>

            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2">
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
              <div className="flex items-center space-x-2">
                <Checkbox
                  id="is_verified"
                  checked={formData.is_verified}
                  onCheckedChange={(checked) =>
                    setFormData({ ...formData, is_verified: checked as boolean })
                  }
                />
                <Label htmlFor="is_verified" className="cursor-pointer">
                  Verified
                </Label>
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={closeDialog}>
              Cancel
            </Button>
            <Button onClick={handleSubmit}>
              {editingVolunteer ? "Update" : "Create"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* ===== DELETE DIALOG ===== */}
      <Dialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>Delete Booth Volunteer</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete this booth volunteer?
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

      {/* ===== LINK VOTER DIALOG ===== */}
      <Dialog open={isLinkVoterDialogOpen} onOpenChange={setIsLinkVoterDialogOpen}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>Link Voter</DialogTitle>
            <DialogDescription>
              Enter the Voter ID to link to this booth volunteer.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="voter_id">Voter ID *</Label>
              <Input
                id="voter_id"
                placeholder="e.g., YHG0866970"
                value={linkVoterId}
                onChange={(e) => setLinkVoterId(e.target.value)}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsLinkVoterDialogOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleLinkVoter} disabled={!linkVoterId}>
              <Link className="h-4 w-4 mr-2" />
              Link Voter
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}