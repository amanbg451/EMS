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

interface PanchayatWard {
  id: string;
  name: string;
  code: string;
}

interface PollingBooth {
  id: string;
  code: string;
  name: string;
  is_active: boolean;
  panchayat_ward_id: string;
  panchayat_ward_name: string;
  block_name: string;
  assembly_name: string;
  pc_district_name: string;
  state_name: string;
  country_name: string;
  booth_number: number;
  address: string;
  latitude: number;
  longitude: number;
  polling_station_type: string;
  capacity: number;
  facilities: string;
  is_accessible: boolean;
  created_at: string;
  updated_at: string;
}

export default function PollingBoothsManagement() {
  const [booths, setBooths] = useState<PollingBooth[]>([]);
  const [panchayatWards, setPanchayatWards] = useState<PanchayatWard[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<PollingBooth | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    code: "",
    name: "",
    panchayat_ward_id: "",
    booth_number: 0,
    address: "",
    latitude: 0,
    longitude: 0,
    polling_station_type: "",
    capacity: 0,
    facilities: "",
    is_accessible: false,
    is_active: true,
  });

  const [formErrors, setFormErrors] = useState<Record<string, string>>({});

  const fetchPanchayatWards = async () => {
    try {
      const response = await hierarchyAPI.panchayatWards.getAll();
      setPanchayatWards(response || []);
    } catch (error) {
      console.error("Error fetching Panchayat Wards:", error);
    }
  };

  const fetchBooths = async () => {
    try {
      setLoading(true);
      const response = await hierarchyAPI.pollingBooths.getAll();
      setBooths(response || []);
    } catch (error) {
      console.error("Error fetching Polling Booths:", error);
      setBooths([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBooths();
    fetchPanchayatWards();
  }, []);

  const validateForm = () => {
    const errors: Record<string, string> = {};
    if (!formData.code.trim()) errors.code = "Code is required";
    if (!formData.name.trim()) errors.name = "Name is required";
    if (!formData.panchayat_ward_id)
      errors.panchayat_ward_id = "Please select a Panchayat Ward";
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async () => {
    if (!validateForm()) return;

    try {
      if (editingItem) {
        await hierarchyAPI.pollingBooths.update(editingItem.id, formData);
      } else {
        await hierarchyAPI.pollingBooths.create(formData);
      }
      await fetchBooths();
      closeDialog();
    } catch (error) {
      console.error("Error saving Polling Booth:", error);
    }
  };

  const handleDelete = async () => {
    if (!deletingId) return;
    try {
      await hierarchyAPI.pollingBooths.delete(deletingId);
      await fetchBooths();
      setIsDeleteDialogOpen(false);
      setDeletingId(null);
    } catch (error) {
      console.error("Error deleting Polling Booth:", error);
    }
  };

  const openCreateDialog = () => {
    setEditingItem(null);
    setFormData({
      code: "",
      name: "",
      panchayat_ward_id: "",
      booth_number: 0,
      address: "",
      latitude: 0,
      longitude: 0,
      polling_station_type: "",
      capacity: 0,
      facilities: "",
      is_accessible: false,
      is_active: true,
    });
    setFormErrors({});
    setIsDialogOpen(true);
  };

  const openEditDialog = (item: PollingBooth) => {
    setEditingItem(item);
    setFormData({
      code: item.code,
      name: item.name,
      panchayat_ward_id: item.panchayat_ward_id,
      booth_number: item.booth_number || 0,
      address: item.address || "",
      latitude: item.latitude || 0,
      longitude: item.longitude || 0,
      polling_station_type: item.polling_station_type || "",
      capacity: item.capacity || 0,
      facilities: item.facilities || "",
      is_accessible: item.is_accessible || false,
      is_active: item.is_active,
    });
    setFormErrors({});
    setIsDialogOpen(true);
  };

  const closeDialog = () => {
    setIsDialogOpen(false);
    setEditingItem(null);
    setFormData({
      code: "",
      name: "",
      panchayat_ward_id: "",
      booth_number: 0,
      address: "",
      latitude: 0,
      longitude: 0,
      polling_station_type: "",
      capacity: 0,
      facilities: "",
      is_accessible: false,
      is_active: true,
    });
    setFormErrors({});
  };

  const openDeleteDialog = (id: string) => {
    setDeletingId(id);
    setIsDeleteDialogOpen(true);
  };

  const filteredItems = booths.filter(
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
    <div className="space-y-6">
      {/* ===== PAGE HEADER ===== */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white tracking-tight">
            Polling Booths
          </h1>
          <p className="text-slate-500 dark:text-slate-400 mt-1">
            Manage all Polling Booths in the system
          </p>
        </div>
        <Button onClick={openCreateDialog} className="h-10">
          <Plus className="h-4 w-4 mr-2" />
          Add Polling Booth
        </Button>
      </div>

      {/* ===== SEARCH BAR ===== */}
      <Card className="border-0 shadow-sm">
        <CardContent className="p-4">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
              <Input
                placeholder="Search by name or code..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-9 h-10"
              />
            </div>
            <Button variant="outline" onClick={fetchBooths} className="h-10">
              <RefreshCw className="h-4 w-4 mr-2" />
              Refresh
            </Button>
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
                <TableHead>Code</TableHead>
                <TableHead>Name</TableHead>
                <TableHead>Ward</TableHead>
                <TableHead>Booth #</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Accessible</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                <TableRow>
                  <TableCell
                    colSpan={8}
                    className="text-center py-8 text-slate-500"
                  >
                    Loading...
                  </TableCell>
                </TableRow>
              ) : paginatedItems.length === 0 ? (
                <TableRow>
                  <TableCell
                    colSpan={8}
                    className="text-center py-8 text-slate-500"
                  >
                    No Polling Booths found. Click "Add Polling Booth" to create
                    one.
                  </TableCell>
                </TableRow>
              ) : (
                paginatedItems.map((item, index) => (
                  <TableRow key={item.id}>
                    <TableCell>
                      {(currentPage - 1) * itemsPerPage + index + 1}
                    </TableCell>
                    <TableCell className="font-mono text-sm">
                      {item.code}
                    </TableCell>
                    <TableCell className="font-medium max-w-[200px] truncate">
                      {item.name}
                    </TableCell>
                    <TableCell>{item.panchayat_ward_name || "-"}</TableCell>
                    <TableCell>{item.booth_number || "-"}</TableCell>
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
                    <TableCell>
                      {item.is_accessible ? (
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400">
                          Yes
                        </span>
                      ) : (
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400">
                          No
                        </span>
                      )}
                    </TableCell>
                    <TableCell className="text-right">
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => openEditDialog(item)}
                        className="h-8 w-8 text-blue-600 hover:text-blue-700 hover:bg-blue-50"
                      >
                        <Pencil className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => openDeleteDialog(item.id)}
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
            {Math.min(currentPage * itemsPerPage, filteredItems.length)} of{" "}
            {filteredItems.length} entries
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
        <DialogContent className="sm:max-w-[500px] max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              {editingItem ? "Edit Polling Booth" : "Add Polling Booth"}
            </DialogTitle>
            <DialogDescription>
              {editingItem
                ? "Update the Polling Booth details below."
                : "Fill in the details to create a new Polling Booth."}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            {/* Panchayat Ward Dropdown */}
            <div className="space-y-2">
              <Label htmlFor="panchayat_ward_id">Panchayat Ward *</Label>
              <Select
                value={formData.panchayat_ward_id || ""}
                onValueChange={(value) => {
                  setFormData({ ...formData });
                  if (formErrors.panchayat_ward_id) {
                    setFormErrors({ ...formErrors, panchayat_ward_id: "" });
                  }
                }}
              >
                <SelectTrigger
                  className={
                    formErrors.panchayat_ward_id ? "border-red-500" : ""
                  }
                >
                  <SelectValue placeholder="Select a Panchayat Ward" />
                </SelectTrigger>
                <SelectContent>
                  {panchayatWards.map((item) => (
                    <SelectItem key={item.id} value={item.id}>
                      {item.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {formErrors.panchayat_ward_id && (
                <p className="text-sm text-red-500">
                  {formErrors.panchayat_ward_id}
                </p>
              )}
            </div>

            {/* Code */}
            <div className="space-y-2">
              <Label htmlFor="code">Booth Code *</Label>
              <Input
                id="code"
                placeholder="e.g., BR-AC37-B105"
                value={formData.code}
                onChange={(e) =>
                  setFormData({ ...formData, code: e.target.value })
                }
                className={formErrors.code ? "border-red-500" : ""}
              />
              {formErrors.code && (
                <p className="text-sm text-red-500">{formErrors.code}</p>
              )}
            </div>

            {/* Name */}
            <div className="space-y-2">
              <Label htmlFor="name">Booth Name *</Label>
              <Input
                id="name"
                placeholder="e.g., Madhya Vidyalay, Simari"
                value={formData.name}
                onChange={(e) =>
                  setFormData({ ...formData, name: e.target.value })
                }
                className={formErrors.name ? "border-red-500" : ""}
              />
              {formErrors.name && (
                <p className="text-sm text-red-500">{formErrors.name}</p>
              )}
            </div>

            {/* Booth Number */}
            <div className="space-y-2">
              <Label htmlFor="booth_number">Booth Number *</Label>
              <Input
                id="booth_number"
                type="number"
                placeholder="e.g., 105"
                value={formData.booth_number}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    booth_number: parseInt(e.target.value) || 0,
                  })
                }
              />
            </div>

            {/* Address */}
            <div className="space-y-2">
              <Label htmlFor="address">Address</Label>
              <Input
                id="address"
                placeholder="e.g., Middle School, Village: Simri"
                value={formData.address}
                onChange={(e) =>
                  setFormData({ ...formData, address: e.target.value })
                }
              />
            </div>

            {/* Latitude */}
            <div className="space-y-2">
              <Label htmlFor="latitude">Latitude</Label>
              <Input
                id="latitude"
                type="number"
                step="any"
                placeholder="e.g., 26.3984"
                value={formData.latitude}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    latitude: parseFloat(e.target.value) || 0,
                  })
                }
              />
            </div>

            {/* Longitude */}
            <div className="space-y-2">
              <Label htmlFor="longitude">Longitude</Label>
              <Input
                id="longitude"
                type="number"
                step="any"
                placeholder="e.g., 86.1212"
                value={formData.longitude}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    longitude: parseFloat(e.target.value) || 0,
                  })
                }
              />
            </div>

            {/* Polling Station Type */}
            <div className="space-y-2">
              <Label htmlFor="polling_station_type">Polling Station Type</Label>
              <Input
                id="polling_station_type"
                placeholder="e.g., PERMANENT, TEMPORARY"
                value={formData.polling_station_type}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    polling_station_type: e.target.value,
                  })
                }
              />
            </div>

            {/* Capacity */}
            <div className="space-y-2">
              <Label htmlFor="capacity">Capacity</Label>
              <Input
                id="capacity"
                type="number"
                placeholder="e.g., 1200"
                value={formData.capacity}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    capacity: parseInt(e.target.value) || 0,
                  })
                }
              />
            </div>

            {/* Facilities */}
            <div className="space-y-2">
              <Label htmlFor="facilities">Facilities</Label>
              <Input
                id="facilities"
                placeholder="e.g., Ramp, Drinking Water, Electricity"
                value={formData.facilities}
                onChange={(e) =>
                  setFormData({ ...formData, facilities: e.target.value })
                }
              />
            </div>

            {/* Is Accessible */}
            <div className="flex items-center space-x-2">
              <Checkbox
                id="is_accessible"
                checked={formData.is_accessible}
                onCheckedChange={(checked) =>
                  setFormData({
                    ...formData,
                    is_accessible: checked as boolean,
                  })
                }
              />
              <Label htmlFor="is_accessible" className="cursor-pointer">
                Accessible (Disabled-friendly)
              </Label>
            </div>

            {/* Is Active */}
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
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={closeDialog}>
              Cancel
            </Button>
            <Button onClick={handleSubmit}>
              {editingItem ? "Update" : "Create"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* ===== DELETE DIALOG ===== */}
      <Dialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>Delete Polling Booth</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete this Polling Booth? This action
              cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setIsDeleteDialogOpen(false)}
            >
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
