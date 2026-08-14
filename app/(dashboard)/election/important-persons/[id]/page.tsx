"use client";

import { useState, useEffect, useCallback } from "react";
import { useParams, useRouter } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowLeft,
  Pencil,
  Trash2,
  RefreshCw,
  Loader2,
  WifiOff,
  User,
  Phone,
  Mail,
  MapPin,
  Building,
  Calendar,
  Users,
  FileText,
  CheckCircle,
  XCircle,
  UserCheck,
  UserX,
  Eye,
  EyeOff,
  Edit,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { importantPersonsAPI, clientsAPI } from "@/app/services/api";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

// ============================================
// 📋 TYPE DEFINITIONS
// ============================================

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
// 🖥️ MAIN COMPONENT
// ============================================

export default function ImportantPersonDetailsPage() {
  const params = useParams();
  const router = useRouter();
  const personId = params.id as string;

  const [person, setPerson] = useState<ImportantPerson | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  // ========== API CALLS ==========

  const fetchPerson = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await importantPersonsAPI.getById(personId);
      setPerson(response);
    } catch (error: any) {
      console.error("Error fetching person:", error);
      if (error.code === "ERR_NETWORK" || error.message === "Network Error") {
        setError("🚨 Cannot connect to server. Please check your network.");
      } else if (error.response?.status === 404) {
        setError("❌ Person not found.");
      } else {
        setError("❌ Failed to load person details. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  }, [personId]);

  useEffect(() => {
    fetchPerson();
  }, [fetchPerson]);

  // ========== DELETE ==========

  const handleDelete = async () => {
    if (!person) return;
    setIsDeleting(true);
    try {
      await importantPersonsAPI.delete(person.id, person.client_id);
      toast.success("Person Deleted", {
        description: `${person.full_name} has been deleted successfully.`,
      });
      router.push("/election/important-persons");
    } catch (error) {
      console.error("Error deleting person:", error);
      toast.error("Delete Failed", {
        description: "Could not delete person. Please try again.",
      });
    } finally {
      setIsDeleting(false);
      setIsDeleteDialogOpen(false);
    }
  };

  // ========== TOGGLE STATUS ==========

  const handleToggleStatus = async () => {
    if (!person) return;
    try {
      await importantPersonsAPI.update(
        person.id,
        { is_active: !person.is_active },
        person.client_id
      );
      await fetchPerson();
      toast.success("Status Updated", {
        description: `${person.full_name} is now ${!person.is_active ? "Active" : "Inactive"}.`,
      });
    } catch (error) {
      console.error("Error toggling status:", error);
      toast.error("Update Failed", {
        description: "Could not update status. Please try again.",
      });
    }
  };

  const handleToggleVerified = async () => {
    if (!person) return;
    try {
      await importantPersonsAPI.update(
        person.id,
        { is_verified: !person.is_verified },
        person.client_id
      );
      await fetchPerson();
      toast.success("Verification Updated", {
        description: `${person.full_name} is now ${!person.is_verified ? "Verified" : "Unverified"}.`,
      });
    } catch (error) {
      console.error("Error toggling verification:", error);
      toast.error("Update Failed", {
        description: "Could not update verification. Please try again.",
      });
    }
  };

  // ========== RENDER ==========

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loader2 className="h-8 w-8 animate-spin text-red-600" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px] gap-4">
        <WifiOff className="h-12 w-12 text-red-500" />
        <p className="text-slate-600 dark:text-slate-400">{error}</p>
        <Button onClick={() => fetchPerson()} className="bg-red-600 hover:bg-red-700">
          Try Again
        </Button>
      </div>
    );
  }

  if (!person) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px] gap-4">
        <p className="text-slate-600 dark:text-slate-400">Person not found</p>
        <Button onClick={() => router.push("/election/important-persons")} variant="outline">
          Back to List
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* ===== PAGE HEADER ===== */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex items-center gap-4">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => router.push("/election/important-persons")}
            className="h-9 w-9"
          >
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <div>
            <h1 className="text-2xl font-bold text-slate-900 dark:text-white tracking-tight">
              {person.full_name}
            </h1>
            <div className="flex flex-wrap items-center gap-2 mt-1">
              <Badge
                style={{
                  backgroundColor: "#3b82f6",
                  color: "#fff",
                }}
              >
                {person.person_type_name}
              </Badge>
              <Badge variant="outline">
                {person.gender}
              </Badge>
              <Badge
                className={
                  person.is_active
                    ? "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400"
                    : "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400"
                }
              >
                {person.is_active ? "Active" : "Inactive"}
              </Badge>
              {person.is_verified ? (
                <Badge className="bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400">
                  <CheckCircle className="h-3 w-3 mr-1" />
                  Verified
                </Badge>
              ) : (
                <Badge variant="outline" className="text-slate-400">
                  <XCircle className="h-3 w-3 mr-1" />
                  Unverified
                </Badge>
              )}
            </div>
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button
            variant={person.is_active ? "destructive" : "default"}
            onClick={handleToggleStatus}
            className="h-10"
          >
            {person.is_active ? (
              <>
                <UserX className="h-4 w-4 mr-2" />
                Deactivate
              </>
            ) : (
              <>
                <UserCheck className="h-4 w-4 mr-2" />
                Activate
              </>
            )}
          </Button>
          <Button
            variant={person.is_verified ? "outline" : "default"}
            onClick={handleToggleVerified}
            className="h-10"
          >
            {person.is_verified ? (
              <>
                <EyeOff className="h-4 w-4 mr-2" />
                Unverify
              </>
            ) : (
              <>
                <Eye className="h-4 w-4 mr-2" />
                Verify
              </>
            )}
          </Button>
          <Button
            variant="outline"
            onClick={() => router.push(`/election/important-persons/${personId}/edit`)}
            className="h-10"
          >
            <Pencil className="h-4 w-4 mr-2" />
            Edit
          </Button>
          <Button
            variant="destructive"
            onClick={() => setIsDeleteDialogOpen(true)}
            className="h-10"
          >
            <Trash2 className="h-4 w-4 mr-2" />
            Delete
          </Button>
        </div>
      </div>

      {/* ===== PERSON DETAILS ===== */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Profile Image & Basic Info */}
        <Card className="border-0 shadow-sm">
          <CardContent className="p-6">
            <div className="flex flex-col items-center text-center">
              <div className="relative w-32 h-32 rounded-full overflow-hidden bg-slate-100 dark:bg-slate-800 mb-4">
                {person.profile_image ? (
                  <Image
                    src={person.profile_image}
                    alt={person.full_name}
                    fill
                    className="object-cover"
                  />
                ) : (
                  <div className="flex items-center justify-center h-full w-full">
                    <User className="h-16 w-16 text-slate-400" />
                  </div>
                )}
              </div>
              <h2 className="text-xl font-bold text-slate-900 dark:text-white">
                {person.full_name}
              </h2>
              <p className="text-sm text-slate-500 dark:text-slate-400">
                {person.designation || "No designation"}
              </p>
              <p className="text-sm text-slate-500 dark:text-slate-400">
                {person.organization || "No organization"}
              </p>
            </div>

            <div className="mt-6 space-y-3">
              <div className="flex items-center gap-3 text-sm">
                <User className="h-4 w-4 text-slate-400" />
                <span className="text-slate-600 dark:text-slate-300">
                  {person.person_type_name}
                </span>
              </div>
              <div className="flex items-center gap-3 text-sm">
                <Building className="h-4 w-4 text-slate-400" />
                <span className="text-slate-600 dark:text-slate-300">
                  {person.booth_name || "No booth assigned"}
                </span>
              </div>
              <div className="flex items-center gap-3 text-sm">
                <Users className="h-4 w-4 text-slate-400" />
                <span className="text-slate-600 dark:text-slate-300">
                  {person.gender}, {person.age || "N/A"} years
                </span>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Details */}
        <Card className="border-0 shadow-sm lg:col-span-2">
          <CardHeader className="pb-3">
            <CardTitle className="text-base font-semibold">Personal Details</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <p className="text-sm text-slate-500">Full Name</p>
                <p className="font-medium text-slate-900 dark:text-white">{person.full_name}</p>
              </div>
              <div>
                <p className="text-sm text-slate-500">Father Name</p>
                <p className="font-medium text-slate-900 dark:text-white">{person.father_name}</p>
              </div>
              <div>
                <p className="text-sm text-slate-500">Mother Name</p>
                <p className="font-medium text-slate-900 dark:text-white">{person.mother_name || "N/A"}</p>
              </div>
              <div>
                <p className="text-sm text-slate-500">Gender</p>
                <p className="font-medium text-slate-900 dark:text-white">{person.gender}</p>
              </div>
              <div>
                <p className="text-sm text-slate-500">Date of Birth</p>
                <p className="font-medium text-slate-900 dark:text-white">
                  {person.date_of_birth ? new Date(person.date_of_birth).toLocaleDateString() : "N/A"}
                </p>
              </div>
              <div>
                <p className="text-sm text-slate-500">Age</p>
                <p className="font-medium text-slate-900 dark:text-white">{person.age || "N/A"}</p>
              </div>
            </div>

            <div className="mt-6 pt-6 border-t border-slate-200 dark:border-slate-800">
              <h4 className="text-sm font-semibold text-slate-700 dark:text-slate-300 mb-3">Contact Information</h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-slate-500">Email</p>
                  <p className="font-medium text-slate-900 dark:text-white">{person.email}</p>
                </div>
                <div>
                  <p className="text-sm text-slate-500">Phone</p>
                  <p className="font-medium text-slate-900 dark:text-white">{person.phone}</p>
                </div>
                <div>
                  <p className="text-sm text-slate-500">Alternate Phone</p>
                  <p className="font-medium text-slate-900 dark:text-white">{person.alternate_phone || "N/A"}</p>
                </div>
                <div>
                  <p className="text-sm text-slate-500">WhatsApp</p>
                  <p className="font-medium text-slate-900 dark:text-white">{person.whatsapp_number || "N/A"}</p>
                </div>
              </div>
            </div>

            <div className="mt-6 pt-6 border-t border-slate-200 dark:border-slate-800">
              <h4 className="text-sm font-semibold text-slate-700 dark:text-slate-300 mb-3">Address</h4>
              <p className="text-slate-600 dark:text-slate-300">
                {person.address}
                {person.city && `, ${person.city}`}
                {person.state && `, ${person.state}`}
                {person.pincode && ` - ${person.pincode}`}
              </p>
            </div>

            <div className="mt-6 pt-6 border-t border-slate-200 dark:border-slate-800">
              <h4 className="text-sm font-semibold text-slate-700 dark:text-slate-300 mb-3">Additional Information</h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-slate-500">Designation</p>
                  <p className="font-medium text-slate-900 dark:text-white">{person.designation || "N/A"}</p>
                </div>
                <div>
                  <p className="text-sm text-slate-500">Organization</p>
                  <p className="font-medium text-slate-900 dark:text-white">{person.organization || "N/A"}</p>
                </div>
                <div>
                  <p className="text-sm text-slate-500">Voter ID</p>
                  <p className="font-medium text-slate-900 dark:text-white">{person.voter_id || "N/A"}</p>
                </div>
                <div>
                  <p className="text-sm text-slate-500">Aadhar Number</p>
                  <p className="font-medium text-slate-900 dark:text-white">{person.aadhar_number || "N/A"}</p>
                </div>
                <div>
                  <p className="text-sm text-slate-500">PAN Number</p>
                  <p className="font-medium text-slate-900 dark:text-white">{person.pan_number || "N/A"}</p>
                </div>
              </div>
            </div>

            {person.notes && (
              <div className="mt-6 pt-6 border-t border-slate-200 dark:border-slate-800">
                <h4 className="text-sm font-semibold text-slate-700 dark:text-slate-300 mb-3">Notes</h4>
                <p className="text-sm text-slate-600 dark:text-slate-300">{person.notes}</p>
              </div>
            )}

            <div className="mt-6 pt-6 border-t border-slate-200 dark:border-slate-800">
              <h4 className="text-sm font-semibold text-slate-700 dark:text-slate-300 mb-3">System Information</h4>
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <p className="text-slate-500">Created At</p>
                  <p className="text-slate-600 dark:text-slate-300">
                    {new Date(person.created_at).toLocaleString()}
                  </p>
                </div>
                <div>
                  <p className="text-slate-500">Updated At</p>
                  <p className="text-slate-600 dark:text-slate-300">
                    {new Date(person.updated_at).toLocaleString()}
                  </p>
                </div>
                {person.verified_at && (
                  <div>
                    <p className="text-slate-500">Verified At</p>
                    <p className="text-slate-600 dark:text-slate-300">
                      {new Date(person.verified_at).toLocaleString()}
                    </p>
                  </div>
                )}
                {person.verified_by && (
                  <div>
                    <p className="text-slate-500">Verified By</p>
                    <p className="text-slate-600 dark:text-slate-300">{person.verified_by}</p>
                  </div>
                )}
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* ===== DELETE DIALOG ===== */}
      <Dialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>Delete Person</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete "{person.full_name}"?
              <br />
              <span className="text-red-500 font-medium mt-2 block">
                ⚠️ This action cannot be undone!
              </span>
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsDeleteDialogOpen(false)}>
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={handleDelete}
              disabled={isDeleting}
            >
              {isDeleting ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Deleting...
                </>
              ) : (
                "Delete"
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}