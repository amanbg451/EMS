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

export default function CountriesManagement() {
  const [countries, setCountries] = useState<Country[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [editingCountry, setEditingCountry] = useState<Country | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [formData, setFormData] = useState({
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

  const [formErrors, setFormErrors] = useState<Record<string, string>>({});

  const fetchCountries = async () => {
    try {
      setLoading(true);
      const response = await hierarchyAPI.countries.getAll();
      setCountries(response || []);
    } catch (error) {
      console.error("Error fetching countries:", error);
      setCountries([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCountries();
  }, []);

  const validateForm = () => {
    const errors: Record<string, string> = {};
    if (!formData.name.trim()) errors.name = "Name is required";
    if (!formData.code.trim()) errors.code = "Code is required";
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async () => {
    if (!validateForm()) return;

    try {
      if (editingCountry) {
        await hierarchyAPI.countries.update(editingCountry.id, formData);
      } else {
        await hierarchyAPI.countries.create(formData);
      }
      await fetchCountries();
      closeDialog();
    } catch (error) {
      console.error("Error saving country:", error);
    }
  };

  const handleDelete = async () => {
    if (!deletingId) return;
    try {
      await hierarchyAPI.countries.delete(deletingId);
      await fetchCountries();
      setIsDeleteDialogOpen(false);
      setDeletingId(null);
    } catch (error) {
      console.error("Error deleting country:", error);
    }
  };

  const openCreateDialog = () => {
    setEditingCountry(null);
    setFormData({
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
    setFormErrors({});
    setIsDialogOpen(true);
  };

  const openEditDialog = (country: Country) => {
    setEditingCountry(country);
    setFormData({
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
    setFormErrors({});
    setIsDialogOpen(true);
  };

  const closeDialog = () => {
    setIsDialogOpen(false);
    setEditingCountry(null);
    setFormData({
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
    setFormErrors({});
  };

  const openDeleteDialog = (id: string) => {
    setDeletingId(id);
    setIsDeleteDialogOpen(true);
  };

  const filteredCountries = countries.filter(
    (country) =>
      country.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      country.code.toLowerCase().includes(searchTerm.toLowerCase()),
  );

  const totalPages = Math.ceil(filteredCountries.length / itemsPerPage);
  const paginatedCountries = filteredCountries.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage,
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white tracking-tight">
            Countries
          </h1>
        </div>
        <Button onClick={openCreateDialog} className="h-10">
          <Plus className="h-4 w-4 mr-2" />
          Add Country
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
            <Button variant="outline" onClick={fetchCountries} className="h-10">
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
                <TableHead>ISO Code</TableHead>
                <TableHead>Phone</TableHead>
                <TableHead>Currency</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-center">States</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                <TableRow>
                  <TableCell
                    colSpan={9}
                    className="text-center py-8 text-slate-500"
                  >
                    Loading...
                  </TableCell>
                </TableRow>
              ) : paginatedCountries.length === 0 ? (
                <TableRow>
                  <TableCell
                    colSpan={9}
                    className="text-center py-8 text-slate-500"
                  >
                    No countries found. Click "Add Country" to create one.
                  </TableCell>
                </TableRow>
              ) : (
                paginatedCountries.map((country, index) => (
                  <TableRow key={country.id}>
                    <TableCell>
                      {(currentPage - 1) * itemsPerPage + index + 1}
                    </TableCell>
                    <TableCell className="font-mono text-sm">
                      {country.code}
                    </TableCell>
                    <TableCell className="font-medium">
                      {country.name}
                    </TableCell>
                    <TableCell>{country.iso_code || "-"}</TableCell>
                    <TableCell>{country.phone_code || "-"}</TableCell>
                    <TableCell>{country.currency || "-"}</TableCell>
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
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => openEditDialog(country)}
                        className="h-8 w-8 text-blue-600 hover:text-blue-700 hover:bg-blue-50"
                      >
                        <Pencil className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => openDeleteDialog(country.id)}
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
            {Math.min(currentPage * itemsPerPage, filteredCountries.length)} of{" "}
            {filteredCountries.length} entries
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
              {editingCountry ? "Edit Country" : "Add Country"}
            </DialogTitle>
            <DialogDescription>
              {editingCountry
                ? "Update the country details below."
                : "Fill in the details to create a new country."}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            {/* Name */}
            <div className="space-y-2">
              <Label htmlFor="name">Country Name *</Label>
              <Input
                id="name"
                placeholder="e.g., India"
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

            {/* Code */}
            <div className="space-y-2">
              <Label htmlFor="code">Country Code *</Label>
              <Input
                id="code"
                placeholder="e.g., IN"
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

            {/* ISO Code */}
            <div className="space-y-2">
              <Label htmlFor="iso_code">ISO Code</Label>
              <Input
                id="iso_code"
                placeholder="e.g., 33242"
                value={formData.iso_code}
                onChange={(e) =>
                  setFormData({ ...formData, iso_code: e.target.value })
                }
              />
            </div>

            {/* Phone Code */}
            <div className="space-y-2">
              <Label htmlFor="phone_code">Phone Code</Label>
              <Input
                id="phone_code"
                placeholder="e.g., +91"
                value={formData.phone_code}
                onChange={(e) =>
                  setFormData({ ...formData, phone_code: e.target.value })
                }
              />
            </div>

            {/* Currency */}
            <div className="space-y-2">
              <Label htmlFor="currency">Currency</Label>
              <Input
                id="currency"
                placeholder="e.g., INR"
                value={formData.currency}
                onChange={(e) =>
                  setFormData({ ...formData, currency: e.target.value })
                }
              />
            </div>

            {/* Capital */}
            <div className="space-y-2">
              <Label htmlFor="capital">Capital</Label>
              <Input
                id="capital"
                placeholder="e.g., New Delhi"
                value={formData.capital}
                onChange={(e) =>
                  setFormData({ ...formData, capital: e.target.value })
                }
              />
            </div>

            {/* Region */}
            <div className="space-y-2">
              <Label htmlFor="region">Region</Label>
              <Input
                id="region"
                placeholder="e.g., South Asia"
                value={formData.region}
                onChange={(e) =>
                  setFormData({ ...formData, region: e.target.value })
                }
              />
            </div>

            {/* Sub Region */}
            <div className="space-y-2">
              <Label htmlFor="sub_region">Sub Region</Label>
              <Input
                id="sub_region"
                placeholder="e.g., Southern Asia"
                value={formData.sub_region}
                onChange={(e) =>
                  setFormData({ ...formData, sub_region: e.target.value })
                }
              />
            </div>

            {/* Flag URL */}
            <div className="space-y-2">
              <Label htmlFor="flag_url">Flag URL</Label>
              <Input
                id="flag_url"
                placeholder="e.g., https://example.com/flag.png"
                value={formData.flag_url}
                onChange={(e) =>
                  setFormData({ ...formData, flag_url: e.target.value })
                }
              />
            </div>

            {/* Is Active */}
            <div className="flex items-center space-x-2 pt-2">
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
              {editingCountry ? "Update" : "Create"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* ===== DELETE DIALOG ===== */}
      <Dialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>Delete Country</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete this country? This action cannot
              be undone.
              <br />
              <span className="text-red-500 font-medium mt-2 block">
                Note: Countries with associated states cannot be deleted.
              </span>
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
