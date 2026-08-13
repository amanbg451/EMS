"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { useMapEvents } from "react-leaflet";
import dynamic from "next/dynamic";
import {
  ArrowLeft,
  Pencil,
  Trash2,
  Building2,
  MapPin,
  Calendar,
  IndianRupee,
  TrendingUp,
  Clock,
  CheckCircle,
  AlertCircle,
  XCircle,
  Image as ImageIcon,
  FileText,
  Users,
  ListChecks,
  Eye,
  Download,
  Plus,
  UserPlus,
  Check,
  X,
  Upload,
  Loader2,
  ExternalLink,
  Search,
  Maximize2,
  RefreshCw,
  WifiOff,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  developmentProjectsAPI,
  flatHierarchyAPI,
  clientUsersAPI,
  type ClientUser,
} from "@/app/services/api";
import type { DevelopmentProject, FlatHierarchyItem } from "@/app/services/api";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

// Import Leaflet CSS (this is safe on server)
import "leaflet/dist/leaflet.css";

// Dynamically import Leaflet components with no SSR
const MapContainer = dynamic(
  () => import("react-leaflet").then((mod) => mod.MapContainer),
  {
    ssr: false,
    loading: () => (
      <div className="h-full w-full bg-slate-100 dark:bg-slate-800 animate-pulse rounded-md" />
    ),
  },
);

const TileLayer = dynamic(
  () => import("react-leaflet").then((mod) => mod.TileLayer),
  { ssr: false },
);

const Marker = dynamic(
  () => import("react-leaflet").then((mod) => mod.Marker),
  { ssr: false },
);

const Popup = dynamic(() => import("react-leaflet").then((mod) => mod.Popup), {
  ssr: false,
});

// Types for site visits
interface TeamMember {
  id?: string;
  role?: string;
  is_lead?: boolean;
  user_id?: string;
  visitor_name?: string;
  visitor_email?: string;
  visitor_phone?: string;
  visitor_designation?: string;
  visitor_department?: string;
  visitor_organization?: string;
  member_type?: string;
  added_at?: string;
  added_by?: string;
  user_details?: {
    id: string;
    full_name: string;
    email: string;
    phone: string;
    designation: string;
  };
}

interface Checkpoint {
  id?: string;
  checkpoint_name: string;
  checkpoint_type?: string;
  location?: string;
  description?: string;
  checkpoint_status?: string;
  remarks?: string;
  completed_at?: string;
  created_at?: string;
  updated_at?: string;
}

interface SiteVisit {
  id: string;
  project_id: string;
  visit_date: string;
  visit_title: string;
  visit_type?: string;
  description?: string;
  visit_status?: string;
  findings?: string;
  recommendations?: string;
  created_by?: string;
  created_at?: string;
  updated_at?: string;
  team_members?: TeamMember[];
  checkpoints?: Checkpoint[];
}

interface ProjectImage {
  id: string;
  project_id: string;
  image_url: string;
  caption?: string;
  is_primary: boolean;
  s3_key?: string;
  file_name?: string;
  created_at: string;
}

// Image item for upload modal
interface UploadImageItem {
  id: string;
  image_url: string;
  caption: string;
  is_primary: boolean;
  file: File | null;
}

// Image item for edit modal
interface EditImageItem {
  id: string;
  image_url: string;
  caption: string;
  is_primary: boolean;
  file: File | null;
  is_existing: boolean;
}

// Status badge component
const StatusBadge = ({ status }: { status?: string }) => {
  const statusMap: Record<string, { label: string; className: string }> = {
    Planning: {
      label: "Planning",
      className:
        "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400",
    },
    "In Progress": {
      label: "In Progress",
      className:
        "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400",
    },
    Completed: {
      label: "Completed",
      className:
        "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400",
    },
    Delayed: {
      label: "Delayed",
      className: "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400",
    },
    "On Hold": {
      label: "On Hold",
      className:
        "bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-400",
    },
    Cancelled: {
      label: "Cancelled",
      className:
        "bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-400",
    },
    Planned: {
      label: "Planned",
      className:
        "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400",
    },
    Pending: {
      label: "Pending",
      className:
        "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400",
    },
    Failed: {
      label: "Failed",
      className: "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400",
    },
    Skipped: {
      label: "Skipped",
      className:
        "bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-400",
    },
  };

  const statusInfo = statusMap[status || "Planning"] || statusMap.Planning;

  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${statusInfo.className}`}
    >
      {statusInfo.label}
    </span>
  );
};

// Progress bar component
const ProgressBar = ({
  value,
  showLabel = true,
}: {
  value: number;
  showLabel?: boolean;
}) => {
  const percentage = Math.min(Math.max(value || 0, 0), 100);
  const color =
    percentage >= 80
      ? "bg-green-500"
      : percentage >= 50
        ? "bg-yellow-500"
        : percentage >= 30
          ? "bg-orange-500"
          : "bg-red-500";

  return (
    <div className="space-y-1">
      <div className="w-full h-3 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden">
        <div
          className={`h-full ${color} rounded-full transition-all duration-500 ease-in-out`}
          style={{ width: `${percentage}%` }}
        />
      </div>
      {showLabel && (
        <div className="flex justify-between text-xs text-slate-500">
          <span>Progress</span>
          <span className="font-medium">{percentage}%</span>
        </div>
      )}
    </div>
  );
};

// Detail row component
const DetailRow = ({
  label,
  value,
  icon: Icon,
}: {
  label: string;
  value: string | number | React.ReactNode;
  icon?: React.ElementType;
}) => {
  if (!value) return null;
  return (
    <div className="flex items-start gap-3 py-2 border-b border-slate-100 dark:border-slate-800 last:border-0">
      {Icon && <Icon className="h-4 w-4 text-slate-400 mt-0.5 flex-shrink-0" />}
      <div className="flex-1">
        <p className="text-xs text-slate-500 uppercase tracking-wider">
          {label}
        </p>
        <p className="text-sm font-medium text-slate-900 dark:text-white mt-0.5">
          {value}
        </p>
      </div>
    </div>
  );
};

// Loading Skeleton component
const Skeleton = ({ className }: { className?: string }) => (
  <div
    className={`animate-pulse bg-slate-200 dark:bg-slate-700 rounded ${
      className || ""
    }`}
  />
);

// ============================================================
// IMAGE UPLOAD MODAL - FIXED
// ============================================================

const ImageUploadModal = ({
  isOpen,
  onClose,
  projectId,
  onUploadComplete,
}: {
  isOpen: boolean;
  onClose: () => void;
  projectId: string;
  onUploadComplete: () => void;
}) => {
  const [uploadImages, setUploadImages] = useState<UploadImageItem[]>([]);
  const [uploading, setUploading] = useState(false);
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;

    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      const reader = new FileReader();
      reader.onload = (event) => {
        const imageUrl = event.target?.result as string;
        setUploadImages((prev) => [
          ...prev,
          {
            id: `upload_${Date.now()}_${i}`,
            image_url: imageUrl,
            caption: file.name,
            is_primary: prev.length === 0 && i === 0,
            file: file,
          },
        ]);
      };
      reader.readAsDataURL(file);
    }
    // Reset the input
    e.target.value = "";
  };

  const handleRemoveImage = (id: string) => {
    setUploadImages((prev) => prev.filter((img) => img.id !== id));
  };

  const handleSetPrimary = (id: string) => {
    setUploadImages((prev) =>
      prev.map((img) => ({
        ...img,
        is_primary: img.id === id,
      })),
    );
  };

  const handleUpdateCaption = (id: string, caption: string) => {
    setUploadImages((prev) =>
      prev.map((img) => (img.id === id ? { ...img, caption } : img)),
    );
  };

  const handleUpload = async () => {
    if (uploadImages.length === 0) {
      setFormErrors({ images: "Please select at least one image to upload" });
      return;
    }

    try {
      setUploading(true);
      setFormErrors({});

      const formData = new FormData();

      // ✅ FIX: Use "files" as the field name (matches backend expectation)
      uploadImages.forEach((image) => {
        if (image.file) {
          formData.append("files", image.file);
        }
      });

      // Add captions as JSON array
      const captions = uploadImages.map((img) => img.caption || img.file?.name || "");
      formData.append("captions", JSON.stringify(captions));

      // Call the API
      const response = await developmentProjectsAPI.addImage(projectId, formData);

      onUploadComplete();
      onClose();
      setUploadImages([]);
      toast.success("Images Uploaded", {
        description: `${uploadImages.length} image(s) uploaded successfully.`,
      });
    } catch (error: any) {
      console.error("Error uploading images:", error);

      // Better error handling
      let errorMsg = "Failed to upload images. Please try again.";

      if (error.response?.data) {
        const data = error.response.data;
        if (typeof data === "string") {
          errorMsg = data;
        } else if (data.detail) {
          if (Array.isArray(data.detail)) {
            errorMsg = data.detail.map((d: any) => d.msg || d).join(", ");
          } else {
            errorMsg = data.detail;
          }
        } else if (data.message) {
          errorMsg = data.message;
        }
      } else if (error.message) {
        errorMsg = error.message;
      }

      setFormErrors({ submit: errorMsg });
      toast.error("Upload Failed", {
        description: errorMsg,
      });
    } finally {
      setUploading(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[700px] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Upload Images</DialogTitle>
          <DialogDescription>
            Add new images to the project. You can upload multiple images at
            once.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4">
          {/* Upload Button */}
          <div className="flex items-center justify-between">
            <Label>Select Images</Label>
            <div className="relative">
              <input
                type="file"
                accept="image/*"
                multiple
                onChange={handleFileUpload}
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
              />
              <Button variant="outline" type="button" className="cursor-pointer">
                <Upload className="h-4 w-4 mr-2" />
                Choose Images
              </Button>
            </div>
          </div>

          {formErrors.images && (
            <p className="text-sm text-red-500">{formErrors.images}</p>
          )}

          {/* Image Preview Grid */}
          {uploadImages.length > 0 ? (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {uploadImages.map((image) => (
                <div
                  key={image.id}
                  className={`relative group border rounded-lg overflow-hidden ${
                    image.is_primary
                      ? "ring-2 ring-blue-500 border-blue-500"
                      : "border-slate-200 dark:border-slate-700"
                  }`}
                >
                  <img
                    src={image.image_url}
                    alt={image.caption || "Uploaded image"}
                    className="w-full h-32 object-cover"
                  />
                  <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8 text-white hover:text-white hover:bg-white/20 cursor-pointer"
                      onClick={() => handleSetPrimary(image.id)}
                      title="Set as primary"
                    >
                      <CheckCircle className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8 text-red-400 hover:text-red-300 hover:bg-red-500/20 cursor-pointer"
                      onClick={() => handleRemoveImage(image.id)}
                      title="Remove image"
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  </div>
                  {image.is_primary && (
                    <div className="absolute top-2 left-2">
                      <Badge className="bg-blue-500 text-white text-xs">
                        Primary
                      </Badge>
                    </div>
                  )}
                  <div className="p-2">
                    <Input
                      value={image.caption}
                      onChange={(e) =>
                        handleUpdateCaption(image.id, e.target.value)
                      }
                      placeholder="Add caption..."
                      className="h-7 text-xs"
                    />
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="border-2 border-dashed border-slate-200 dark:border-slate-700 rounded-lg p-12 text-center">
              <ImageIcon className="h-16 w-16 text-slate-400 mx-auto mb-4" />
              <p className="text-slate-500">No images selected</p>
              <p className="text-sm text-slate-400 mt-1">
                Click "Choose Images" to select images to upload
              </p>
            </div>
          )}

          {formErrors.submit && (
            <div className="bg-red-50 dark:bg-red-950/30 text-red-600 dark:text-red-400 p-3 rounded-lg text-sm">
              {formErrors.submit}
            </div>
          )}

          <p className="text-xs text-slate-400">
            Note: Images will be appended to the existing images. You can set
            one image as primary.
          </p>
        </div>

        <DialogFooter>
          <Button
            variant="outline"
            onClick={onClose}
            disabled={uploading}
            className="cursor-pointer"
          >
            Cancel
          </Button>
          <Button
            onClick={handleUpload}
            disabled={uploading || uploadImages.length === 0}
            className="cursor-pointer"
          >
            {uploading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Uploading...
              </>
            ) : (
              <>
                <Upload className="mr-2 h-4 w-4" />
                Upload {uploadImages.length} Image
                {uploadImages.length > 1 ? "s" : ""}
              </>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

// ============================================================
// EDIT PROJECT MODAL
// ============================================================

const EditProjectModal = ({
  isOpen,
  onClose,
  project,
  onUpdate,
}: {
  isOpen: boolean;
  onClose: () => void;
  project: DevelopmentProject;
  onUpdate: () => void;
}) => {
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [formData, setFormData] = useState<Partial<DevelopmentProject>>({});
  const [existingImages, setExistingImages] = useState<EditImageItem[]>([]);
  const [newImages, setNewImages] = useState<EditImageItem[]>([]);
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});
  const [isLocationPickerOpen, setIsLocationPickerOpen] = useState(false);

  const [hierarchyData, setHierarchyData] = useState<{
    districts: FlatHierarchyItem[];
    assemblies: FlatHierarchyItem[];
    blocks: FlatHierarchyItem[];
    panchayatWards: FlatHierarchyItem[];
    pollingBooths: FlatHierarchyItem[];
  }>({
    districts: [],
    assemblies: [],
    blocks: [],
    panchayatWards: [],
    pollingBooths: [],
  });

  const fundSources = [
    "General",
    "MLA-LAD",
    "MP-LAD",
    "State",
    "Central",
    "Other",
  ];

  const projectTypes = [
    "Infrastructure",
    "Water Supply",
    "Health",
    "Education",
    "Road Construction",
    "Housing",
    "Sanitation",
    "Others",
  ];

  const fetchHierarchyData = async () => {
    try {
      const response = await flatHierarchyAPI.getFlatHierarchy(true);
      setHierarchyData({
        districts: response.pc_districts || [],
        assemblies: response.assemblies || [],
        blocks: response.blocks || [],
        panchayatWards: response.panchayat_wards || [],
        pollingBooths: response.polling_booths || [],
      });
    } catch (error) {
      console.error("Error fetching hierarchy data:", error);
      toast.error("Failed to Load Hierarchy", {
        description: "Could not load hierarchy data.",
      });
    }
  };

  const fetchImages = async () => {
    try {
      const response = await developmentProjectsAPI.getImages(project.id!);
      if (Array.isArray(response)) {
        setExistingImages(
          response.map((img: any) => ({
            id: img.id,
            image_url: img.image_url,
            caption: img.caption || "",
            is_primary: img.is_primary || false,
            file: null,
            is_existing: true,
          })),
        );
      }
    } catch (error) {
      console.error("Error fetching images:", error);
      toast.error("Failed to Load Images", {
        description: "Could not load project images.",
      });
    }
  };

  useEffect(() => {
    if (isOpen && project) {
      setFormData({
        project_code: project.project_code || "",
        project_name: project.project_name || "",
        project_type: project.project_type || "",
        description: project.description || "",
        district_id: project.district_id || "",
        assembly_id: project.assembly_id || "",
        block_id: project.block_id || "",
        panchayat_ward_id: project.panchayat_ward_id || "",
        polling_booth_id: project.polling_booth_id || "",
        village: project.village || "",
        budget: project.budget || 0,
        allocated_amount: project.allocated_amount || 0,
        start_date: project.start_date || "",
        expected_completion: project.expected_completion || "",
        progress_percentage: project.progress_percentage || 0,
        project_status: project.project_status || "Planning",
        latitude: project.latitude,
        longitude: project.longitude,
        location_address: project.location_address || "",
      });
      fetchHierarchyData();
      fetchImages();
      setNewImages([]);
      setFormErrors({});
    }
  }, [isOpen, project]);

  const getFormDistrictDisplayName = (id: string) => {
    if (!id) return "Select";
    const item = hierarchyData.districts.find((d) => d.id === id);
    return item?.name || id;
  };

  const getFormAssemblyDisplayName = (id: string) => {
    if (!id) return "Select";
    const item = hierarchyData.assemblies.find((a) => a.id === id);
    return item?.name || id;
  };

  const getFormBlockDisplayName = (id: string) => {
    if (!id) return "Select";
    const item = hierarchyData.blocks.find((b) => b.id === id);
    return item?.name || id;
  };

  const getFormPanchayatWardDisplayName = (id: string) => {
    if (!id) return "Select";
    const item = hierarchyData.panchayatWards.find((p) => p.id === id);
    return item?.name || id;
  };

  const getFormPollingBoothDisplayName = (id: string) => {
    if (!id) return "Select";
    const item = hierarchyData.pollingBooths.find((p) => p.id === id);
    return item?.name || id;
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;

    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      const reader = new FileReader();
      reader.onload = (event) => {
        const imageUrl = event.target?.result as string;
        setNewImages((prev) => [
          ...prev,
          {
            id: `new_${Date.now()}_${i}`,
            image_url: imageUrl,
            caption: file.name,
            is_primary: prev.length === 0 && i === 0,
            file: file,
            is_existing: false,
          },
        ]);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleRemoveNewImage = (id: string) => {
    setNewImages((prev) => prev.filter((img) => img.id !== id));
  };

  const handleSetPrimary = (id: string, isExisting: boolean) => {
    if (isExisting) {
      setExistingImages((prev) =>
        prev.map((img) => ({
          ...img,
          is_primary: img.id === id,
        })),
      );
    } else {
      setNewImages((prev) =>
        prev.map((img) => ({
          ...img,
          is_primary: img.id === id,
        })),
      );
    }
  };

  const handleUpdateCaption = (
    id: string,
    caption: string,
    isExisting: boolean,
  ) => {
    if (isExisting) {
      setExistingImages((prev) =>
        prev.map((img) => (img.id === id ? { ...img, caption } : img)),
      );
    } else {
      setNewImages((prev) =>
        prev.map((img) => (img.id === id ? { ...img, caption } : img)),
      );
    }
  };

  const handleInputChange = (field: string, value: any) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (formErrors[field]) {
      setFormErrors((prev) => ({ ...prev, [field]: "" }));
    }
  };

  const handleLocationChange = (lat: number, lng: number) => {
    setFormData((prev) => ({
      ...prev,
      latitude: lat,
      longitude: lng,
    }));
  };

  const validateForm = () => {
    const errors: Record<string, string> = {};
    if (!formData.project_name?.trim())
      errors.project_name = "Project Name is required";
    if (!formData.project_type)
      errors.project_type = "Project Type is required";
    if (!formData.district_id) errors.district_id = "Please select a District";
    if (!formData.assembly_id) errors.assembly_id = "Please select an Assembly";
    if (!formData.block_id) errors.block_id = "Please select a Block";
    if (!formData.budget || formData.budget <= 0)
      errors.budget = "Budget must be greater than 0";
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async () => {
    if (!validateForm()) return;

    try {
      setSubmitting(true);

      const formDataObj = new FormData();

      const fieldsToUpdate: string[] = [];

      if (formData.project_code) {
        formDataObj.append("project_code", formData.project_code);
        fieldsToUpdate.push("project_code");
      }
      if (formData.project_name) {
        formDataObj.append("project_name", formData.project_name);
        fieldsToUpdate.push("project_name");
      }
      if (formData.project_type) {
        formDataObj.append("project_type", formData.project_type);
        fieldsToUpdate.push("project_type");
      }
      if (formData.description) {
        formDataObj.append("description", formData.description);
        fieldsToUpdate.push("description");
      }
      if (formData.district_id) {
        formDataObj.append("district_id", formData.district_id);
        fieldsToUpdate.push("district_id");
      }
      if (formData.assembly_id) {
        formDataObj.append("assembly_id", formData.assembly_id);
        fieldsToUpdate.push("assembly_id");
      }
      if (formData.block_id) {
        formDataObj.append("block_id", formData.block_id);
        fieldsToUpdate.push("block_id");
      }
      if (formData.panchayat_ward_id) {
        formDataObj.append("panchayat_ward_id", formData.panchayat_ward_id);
        fieldsToUpdate.push("panchayat_ward_id");
      }
      if (formData.polling_booth_id) {
        formDataObj.append("polling_booth_id", formData.polling_booth_id);
        fieldsToUpdate.push("polling_booth_id");
      }
      if (formData.village) {
        formDataObj.append("village", formData.village);
        fieldsToUpdate.push("village");
      }
      if (formData.latitude !== undefined && formData.latitude !== null) {
        formDataObj.append("latitude", String(formData.latitude));
        fieldsToUpdate.push("latitude");
      }
      if (formData.longitude !== undefined && formData.longitude !== null) {
        formDataObj.append("longitude", String(formData.longitude));
        fieldsToUpdate.push("longitude");
      }
      if (formData.location_address) {
        formDataObj.append("location_address", formData.location_address);
        fieldsToUpdate.push("location_address");
      }
      if (formData.budget !== undefined && formData.budget !== null) {
        formDataObj.append("budget", String(formData.budget));
        fieldsToUpdate.push("budget");
      }
      if (
        formData.allocated_amount !== undefined &&
        formData.allocated_amount !== null
      ) {
        formDataObj.append(
          "allocated_amount",
          String(formData.allocated_amount || 0),
        );
        fieldsToUpdate.push("allocated_amount");
      }
      if (formData.start_date) {
        formDataObj.append("start_date", formData.start_date);
        fieldsToUpdate.push("start_date");
      }
      if (formData.expected_completion) {
        formDataObj.append("expected_completion", formData.expected_completion);
        fieldsToUpdate.push("expected_completion");
      }
      if (
        formData.progress_percentage !== undefined &&
        formData.progress_percentage !== null
      ) {
        formDataObj.append(
          "progress_percentage",
          String(formData.progress_percentage),
        );
        fieldsToUpdate.push("progress_percentage");
        if (formData.progress_percentage > 0) {
          formDataObj.append(
            "update_title",
            `Progress updated to ${formData.progress_percentage}%`,
          );
          formDataObj.append(
            "update_description",
            `Project progress updated to ${formData.progress_percentage}%`,
          );
        }
      }
      if (formData.project_status) {
        formDataObj.append("project_status", formData.project_status);
        fieldsToUpdate.push("project_status");
      }

      const hasNewImages = newImages.some((img) => img.file);
      if (hasNewImages) {
        newImages.forEach((image) => {
          if (image.file) {
            formDataObj.append("images", image.file);
          }
        });
        fieldsToUpdate.push("images");
      }

      if (fieldsToUpdate.length === 0) {
        toast.info("No Changes", {
          description: "No fields to update. Please change at least one field.",
        });
        setSubmitting(false);
        return;
      }

      await developmentProjectsAPI.patchProjectWithImages(
        project.id!,
        formDataObj,
      );

      onUpdate();
      onClose();
      toast.success("Updated Successfully", {
        description: "Project has been updated.",
      });
    } catch (error: any) {
      console.error("Error updating project:", error);
      const errorMsg =
        error.response?.data?.detail ||
        error.response?.data?.message ||
        "Failed to update project. Please try again.";
      toast.error("Update Failed", {
        description:
          typeof errorMsg === "string" ? errorMsg : "Please try again.",
      });
    } finally {
      setSubmitting(false);
    }
  };

  // Location Picker Component
  const LocationPicker = ({ latitude, longitude, onLocationChange }: any) => {
    const [isMapReady, setIsMapReady] = useState(false);
    const [searchQuery, setSearchQuery] = useState("");
    const [searching, setSearching] = useState(false);
    const [currentLat, setCurrentLat] = useState(latitude || 12.9716);
    const [currentLng, setCurrentLng] = useState(longitude || 77.5946);
    const [tempLat, setTempLat] = useState(latitude || 12.9716);
    const [tempLng, setTempLng] = useState(longitude || 77.5946);

    const MapClickHandler = ({
      onMapClick,
    }: {
      onMapClick: (e: any) => void;
    }) => {
      const map = useMapEvents({
        click: (e) => {
          onMapClick(e);
        },
      });
      return null;
    };

    useEffect(() => {
      const initLeaflet = async () => {
        try {
          const L = await import("leaflet");
          delete (L.Icon.Default.prototype as any)._getIconUrl;
          L.Icon.Default.mergeOptions({
            iconRetinaUrl:
              "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png",
            iconUrl:
              "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png",
            shadowUrl:
              "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png",
          });
          setIsMapReady(true);
        } catch (error) {
          console.error("Error initializing Leaflet:", error);
        }
      };
      initLeaflet();
    }, []);

    useEffect(() => {
      if (latitude !== undefined && longitude !== undefined) {
        setCurrentLat(latitude);
        setCurrentLng(longitude);
        setTempLat(latitude);
        setTempLng(longitude);
      }
    }, [latitude, longitude]);

    const handleMapClick = (e: any) => {
      const { lat, lng } = e.latlng;
      setCurrentLat(lat);
      setCurrentLng(lng);
      setTempLat(lat);
      setTempLng(lng);
      onLocationChange(lat, lng);
    };

    const handleSearch = async () => {
      if (!searchQuery.trim()) return;
      setSearching(true);
      try {
        const response = await fetch(
          `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(
            searchQuery,
          )}&limit=1`,
        );
        const data = await response.json();
        if (data && data.length > 0) {
          const lat = parseFloat(data[0].lat);
          const lng = parseFloat(data[0].lon);
          setCurrentLat(lat);
          setCurrentLng(lng);
          setTempLat(lat);
          setTempLng(lng);
          onLocationChange(lat, lng);
        } else {
          toast.error("Location Not Found", {
            description: "Please try a different search term.",
          });
        }
      } catch (error) {
        console.error("Error searching location:", error);
        toast.error("Search Failed", {
          description: "Error searching location. Please try again.",
        });
      } finally {
        setSearching(false);
      }
    };

    const handleUseCurrentLocation = () => {
      if (!navigator.geolocation) {
        toast.error("Not Supported", {
          description: "Geolocation is not supported by your browser.",
        });
        return;
      }
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const lat = position.coords.latitude;
          const lng = position.coords.longitude;
          setCurrentLat(lat);
          setCurrentLng(lng);
          setTempLat(lat);
          setTempLng(lng);
          onLocationChange(lat, lng);
          toast.success("Location Found", {
            description: "Your current location has been set.",
          });
        },
        (error) => {
          console.error("Error getting location:", error);
          toast.error("Location Failed", {
            description:
              "Unable to get your location. Please check permissions.",
          });
        },
      );
    };

    const handleApplyCoordinates = () => {
      onLocationChange(tempLat, tempLng);
      setCurrentLat(tempLat);
      setCurrentLng(tempLng);
      toast.success("Location Set", {
        description: `Coordinates: ${tempLat.toFixed(6)}, ${tempLng.toFixed(6)}`,
      });
    };

    return (
      <div className="space-y-4">
        <div className="flex items-center gap-2">
          <div className="flex-1 flex gap-2">
            <Input
              placeholder="Search for a location..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleSearch()}
              className="flex-1"
            />
            <Button
              variant="outline"
              onClick={handleSearch}
              disabled={searching}
              size="sm"
              className="cursor-pointer"
            >
              {searching ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                "Search"
              )}
            </Button>
            <Button
              variant="outline"
              onClick={handleUseCurrentLocation}
              size="sm"
              title="Use my current location"
              className="cursor-pointer"
            >
              <MapPin className="h-4 w-4" />
            </Button>
          </div>
        </div>

        <div className="h-[300px] w-full rounded-md overflow-hidden border border-slate-200 dark:border-slate-700">
          {isMapReady ? (
            <MapContainer
              center={[currentLat, currentLng]}
              zoom={13}
              style={{ height: "100%", width: "100%" }}
            >
              <TileLayer
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              />
              <MapClickHandler onMapClick={handleMapClick} />
              <Marker
                position={[currentLat, currentLng]}
                draggable={true}
                eventHandlers={{
                  dragend: (e) => {
                    const marker = e.target;
                    const position = marker.getLatLng();
                    setCurrentLat(position.lat);
                    setCurrentLng(position.lng);
                    setTempLat(position.lat);
                    setTempLng(position.lng);
                    onLocationChange(position.lat, position.lng);
                  },
                }}
              >
                <Popup>
                  <div className="text-sm">
                    <p className="font-medium">Selected Location</p>
                    <p className="text-slate-600">
                      Lat: {currentLat.toFixed(6)}
                    </p>
                    <p className="text-slate-600">
                      Lng: {currentLng.toFixed(6)}
                    </p>
                  </div>
                </Popup>
              </Marker>
            </MapContainer>
          ) : (
            <div className="h-full w-full bg-slate-100 dark:bg-slate-800 animate-pulse flex items-center justify-center">
              <Loader2 className="h-8 w-8 animate-spin text-slate-400" />
            </div>
          )}
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-1">
            <Label className="text-xs text-slate-500 cursor-pointer">
              Latitude
            </Label>
            <Input
              type="number"
              step="any"
              value={tempLat}
              onChange={(e) => setTempLat(parseFloat(e.target.value) || 0)}
              className="font-mono"
            />
          </div>
          <div className="space-y-1">
            <Label className="text-xs text-slate-500 cursor-pointer">
              Longitude
            </Label>
            <Input
              type="number"
              step="any"
              value={tempLng}
              onChange={(e) => setTempLng(parseFloat(e.target.value) || 0)}
              className="font-mono"
            />
          </div>
        </div>

        <div className="flex justify-end">
          <Button
            variant="default"
            size="sm"
            onClick={handleApplyCoordinates}
            className="cursor-pointer"
          >
            <MapPin className="h-4 w-4 mr-2" />
            Apply Coordinates
          </Button>
        </div>
      </div>
    );
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[700px] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Edit Project</DialogTitle>
          <DialogDescription>
            Update project details - only changed fields will be updated.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4">
          {/* Row 1: Project Code & Name */}
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label
                htmlFor="edit_project_code"
                className="text-xs font-medium"
              >
                Project Code
              </Label>
              <Input
                id="edit_project_code"
                value={formData.project_code || ""}
                disabled
                className="h-9 text-sm bg-slate-100 dark:bg-slate-800 cursor-not-allowed opacity-70"
              />
              <p className="text-[10px] text-slate-400">Cannot be changed</p>
            </div>
            <div className="space-y-1.5">
              <Label
                htmlFor="edit_project_name"
                className="text-xs font-medium"
              >
                Project Name <span className="text-red-500">*</span>
              </Label>
              <Input
                id="edit_project_name"
                placeholder="Enter project name"
                value={formData.project_name || ""}
                onChange={(e) =>
                  handleInputChange("project_name", e.target.value)
                }
                className={cn(
                  "h-9 text-sm",
                  formErrors.project_name && "border-red-500",
                )}
              />
              {formErrors.project_name && (
                <p className="text-xs text-red-500">
                  {formErrors.project_name}
                </p>
              )}
            </div>
          </div>

          {/* Row 2: Project Type & Status */}
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label
                htmlFor="edit_project_type"
                className="text-xs font-medium"
              >
                Project Type <span className="text-red-500">*</span>
              </Label>
              <Select
                value={formData.project_type || ""}
                onValueChange={(value) =>
                  handleInputChange("project_type", value)
                }
              >
                <SelectTrigger
                  className={cn(
                    "h-9 text-sm",
                    formErrors.project_type && "border-red-500",
                  )}
                >
                  <SelectValue placeholder="Select Type" />
                </SelectTrigger>
                <SelectContent>
                  {projectTypes.map((type) => (
                    <SelectItem key={type} value={type}>
                      {type}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {formErrors.project_type && (
                <p className="text-xs text-red-500">
                  {formErrors.project_type}
                </p>
              )}
            </div>
            <div className="space-y-1.5">
              <Label
                htmlFor="edit_project_status"
                className="text-xs font-medium"
              >
                Status
              </Label>
              <Select
                value={formData.project_status || "Planning"}
                onValueChange={(value) =>
                  handleInputChange("project_status", value)
                }
              >
                <SelectTrigger className="h-9 text-sm">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Planning">Planning</SelectItem>
                  <SelectItem value="In Progress">In Progress</SelectItem>
                  <SelectItem value="Completed">Completed</SelectItem>
                  <SelectItem value="Delayed">Delayed</SelectItem>
                  <SelectItem value="On Hold">On Hold</SelectItem>
                  <SelectItem value="Cancelled">Cancelled</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Row 3: Fund Source */}
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label htmlFor="edit_fund_source" className="text-xs font-medium">
                Fund Source <span className="text-red-500">*</span>
              </Label>
              <Select
                value={formData.fund_source || "General"}
                onValueChange={(value) =>
                  handleInputChange("fund_source", value)
                }
              >
                <SelectTrigger className="h-9 text-sm">
                  <SelectValue placeholder="Select Fund Source" />
                </SelectTrigger>
                <SelectContent>
                  {fundSources.map((source) => (
                    <SelectItem key={source} value={source}>
                      {source}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="edit_budget" className="text-xs font-medium">
                Budget (₹) <span className="text-red-500">*</span>
              </Label>
              <Input
                id="edit_budget"
                type="number"
                placeholder="Enter budget amount"
                value={formData.budget || ""}
                onChange={(e) =>
                  handleInputChange("budget", parseFloat(e.target.value) || 0)
                }
                className={cn(
                  "h-9 text-sm",
                  formErrors.budget && "border-red-500",
                )}
              />
              {formErrors.budget && (
                <p className="text-xs text-red-500">{formErrors.budget}</p>
              )}
            </div>
          </div>

          {/* Row 4: Allocated Amount & Progress */}
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label
                htmlFor="edit_allocated_amount"
                className="text-xs font-medium"
              >
                Allocated Amount (₹)
              </Label>
              <Input
                id="edit_allocated_amount"
                type="number"
                placeholder="Enter allocated amount"
                value={formData.allocated_amount || ""}
                onChange={(e) =>
                  handleInputChange(
                    "allocated_amount",
                    parseFloat(e.target.value) || 0,
                  )
                }
                className="h-9 text-sm"
              />
            </div>
            <div className="space-y-1.5">
              <Label
                htmlFor="edit_progress_percentage"
                className="text-xs font-medium"
              >
                Progress (%)
              </Label>
              <Input
                id="edit_progress_percentage"
                type="number"
                min="0"
                max="100"
                placeholder="0"
                value={formData.progress_percentage || ""}
                onChange={(e) =>
                  handleInputChange(
                    "progress_percentage",
                    parseFloat(e.target.value) || 0,
                  )
                }
                className="h-9 text-sm"
              />
            </div>
          </div>

          {/* Row 5: Dates */}
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label htmlFor="edit_start_date" className="text-xs font-medium">
                Start Date
              </Label>
              <Input
                id="edit_start_date"
                type="date"
                value={formData.start_date || ""}
                onChange={(e) =>
                  handleInputChange("start_date", e.target.value)
                }
                className="h-9 text-sm"
              />
            </div>
            <div className="space-y-1.5">
              <Label
                htmlFor="edit_expected_completion"
                className="text-xs font-medium"
              >
                Expected Completion
              </Label>
              <Input
                id="edit_expected_completion"
                type="date"
                value={formData.expected_completion || ""}
                onChange={(e) =>
                  handleInputChange("expected_completion", e.target.value)
                }
                className="h-9 text-sm"
              />
            </div>
          </div>

          {/* Location Hierarchy */}
          <div className="pt-2 border-t border-slate-200 dark:border-slate-700">
            <div className="mb-3">
              <Label className="text-sm font-semibold">
                Location Hierarchy
              </Label>
              <p className="text-xs text-slate-400">
                Update location details for the project
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
              {/* Assembly */}
              <div className="space-y-1">
                <Label className="text-xs font-medium text-slate-600 dark:text-slate-300">
                  Assembly <span className="text-red-500">*</span>
                </Label>
                <Select
                  value={formData.assembly_id || ""}
                  onValueChange={(value) => {
                    handleInputChange("assembly_id", value);
                    handleInputChange("block_id", "");
                    handleInputChange("panchayat_ward_id", "");
                    handleInputChange("polling_booth_id", "");
                  }}
                  disabled={!formData.district_id}
                >
                  <SelectTrigger
                    className={cn(
                      "h-8 text-xs",
                      formErrors.assembly_id && "border-red-500",
                      !formData.district_id &&
                        "bg-slate-100 dark:bg-slate-800 cursor-not-allowed opacity-60",
                    )}
                  >
                    <SelectValue placeholder="Select Assembly">
                      {getFormAssemblyDisplayName(formData.assembly_id || "")}
                    </SelectValue>
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="">Select Assembly</SelectItem>
                    {hierarchyData.assemblies.map((item) => (
                      <SelectItem key={item.id} value={item.id}>
                        {item.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {formErrors.assembly_id && (
                  <p className="text-[10px] text-red-500">
                    {formErrors.assembly_id}
                  </p>
                )}
              </div>

              {/* Block */}
              <div className="space-y-1">
                <Label className="text-xs font-medium text-slate-600 dark:text-slate-300">
                  Block <span className="text-red-500">*</span>
                </Label>
                <Select
                  value={formData.block_id || ""}
                  onValueChange={(value) => {
                    handleInputChange("block_id", value);
                    handleInputChange("panchayat_ward_id", "");
                    handleInputChange("polling_booth_id", "");
                  }}
                  disabled={!formData.assembly_id}
                >
                  <SelectTrigger
                    className={cn(
                      "h-8 text-xs",
                      formErrors.block_id && "border-red-500",
                      !formData.assembly_id &&
                        "bg-slate-100 dark:bg-slate-800 cursor-not-allowed opacity-60",
                    )}
                  >
                    <SelectValue placeholder="Select Block">
                      {getFormBlockDisplayName(formData.block_id || "")}
                    </SelectValue>
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="">Select Block</SelectItem>
                    {hierarchyData.blocks.map((item) => (
                      <SelectItem key={item.id} value={item.id}>
                        {item.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {formErrors.block_id && (
                  <p className="text-[10px] text-red-500">
                    {formErrors.block_id}
                  </p>
                )}
              </div>

              {/* Panchayat Ward */}
              <div className="space-y-1">
                <Label className="text-xs font-medium text-slate-600 dark:text-slate-300">
                  Panchayat/Ward
                  <span className="text-slate-400 text-[10px] font-normal ml-1">
                    Optional
                  </span>
                </Label>
                <Select
                  value={formData.panchayat_ward_id || ""}
                  onValueChange={(value) => {
                    handleInputChange("panchayat_ward_id", value);
                    handleInputChange("polling_booth_id", "");
                  }}
                  disabled={!formData.block_id}
                >
                  <SelectTrigger
                    className={cn(
                      "h-8 text-xs",
                      !formData.block_id &&
                        "bg-slate-100 dark:bg-slate-800 cursor-not-allowed opacity-60",
                    )}
                  >
                    <SelectValue placeholder="Select Panchayat Ward">
                      {getFormPanchayatWardDisplayName(
                        formData.panchayat_ward_id || "",
                      )}
                    </SelectValue>
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="">Select Panchayat Ward</SelectItem>
                    {hierarchyData.panchayatWards.map((item) => (
                      <SelectItem key={item.id} value={item.id}>
                        {item.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Polling Booth */}
              <div className="space-y-1">
                <Label className="text-xs font-medium text-slate-600 dark:text-slate-300">
                  Polling Booth
                  <span className="text-slate-400 text-[10px] font-normal ml-1">
                    Optional
                  </span>
                </Label>
                <Select
                  value={formData.polling_booth_id || ""}
                  onValueChange={(value) =>
                    handleInputChange("polling_booth_id", value)
                  }
                  disabled={!formData.panchayat_ward_id}
                >
                  <SelectTrigger
                    className={cn(
                      "h-8 text-xs",
                      !formData.panchayat_ward_id &&
                        "bg-slate-100 dark:bg-slate-800 cursor-not-allowed opacity-60",
                    )}
                  >
                    <SelectValue placeholder="Select Polling Booth">
                      {getFormPollingBoothDisplayName(
                        formData.polling_booth_id || "",
                      )}
                    </SelectValue>
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="">Select Polling Booth</SelectItem>
                    {hierarchyData.pollingBooths.map((item) => (
                      <SelectItem key={item.id} value={item.id}>
                        {item.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Village */}
              <div className="space-y-1">
                <Label className="text-xs font-medium text-slate-600 dark:text-slate-300">
                  Village
                  <span className="text-slate-400 text-[10px] font-normal ml-1">
                    Optional
                  </span>
                </Label>
                <Input
                  placeholder="Enter village name"
                  value={formData.village || ""}
                  onChange={(e) => handleInputChange("village", e.target.value)}
                  className="h-8 text-xs"
                />
              </div>

              {/* District */}
              <div className="space-y-1">
                <Label className="text-xs font-medium text-slate-600 dark:text-slate-300">
                  District
                  <span className="text-slate-400 text-[10px] font-normal ml-1">
                    Auto-detected
                  </span>
                </Label>
                <Input
                  value={
                    formData.district_id
                      ? getFormDistrictDisplayName(formData.district_id)
                      : "Select District first"
                  }
                  disabled
                  className="h-8 text-xs bg-slate-50 dark:bg-slate-800 cursor-not-allowed opacity-70"
                />
              </div>
            </div>
          </div>

          {/* Location Picker */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <Label className="text-xs font-medium">Location</Label>
              <Button
                variant="outline"
                size="sm"
                type="button"
                onClick={() => setIsLocationPickerOpen(true)}
                className="h-8 text-xs cursor-pointer"
              >
                <MapPin className="h-3.5 w-3.5 mr-1.5" />
                Pick Location
              </Button>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <Input
                type="number"
                step="any"
                placeholder="Latitude"
                value={formData.latitude || ""}
                onChange={(e) =>
                  handleInputChange(
                    "latitude",
                    parseFloat(e.target.value) || undefined,
                  )
                }
                className="h-9 text-sm font-mono"
              />
              <Input
                type="number"
                step="any"
                placeholder="Longitude"
                value={formData.longitude || ""}
                onChange={(e) =>
                  handleInputChange(
                    "longitude",
                    parseFloat(e.target.value) || undefined,
                  )
                }
                className="h-9 text-sm font-mono"
              />
            </div>
            {formData.latitude && formData.longitude && (
              <div className="flex items-center gap-2 text-xs text-green-600">
                <MapPin className="h-3 w-3" />
                <span>
                  Location set: {formData.latitude.toFixed(6)},{" "}
                  {formData.longitude.toFixed(6)}
                </span>
              </div>
            )}
          </div>

          {/* Address & Description */}
          <div className="space-y-1.5">
            <Label
              htmlFor="edit_location_address"
              className="text-xs font-medium"
            >
              Location Address
            </Label>
            <Input
              id="edit_location_address"
              placeholder="Enter location address"
              value={formData.location_address || ""}
              onChange={(e) =>
                handleInputChange("location_address", e.target.value)
              }
              className="h-9 text-sm"
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="edit_description" className="text-xs font-medium">
              Description
            </Label>
            <Textarea
              id="edit_description"
              placeholder="Enter project description"
              value={formData.description || ""}
              onChange={(e) => handleInputChange("description", e.target.value)}
              rows={3}
              className="text-sm resize-none"
            />
          </div>

          {/* Images Section */}
          {existingImages.length > 0 && (
            <div className="space-y-2">
              <Label className="text-xs font-medium">Existing Images</Label>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                {existingImages.map((image) => (
                  <div
                    key={image.id}
                    className={`relative group border rounded-lg overflow-hidden ${
                      image.is_primary
                        ? "ring-2 ring-blue-500 border-blue-500"
                        : "border-slate-200 dark:border-slate-700"
                    }`}
                  >
                    <img
                      src={image.image_url}
                      alt={image.caption || "Project image"}
                      className="w-full h-24 object-cover"
                    />
                    <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-7 w-7 text-white hover:text-white hover:bg-white/20 cursor-pointer"
                        onClick={() => handleSetPrimary(image.id, true)}
                        title="Set as primary"
                      >
                        <CheckCircle className="h-3.5 w-3.5" />
                      </Button>
                    </div>
                    {image.is_primary && (
                      <div className="absolute top-1 left-1">
                        <Badge className="bg-blue-500 text-white text-[10px] px-1.5 py-0.5">
                          Primary
                        </Badge>
                      </div>
                    )}
                    <div className="p-1.5">
                      <p className="text-[10px] truncate">
                        {image.caption || "No caption"}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* New Images Upload */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label className="text-xs font-medium">Add New Images</Label>
              <div className="relative">
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={handleFileUpload}
                  className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                />
                <Button
                  variant="outline"
                  size="sm"
                  type="button"
                  className="h-8 text-xs cursor-pointer"
                >
                  <Upload className="h-3.5 w-3.5 mr-1.5" />
                  Upload
                </Button>
              </div>
            </div>

            {newImages.length > 0 ? (
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                {newImages.map((image) => (
                  <div
                    key={image.id}
                    className={`relative group border rounded-lg overflow-hidden ${
                      image.is_primary
                        ? "ring-2 ring-blue-500 border-blue-500"
                        : "border-slate-200 dark:border-slate-700"
                    }`}
                  >
                    <img
                      src={image.image_url}
                      alt={image.caption || "New image"}
                      className="w-full h-24 object-cover"
                    />
                    <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-7 w-7 text-white hover:text-white hover:bg-white/20 cursor-pointer"
                        onClick={() => handleSetPrimary(image.id, false)}
                        title="Set as primary"
                      >
                        <CheckCircle className="h-3.5 w-3.5" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-7 w-7 text-red-400 hover:text-red-300 hover:bg-red-500/20 cursor-pointer"
                        onClick={() => handleRemoveNewImage(image.id)}
                        title="Remove image"
                      >
                        <X className="h-3.5 w-3.5" />
                      </Button>
                    </div>
                    {image.is_primary && (
                      <div className="absolute top-1 left-1">
                        <Badge className="bg-blue-500 text-white text-[10px] px-1.5 py-0.5">
                          Primary
                        </Badge>
                      </div>
                    )}
                    <div className="p-1.5">
                      <Input
                        value={image.caption}
                        onChange={(e) =>
                          handleUpdateCaption(image.id, e.target.value, false)
                        }
                        placeholder="Add caption..."
                        className="h-6 text-[10px]"
                      />
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="border-2 border-dashed border-slate-200 dark:border-slate-700 rounded-lg p-6 text-center">
                <ImageIcon className="h-8 w-8 text-slate-400 mx-auto mb-2" />
                <p className="text-xs text-slate-500">No new images added</p>
                <p className="text-[10px] text-slate-400">
                  Click "Upload" to add images
                </p>
              </div>
            )}
          </div>
        </div>

        <DialogFooter>
          <Button
            variant="outline"
            onClick={onClose}
            className="cursor-pointer"
          >
            Cancel
          </Button>
          <Button
            onClick={handleSubmit}
            disabled={submitting}
            className="bg-red-600 hover:bg-red-700 cursor-pointer"
          >
            {submitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Update Project
          </Button>
        </DialogFooter>
      </DialogContent>
      <Dialog
        open={isLocationPickerOpen}
        onOpenChange={setIsLocationPickerOpen}
      >
        <DialogContent className="sm:max-w-[700px]">
          <DialogHeader>
            <DialogTitle>Pick Location</DialogTitle>
            <DialogDescription>
              Search for a location, click on the map, or drag the marker to
              select coordinates.
            </DialogDescription>
          </DialogHeader>
          <div className="py-4">
            <LocationPicker
              latitude={formData.latitude}
              longitude={formData.longitude}
              onLocationChange={handleLocationChange}
            />
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setIsLocationPickerOpen(false)}
              className="cursor-pointer"
            >
              Cancel
            </Button>
            <Button
              onClick={() => setIsLocationPickerOpen(false)}
              className="cursor-pointer"
            >
              <CheckCircle className="h-4 w-4 mr-2" />
              Confirm Location
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </Dialog>
  );
};

// ============================================================
// MAIN PROJECT DETAILS PAGE
// ============================================================

export default function ProjectDetailsPage() {
  const params = useParams();
  const router = useRouter();
  const projectId = params.id as string;

  const [project, setProject] = useState<DevelopmentProject | null>(null);
  const [visits, setVisits] = useState<SiteVisit[]>([]);
  const [images, setImages] = useState<ProjectImage[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [retryCount, setRetryCount] = useState(0);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isImageUploadModalOpen, setIsImageUploadModalOpen] = useState(false);

  const [activeTab, setActiveTab] = useState<"overview" | "visits" | "images">(
    "overview",
  );

  const [isVisitDialogOpen, setIsVisitDialogOpen] = useState(false);
  const [isVisitViewDialogOpen, setIsVisitViewDialogOpen] = useState(false);
  const [selectedVisit, setSelectedVisit] = useState<SiteVisit | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const [visitForm, setVisitForm] = useState({
    visit_title: "",
    visit_date: "",
    visit_type: "Field",
    description: "",
    visit_status: "Planned",
  });

  const [teamMembers, setTeamMembers] = useState<TeamMember[]>([]);
  const [newTeamMember, setNewTeamMember] = useState<TeamMember>({
    member_type: "internal",
    role: "",
    is_lead: false,
  });
  const [isTeamMemberDialogOpen, setIsTeamMemberDialogOpen] = useState(false);

  const [availableUsers, setAvailableUsers] = useState<ClientUser[]>([]);
  const [loadingUsers, setLoadingUsers] = useState(false);
  const [userSearchTerm, setUserSearchTerm] = useState("");

  const [checkpoints, setCheckpoints] = useState<Checkpoint[]>([]);
  const [newCheckpoint, setNewCheckpoint] = useState<Checkpoint>({
    checkpoint_name: "",
    checkpoint_type: "",
    location: "",
    description: "",
    checkpoint_status: "Pending",
  });
  const [isCheckpointDialogOpen, setIsCheckpointDialogOpen] = useState(false);

  const [hierarchyData, setHierarchyData] = useState<{
    districts: FlatHierarchyItem[];
    assemblies: FlatHierarchyItem[];
    blocks: FlatHierarchyItem[];
    panchayatWards: FlatHierarchyItem[];
    pollingBooths: FlatHierarchyItem[];
  }>({
    districts: [],
    assemblies: [],
    blocks: [],
    panchayatWards: [],
    pollingBooths: [],
  });

  const [isMapReady, setIsMapReady] = useState(false);

  const handleImageUploadComplete = () => {
    fetchImages();
    toast.success("Images Uploaded", {
      description: "Images have been uploaded successfully.",
    });
  };

  useEffect(() => {
    const initLeaflet = async () => {
      try {
        const L = await import("leaflet");
        delete (L.Icon.Default.prototype as any)._getIconUrl;
        L.Icon.Default.mergeOptions({
          iconRetinaUrl:
            "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png",
          iconUrl:
            "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png",
          shadowUrl:
            "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png",
        });
        setIsMapReady(true);
      } catch (error) {
        console.error("Error initializing Leaflet:", error);
      }
    };

    initLeaflet();
  }, []);

  const fetchHierarchyData = async () => {
    try {
      const response = await flatHierarchyAPI.getFlatHierarchy(true);
      setHierarchyData({
        districts: response.pc_districts || [],
        assemblies: response.assemblies || [],
        blocks: response.blocks || [],
        panchayatWards: response.panchayat_wards || [],
        pollingBooths: response.polling_booths || [],
      });
    } catch (error) {
      console.error("Error fetching hierarchy data:", error);
      toast.error("Failed to Load Hierarchy", {
        description: "Could not load hierarchy data.",
      });
    }
  };

  const fetchClientUsers = async (search?: string) => {
    if (!project?.client_id) return;

    try {
      setLoadingUsers(true);
      const response = await clientUsersAPI.getAll({
        client_id: project.client_id,
        is_active: true,
        limit: 100,
        search: search || "",
      });
      setAvailableUsers(response.items);
    } catch (error) {
      console.error("Error fetching client users:", error);
      toast.error("Failed to Load Users", {
        description: "Could not load client users.",
      });
    } finally {
      setLoadingUsers(false);
    }
  };

  const fetchProject = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await developmentProjectsAPI.getProject(projectId);
      setProject(data);
      if (data.client_id) {
        await fetchClientUsers();
      }
      setRetryCount(0);
    } catch (err: any) {
      console.error("Error fetching project:", err);

      if (err.code === "ERR_NETWORK" || err.message === "Network Error") {
        setError(
          "🚨 Cannot connect to server. Please check if the backend server is running.",
        );
        toast.error("Network Error", {
          description: "Cannot connect to server. Please check your network.",
        });
      } else if (err.response?.status === 401) {
        setError("🔒 Session expired. Please login again.");
        toast.error("Session Expired", {
          description: "Please login again to continue.",
        });
      } else if (err.response?.status === 404) {
        setError("Project not found");
      } else if (err.response?.status === 500) {
        setError("⚠️ Server error. Please try again later.");
        toast.error("Server Error", {
          description: "Please try again later.",
        });
      } else {
        setError("❌ Failed to load project details. Please try again.");
        toast.error("Failed to Load", {
          description: "Could not load project details. Please refresh.",
        });
      }
    } finally {
      setLoading(false);
    }
  };

  const fetchVisits = async () => {
    try {
      const response = await developmentProjectsAPI.getVisits({
        project_id: projectId,
      });
      if (Array.isArray(response)) {
        setVisits(response);
      } else {
        setVisits([]);
      }
    } catch (error) {
      console.error("Error fetching visits:", error);
      setVisits([]);
    }
  };

  const fetchImages = async () => {
    try {
      const response = await developmentProjectsAPI.getImages(projectId);
      if (Array.isArray(response)) {
        setImages(response);
      } else {
        setImages([]);
      }
    } catch (error) {
      console.error("Error fetching images:", error);
      setImages([]);
    }
  };

  useEffect(() => {
    if (projectId) {
      fetchHierarchyData();
      fetchProject();
      fetchVisits();
      fetchImages();
    }
  }, [projectId]);

  useEffect(() => {
    if (error && retryCount < 3) {
      const timer = setTimeout(() => {
        setRetryCount((prev) => prev + 1);
        fetchProject();
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, [error, retryCount]);

  const getDistrictName = (id: string) => {
    if (!id) return "N/A";
    const item = hierarchyData.districts.find((d) => d.id === id);
    return item?.name || id;
  };

  const getAssemblyName = (id: string) => {
    if (!id) return "N/A";
    const item = hierarchyData.assemblies.find((a) => a.id === id);
    return item?.name || id;
  };

  const getBlockName = (id: string) => {
    if (!id) return "N/A";
    const item = hierarchyData.blocks.find((b) => b.id === id);
    return item?.name || id;
  };

  const getPanchayatWardName = (id: string) => {
    if (!id) return "N/A";
    const item = hierarchyData.panchayatWards.find((p) => p.id === id);
    return item?.name || id;
  };

  const getPollingBoothName = (id: string) => {
    if (!id) return "N/A";
    const item = hierarchyData.pollingBooths.find((p) => p.id === id);
    return item?.name || id;
  };

  const handleDelete = async () => {
    try {
      setDeleting(true);
      await developmentProjectsAPI.deleteProject(projectId);
      toast.success("Deleted Successfully", {
        description: "Project has been deleted.",
      });
      router.push("/election/development");
    } catch (error) {
      console.error("Error deleting project:", error);
      toast.error("Delete Failed", {
        description: "Could not delete project. Please try again.",
      });
      setDeleting(false);
    }
  };

  const handleEdit = () => {
    setIsEditModalOpen(true);
  };

  const handleBack = () => {
    router.back();
  };

  const handleProjectUpdate = () => {
    fetchProject();
    fetchImages();
    toast.success("Project Updated", {
      description: "Project details have been updated.",
    });
  };

  const handleUpdateCheckpointStatus = async (
    checkpointId: string,
    status: string,
    remarks?: string,
  ) => {
    if (!selectedVisit || !checkpointId) return;

    try {
      await developmentProjectsAPI.updateCheckpointStatus(
        checkpointId,
        status,
        remarks || "",
      );
      const updatedVisit = await developmentProjectsAPI.getVisit(
        selectedVisit.id,
      );
      setSelectedVisit(updatedVisit);
      await fetchVisits();
      toast.success("Checkpoint Updated", {
        description: `Checkpoint marked as ${status}`,
      });
    } catch (error) {
      console.error("Error updating checkpoint status:", error);
      toast.error("Update Failed", {
        description: "Could not update checkpoint status.",
      });
    }
  };

  const handleAddCheckpoint = async () => {
    if (!selectedVisit || !newCheckpoint.checkpoint_name.trim()) return;

    try {
      const checkpointData = {
        checkpoint_name: newCheckpoint.checkpoint_name,
        checkpoint_type: newCheckpoint.checkpoint_type || "General",
        location: newCheckpoint.location || "",
        description: newCheckpoint.description || "",
        checkpoint_status: newCheckpoint.checkpoint_status || "Pending",
      };

      await developmentProjectsAPI.addCheckpoint(
        selectedVisit.id,
        checkpointData,
      );

      const updatedVisit = await developmentProjectsAPI.getVisit(
        selectedVisit.id,
      );
      setSelectedVisit(updatedVisit);
      await fetchVisits();

      setIsCheckpointDialogOpen(false);
      setNewCheckpoint({
        checkpoint_name: "",
        checkpoint_type: "",
        location: "",
        description: "",
        checkpoint_status: "Pending",
      });

      toast.success("Checkpoint Added", {
        description: "Checkpoint has been added successfully.",
      });
    } catch (error) {
      console.error("Error adding checkpoint:", error);
      toast.error("Add Failed", {
        description: "Could not add checkpoint. Please try again.",
      });
    }
  };

  const handleCreateVisit = async () => {
    if (!visitForm.visit_title.trim() || !visitForm.visit_date) {
      toast.error("Validation Error", {
        description: "Please fill in all required fields.",
      });
      return;
    }

    try {
      setSubmitting(true);

      const formattedTeamMembers = teamMembers.map((member) => {
        if (member.member_type === "internal") {
          return {
            user_id: member.user_id,
            role: member.role || "Member",
            is_lead: member.is_lead || false,
          };
        } else {
          return {
            visitor_name: member.visitor_name || "Unknown",
            visitor_email: member.visitor_email || "",
            visitor_phone: member.visitor_phone || "",
            visitor_designation: member.visitor_designation || "",
            visitor_department: member.visitor_department || "",
            visitor_organization: member.visitor_organization || "",
            role: member.role || "External Member",
            is_lead: member.is_lead || false,
          };
        }
      });

      const formattedCheckpoints = checkpoints.map((cp) => ({
        checkpoint_name: cp.checkpoint_name,
        checkpoint_type: cp.checkpoint_type || "General",
        location: cp.location || "",
        description: cp.description || "",
        checkpoint_status: cp.checkpoint_status || "Pending",
      }));

      const visitData = {
        project_id: projectId,
        visit_title: visitForm.visit_title,
        visit_date: visitForm.visit_date,
        visit_type: visitForm.visit_type || "Field",
        description: visitForm.description || "",
        visit_status: visitForm.visit_status || "Planned",
        team_members: formattedTeamMembers,
        checkpoints: formattedCheckpoints,
      };

      await developmentProjectsAPI.createVisit(projectId, visitData);
      await fetchVisits();
      closeVisitDialog();

      toast.success("Visit Scheduled", {
        description: "Site visit has been scheduled successfully.",
      });
    } catch (error: any) {
      console.error("Error creating visit:", error);
      const errorMsg =
        error.response?.data?.detail ||
        "Failed to create visit. Please try again.";
      toast.error("Create Failed", {
        description:
          typeof errorMsg === "string" ? errorMsg : "Please try again.",
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleViewVisit = async (visitId: string) => {
    try {
      const visit = await developmentProjectsAPI.getVisit(visitId);
      setSelectedVisit(visit);
      setIsVisitViewDialogOpen(true);
    } catch (error) {
      console.error("Error fetching visit details:", error);
      toast.error("Load Failed", {
        description: "Could not load visit details.",
      });
    }
  };

  const handleAddTeamMember = async () => {
    if (!selectedVisit) return;

    if (newTeamMember.member_type === "internal" && !newTeamMember.user_id) {
      toast.error("Validation Error", {
        description: "Please select a user.",
      });
      return;
    }
    if (
      newTeamMember.member_type === "external" &&
      !newTeamMember.visitor_name?.trim()
    ) {
      toast.error("Validation Error", {
        description: "Please enter a visitor name.",
      });
      return;
    }

    try {
      const memberData = {
        internal_members:
          newTeamMember.member_type === "internal" && newTeamMember.user_id
            ? [newTeamMember.user_id]
            : [],
        external_members:
          newTeamMember.member_type === "external"
            ? [
                {
                  visitor_name: newTeamMember.visitor_name || "",
                  visitor_email: newTeamMember.visitor_email || "",
                  visitor_phone: newTeamMember.visitor_phone || "",
                  visitor_designation: newTeamMember.visitor_designation || "",
                  visitor_department: newTeamMember.visitor_department || "",
                  visitor_organization:
                    newTeamMember.visitor_organization || "",
                  role: newTeamMember.role || "",
                  is_lead: newTeamMember.is_lead || false,
                },
              ]
            : [],
      };

      await developmentProjectsAPI.addTeamMembers(selectedVisit.id, memberData);

      const updatedVisit = await developmentProjectsAPI.getVisit(
        selectedVisit.id,
      );
      setSelectedVisit(updatedVisit);
      await fetchVisits();

      setIsTeamMemberDialogOpen(false);
      setNewTeamMember({
        member_type: "internal",
        role: "",
        is_lead: false,
        user_id: "",
        visitor_name: "",
      });

      toast.success("Team Member Added", {
        description: "Team member has been added successfully.",
      });
    } catch (error) {
      console.error("Error adding team member:", error);
      toast.error("Add Failed", {
        description: "Could not add team member.",
      });
    }
  };

  const closeVisitDialog = () => {
    setIsVisitDialogOpen(false);
    setVisitForm({
      visit_title: "",
      visit_date: "",
      visit_type: "Field",
      description: "",
      visit_status: "Planned",
    });
    setTeamMembers([]);
    setCheckpoints([]);
    setSubmitting(false);
  };

  const formatDate = (date: string) => {
    if (!date) return "N/A";
    return new Date(date).toLocaleDateString("en-IN", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  // Loading state with skeleton
  if (loading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center gap-4">
          <Skeleton className="h-10 w-10" />
          <Skeleton className="h-8 w-64" />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="md:col-span-2 space-y-6">
            <Skeleton className="h-40 w-full" />
            <Skeleton className="h-60 w-full" />
          </div>
          <div className="space-y-6">
            <Skeleton className="h-48 w-full" />
            <Skeleton className="h-32 w-full" />
          </div>
        </div>
      </div>
    );
  }

  // Error state with retry
  if (error) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px] text-center space-y-4">
        <WifiOff className="h-16 w-16 text-red-500" />
        <h2 className="text-2xl font-bold text-slate-900 dark:text-white">
          {error}
        </h2>
        <p className="text-slate-500 dark:text-slate-400 max-w-md">
          {error.includes("connect")
            ? "Please check your internet connection and try again."
            : error.includes("Session")
              ? "Please login again to continue."
              : "Please try again later."}
        </p>
        <div className="flex gap-4">
          <Button
            onClick={handleBack}
            variant="outline"
            className="cursor-pointer"
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            Go Back
          </Button>
          <Button onClick={() => fetchProject()} className="cursor-pointer">
            <RefreshCw className="h-4 w-4 mr-2" />
            Retry
          </Button>
        </div>
      </div>
    );
  }

  // Project not found
  if (!project) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px] text-center">
        <Building2 className="h-16 w-16 text-slate-400 mb-4" />
        <h2 className="text-2xl font-bold text-slate-900 dark:text-white mb-2">
          Project Not Found
        </h2>
        <p className="text-slate-500 dark:text-slate-400 mb-6">
          The project you're looking for doesn't exist.
        </p>
        <Button onClick={handleBack} className="cursor-pointer">
          <ArrowLeft className="h-4 w-4 mr-2" />
          Go Back
        </Button>
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="space-y-6"
    >
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
        <div className="flex items-start gap-4">
          <Button
            variant="ghost"
            size="icon"
            onClick={handleBack}
            className="mt-1 cursor-pointer"
          >
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <div>
            <div className="flex items-center gap-3 flex-wrap">
              <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
                {project.project_name}
              </h1>
              <StatusBadge status={project.project_status} />
            </div>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-1 font-mono">
              {project.project_code}
            </p>
          </div>
        </div>
        <div className="flex gap-2 flex-shrink-0">
          <Button
            variant="outline"
            onClick={handleEdit}
            className="cursor-pointer"
          >
            <Pencil className="h-4 w-4 mr-2" />
            Edit
          </Button>
          <Button
            variant="destructive"
            onClick={() => setIsDeleteDialogOpen(true)}
            className="cursor-pointer"
          >
            <Trash2 className="h-4 w-4 mr-2" />
            Delete
          </Button>
        </div>
      </div>

      {/* Stats Overview */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-500">Budget</p>
                <p className="text-xl font-bold">
                  ₹{project.budget?.toLocaleString() || 0}
                </p>
              </div>
              <IndianRupee className="h-6 w-6 text-blue-500" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-500">Allocated</p>
                <p className="text-xl font-bold">
                  ₹{project.allocated_amount?.toLocaleString() || 0}
                </p>
              </div>
              <IndianRupee className="h-6 w-6 text-green-500" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-500">Progress</p>
                <p className="text-xl font-bold">
                  {project.progress_percentage || 0}%
                </p>
              </div>
              <TrendingUp className="h-6 w-6 text-indigo-500" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-500">Type</p>
                <p className="text-xl font-bold truncate">
                  {project.project_type || "N/A"}
                </p>
              </div>
              <Building2 className="h-6 w-6 text-purple-500" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Tabs */}
      <div className="border-b border-slate-200 dark:border-slate-700">
        <nav className="flex gap-8">
          <button
            onClick={() => setActiveTab("overview")}
            className={`py-2 px-1 text-sm font-medium border-b-2 transition-colors cursor-pointer ${
              activeTab === "overview"
                ? "border-red-600 text-red-600 dark:text-red-400 dark:border-red-400"
                : "border-transparent text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-300"
            }`}
          >
            Overview
          </button>
          <button
            onClick={() => setActiveTab("visits")}
            className={`py-2 px-1 text-sm font-medium border-b-2 transition-colors relative cursor-pointer ${
              activeTab === "visits"
                ? "border-red-600 text-red-600 dark:text-red-400 dark:border-red-400"
                : "border-transparent text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-300"
            }`}
          >
            Site Visits
            {Array.isArray(visits) && visits.length > 0 && (
              <span className="ml-2 bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400 text-xs font-medium px-2 py-0.5 rounded-full">
                {visits.length}
              </span>
            )}
          </button>
          <button
            onClick={() => setActiveTab("images")}
            className={`py-2 px-1 text-sm font-medium border-b-2 transition-colors relative cursor-pointer ${
              activeTab === "images"
                ? "border-red-600 text-red-600 dark:text-red-400 dark:border-red-400"
                : "border-transparent text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-300"
            }`}
          >
            Images
            {Array.isArray(images) && images.length > 0 && (
              <span className="ml-2 bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400 text-xs font-medium px-2 py-0.5 rounded-full">
                {images.length}
              </span>
            )}
          </button>
        </nav>
      </div>

      {/* Tab Content */}
      <div>
        {/* Overview Tab */}
        {activeTab === "overview" && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2 space-y-6">
                {/* Progress Section */}
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg flex items-center gap-2">
                      <TrendingUp className="h-5 w-5" />
                      Project Progress
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ProgressBar value={project.progress_percentage || 0} />
                  </CardContent>
                </Card>

                {/* Description */}
                {project.description && (
                  <Card>
                    <CardHeader>
                      <CardTitle className="text-lg flex items-center gap-2">
                        <FileText className="h-5 w-5" />
                        Description
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <p className="text-slate-600 dark:text-slate-300">
                        {project.description}
                      </p>
                    </CardContent>
                  </Card>
                )}

                {/* Location with Leaflet Map */}
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg flex items-center gap-2">
                      <MapPin className="h-5 w-5" />
                      Location
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-2">
                    <div className="grid grid-cols-2 gap-4">
                      <DetailRow
                        label="District"
                        value={getDistrictName(project.district_id)}
                      />
                      <DetailRow
                        label="Assembly"
                        value={getAssemblyName(project.assembly_id)}
                      />
                      <DetailRow
                        label="Block"
                        value={getBlockName(project.block_id)}
                      />
                      <DetailRow
                        label="Panchayat/Ward"
                        value={getPanchayatWardName(
                          project.panchayat_ward_id || "",
                        )}
                      />
                      <DetailRow
                        label="Polling Booth"
                        value={getPollingBoothName(
                          project.polling_booth_id || "",
                        )}
                      />
                      {project.village && (
                        <DetailRow label="Village" value={project.village} />
                      )}
                    </div>

                    {project.location_address && (
                      <div className="pt-3 mt-2 border-t border-slate-100 dark:border-slate-800">
                        <DetailRow
                          label="Address"
                          value={project.location_address}
                        />
                      </div>
                    )}

                    {(project.latitude || project.longitude) && (
                      <div className="pt-3 mt-2 border-t border-slate-100 dark:border-slate-800">
                        <div className="grid grid-cols-2 gap-4">
                          {project.latitude && (
                            <DetailRow
                              label="Latitude"
                              value={
                                typeof project.latitude === "number"
                                  ? project.latitude.toFixed(6)
                                  : project.latitude
                              }
                            />
                          )}
                          {project.longitude && (
                            <DetailRow
                              label="Longitude"
                              value={
                                typeof project.longitude === "number"
                                  ? project.longitude.toFixed(6)
                                  : project.longitude
                              }
                            />
                          )}
                        </div>

                        {project.latitude &&
                          project.longitude &&
                          isMapReady && (
                            <div className="mt-3 relative">
                              <div className="h-[250px] w-full rounded-md overflow-hidden border border-slate-200 dark:border-slate-700">
                                <MapContainer
                                  center={[project.latitude, project.longitude]}
                                  zoom={15}
                                  style={{ height: "100%", width: "100%" }}
                                  zoomControl={false}
                                  scrollWheelZoom={false}
                                  dragging={true}
                                >
                                  <TileLayer
                                    attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                                    url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                                  />
                                  <Marker
                                    position={[
                                      project.latitude,
                                      project.longitude,
                                    ]}
                                  >
                                    <Popup>
                                      <div className="font-medium">
                                        {project.project_name}
                                      </div>
                                      {project.location_address && (
                                        <div className="text-sm text-slate-600">
                                          {project.location_address}
                                        </div>
                                      )}
                                      <div className="text-xs text-slate-500 mt-1">
                                        {typeof project.latitude === "number"
                                          ? project.latitude.toFixed(6)
                                          : project.latitude}
                                        ,{" "}
                                        {typeof project.longitude === "number"
                                          ? project.longitude.toFixed(6)
                                          : project.longitude}
                                      </div>
                                    </Popup>
                                  </Marker>
                                </MapContainer>
                              </div>

                              <div className="flex gap-2 mt-2">
                                <Button
                                  variant="outline"
                                  size="sm"
                                  className="flex-1 cursor-pointer"
                                  onClick={() =>
                                    window.open(
                                      `https://www.google.com/maps?q=${project.latitude},${project.longitude}`,
                                      "_blank",
                                    )
                                  }
                                >
                                  <ExternalLink className="h-4 w-4 mr-2" />
                                  Open in Google Maps
                                </Button>
                                <Button
                                  variant="outline"
                                  size="sm"
                                  onClick={() =>
                                    window.open(
                                      `https://www.openstreetmap.org/?mlat=${project.latitude}&mlon=${project.longitude}&zoom=15`,
                                      "_blank",
                                    )
                                  }
                                  className="cursor-pointer"
                                >
                                  <Maximize2 className="h-4 w-4" />
                                </Button>
                              </div>
                            </div>
                          )}
                      </div>
                    )}
                  </CardContent>
                </Card>
              </div>

              {/* Right Column */}
              <div className="space-y-6">
                {/* Status Details */}
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg">Status Details</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <div className="flex items-center justify-between py-2 border-b border-slate-100 dark:border-slate-800">
                      <span className="text-sm text-slate-500">Status</span>
                      <StatusBadge status={project.project_status} />
                    </div>
                    <div className="flex items-center justify-between py-2 border-b border-slate-100 dark:border-slate-800">
                      <span className="text-sm text-slate-500">Start Date</span>
                      <span className="text-sm font-medium">
                        {project.start_date || "N/A"}
                      </span>
                    </div>
                    <div className="flex items-center justify-between py-2 border-b border-slate-100 dark:border-slate-800">
                      <span className="text-sm text-slate-500">
                        Expected Completion
                      </span>
                      <span className="text-sm font-medium">
                        {project.expected_completion || "N/A"}
                      </span>
                    </div>
                    <div className="flex items-center justify-between py-2">
                      <span className="text-sm text-slate-500">
                        Actual Completion
                      </span>
                      <span className="text-sm font-medium">
                        {project.actual_completion || "N/A"}
                      </span>
                    </div>
                  </CardContent>
                </Card>

                {/* Budget Details */}
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg flex items-center gap-2">
                      <IndianRupee className="h-5 w-5" />
                      Budget Details
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <div className="flex items-center justify-between py-2 border-b border-slate-100 dark:border-slate-800">
                      <span className="text-sm text-slate-500">
                        Total Budget
                      </span>
                      <span className="text-sm font-medium">
                        ₹{project.budget?.toLocaleString() || 0}
                      </span>
                    </div>
                    <div className="flex items-center justify-between py-2 border-b border-slate-100 dark:border-slate-800">
                      <span className="text-sm text-slate-500">
                        Allocated Amount
                      </span>
                      <span className="text-sm font-medium">
                        ₹{project.allocated_amount?.toLocaleString() || 0}
                      </span>
                    </div>
                    <div className="flex items-center justify-between py-2">
                      <span className="text-sm text-slate-500">Remaining</span>
                      <span className="text-sm font-medium">
                        ₹
                        {(project.budget || 0) -
                          (project.allocated_amount || 0)}
                      </span>
                    </div>
                  </CardContent>
                </Card>

                {/* Metadata */}
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg">Metadata</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-2 text-sm">
                    <div className="flex items-center justify-between py-2 border-b border-slate-100 dark:border-slate-800">
                      <span className="text-slate-500">Created</span>
                      <span>
                        {new Date(
                          project.created_at || "",
                        ).toLocaleDateString()}
                      </span>
                    </div>
                    <div className="flex items-center justify-between py-2 border-b border-slate-100 dark:border-slate-800">
                      <span className="text-slate-500">Last Updated</span>
                      <span>
                        {new Date(
                          project.updated_at || "",
                        ).toLocaleDateString()}
                      </span>
                    </div>
                    <div className="flex items-center justify-between py-2">
                      <span className="text-slate-500">Client ID</span>
                      <span className="font-mono text-xs truncate max-w-[150px]">
                        {project.client_id || "N/A"}
                      </span>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>
          </div>
        )}

        {/* Site Visits Tab */}
        {activeTab === "visits" && (
          <div className="space-y-6">
            <div className="flex justify-between items-center">
              <div>
                <h2 className="text-xl font-semibold">Site Visits</h2>
                <p className="text-sm text-slate-500">
                  Track all site visits for this project
                </p>
              </div>
              <Button
                onClick={() => setIsVisitDialogOpen(true)}
                className="cursor-pointer"
              >
                <Plus className="h-4 w-4 mr-2" />
                Schedule Visit
              </Button>
            </div>

            {!Array.isArray(visits) || visits.length === 0 ? (
              <Card>
                <CardContent className="flex flex-col items-center justify-center py-12">
                  <Calendar className="h-12 w-12 text-slate-400 mb-4" />
                  <p className="text-slate-500 text-center">
                    No site visits scheduled yet
                  </p>
                  <p className="text-sm text-slate-400 text-center mt-1">
                    Click "Schedule Visit" to add your first site visit
                  </p>
                </CardContent>
              </Card>
            ) : (
              <div className="space-y-4">
                {visits.map((visit) => (
                  <Card
                    key={visit.id}
                    className="hover:shadow-md transition-shadow"
                  >
                    <CardContent className="p-6">
                      <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4">
                        <div className="flex-1 space-y-2">
                          <div className="flex items-center gap-3 flex-wrap">
                            <h3 className="text-lg font-semibold">
                              {visit.visit_title}
                            </h3>
                            <StatusBadge status={visit.visit_status} />
                            {visit.visit_type && (
                              <Badge variant="outline">
                                {visit.visit_type}
                              </Badge>
                            )}
                          </div>
                          <p className="text-sm text-slate-500 flex items-center gap-2">
                            <Calendar className="h-4 w-4" />
                            {formatDate(visit.visit_date)}
                          </p>
                          {visit.description && (
                            <p className="text-sm text-slate-600 dark:text-slate-300 line-clamp-2">
                              {visit.description}
                            </p>
                          )}
                          <div className="flex items-center gap-4 text-sm text-slate-500">
                            <span>
                              Team: {visit.team_members?.length || 0} members
                            </span>
                            <span>•</span>
                            <span>
                              Checkpoints: {visit.checkpoints?.length || 0}
                            </span>
                          </div>
                        </div>
                        <Button
                          variant="outline"
                          onClick={() => handleViewVisit(visit.id)}
                          className="cursor-pointer"
                        >
                          <Eye className="h-4 w-4 mr-2" />
                          View Details
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Images Tab */}
        {activeTab === "images" && (
          <div className="space-y-6">
            <div className="flex justify-between items-center">
              <div>
                <h2 className="text-xl font-semibold">Project Images</h2>
                <p className="text-sm text-slate-500">
                  All images uploaded for this project
                </p>
              </div>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  onClick={() => setIsImageUploadModalOpen(true)}
                  className="cursor-pointer"
                >
                  <Upload className="h-4 w-4 mr-2" />
                  Upload Images
                </Button>
              </div>
            </div>

            {!Array.isArray(images) || images.length === 0 ? (
              <Card>
                <CardContent className="flex flex-col items-center justify-center py-12">
                  <ImageIcon className="h-12 w-12 text-slate-400 mb-4" />
                  <p className="text-slate-500 text-center">
                    No images uploaded yet
                  </p>
                  <p className="text-sm text-slate-400 text-center mt-1">
                    Click "Upload Images" to add project images
                  </p>
                </CardContent>
              </Card>
            ) : (
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                {images.map((image) => (
                  <Card
                    key={image.id}
                    className="overflow-hidden group relative"
                  >
                    <div className="aspect-square relative">
                      <img
                        src={image.image_url}
                        alt={image.caption || "Project image"}
                        className="w-full h-full object-cover"
                      />
                      {image.is_primary && (
                        <Badge className="absolute top-2 left-2 bg-blue-500 text-white">
                          Primary
                        </Badge>
                      )}
                      <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8 text-white hover:text-white hover:bg-white/20 cursor-pointer"
                          onClick={() => window.open(image.image_url, "_blank")}
                          title="View full image"
                        >
                          <ExternalLink className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                    {image.caption && (
                      <div className="p-2">
                        <p className="text-sm truncate">{image.caption}</p>
                      </div>
                    )}
                  </Card>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Image Upload Modal */}
      <ImageUploadModal
        isOpen={isImageUploadModalOpen}
        onClose={() => setIsImageUploadModalOpen(false)}
        projectId={projectId}
        onUploadComplete={handleImageUploadComplete}
      />

      {/* Edit Modal */}
      {project && (
        <EditProjectModal
          isOpen={isEditModalOpen}
          onClose={() => setIsEditModalOpen(false)}
          project={project}
          onUpdate={handleProjectUpdate}
        />
      )}

      {/* Create Visit Dialog */}
      <Dialog open={isVisitDialogOpen} onOpenChange={setIsVisitDialogOpen}>
        <DialogContent className="sm:max-w-[600px] max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Schedule Site Visit</DialogTitle>
            <DialogDescription>
              Fill in the details to schedule a site visit for this project.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="visit_title" className="cursor-pointer">
                  Visit Title *
                </Label>
                <Input
                  id="visit_title"
                  placeholder="e.g., Foundation Inspection"
                  value={visitForm.visit_title}
                  onChange={(e) =>
                    setVisitForm({ ...visitForm, visit_title: e.target.value })
                  }
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="visit_date" className="cursor-pointer">
                  Visit Date *
                </Label>
                <Input
                  id="visit_date"
                  type="date"
                  value={visitForm.visit_date}
                  onChange={(e) =>
                    setVisitForm({ ...visitForm, visit_date: e.target.value })
                  }
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="visit_type" className="cursor-pointer">
                  Visit Type
                </Label>
                <Select
                  value={visitForm.visit_type}
                  onValueChange={(value) =>
                    setVisitForm({ ...visitForm, visit_type: value ?? "" })
                  }
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Field" className="cursor-pointer">
                      Field
                    </SelectItem>
                    <SelectItem value="Office" className="cursor-pointer">
                      Office
                    </SelectItem>
                    <SelectItem value="Remote" className="cursor-pointer">
                      Remote
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="visit_status" className="cursor-pointer">
                  Status
                </Label>
                <Select
                  value={visitForm.visit_status}
                  onValueChange={(value) =>
                    setVisitForm({ ...visitForm, visit_status: value ?? "" })
                  }
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Planned" className="cursor-pointer">
                      Planned
                    </SelectItem>
                    <SelectItem value="In Progress" className="cursor-pointer">
                      In Progress
                    </SelectItem>
                    <SelectItem value="Completed" className="cursor-pointer">
                      Completed
                    </SelectItem>
                    <SelectItem value="Cancelled" className="cursor-pointer">
                      Cancelled
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="description" className="cursor-pointer">
                Description
              </Label>
              <Textarea
                id="description"
                placeholder="Describe the purpose of this visit"
                value={visitForm.description}
                onChange={(e) =>
                  setVisitForm({ ...visitForm, description: e.target.value })
                }
                rows={2}
              />
            </div>

            {/* Team Members Section */}
            <div className="space-y-2">
              <Label className="cursor-pointer">Team Members</Label>
              <div className="flex items-center gap-2">
                <div className="flex-1">
                  <Select
                    value={newTeamMember.member_type || "internal"}
                    onValueChange={(value) =>
                      setNewTeamMember({
                        ...newTeamMember,
                        member_type: value ?? "",
                        user_id: "",
                        visitor_name: "",
                      })
                    }
                  >
                    <SelectTrigger className="w-[120px]">
                      <SelectValue placeholder="Type" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="internal" className="cursor-pointer">
                        Internal
                      </SelectItem>
                      <SelectItem value="external" className="cursor-pointer">
                        External
                      </SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {newTeamMember.member_type === "internal" ? (
                  <div className="flex-1 relative">
                    <Select
                      value={newTeamMember.user_id || ""}
                      onValueChange={(value) =>
                        setNewTeamMember({
                          ...newTeamMember,
                          user_id: value ?? "",
                        })
                      }
                    >
                      <SelectTrigger className="w-full">
                        <SelectValue placeholder="Select a user..." />
                      </SelectTrigger>
                      <SelectContent>
                        <div className="p-2 border-b">
                          <div className="flex items-center gap-2">
                            <Search className="h-4 w-4 text-slate-400" />
                            <Input
                              placeholder="Search users..."
                              value={userSearchTerm}
                              onChange={(e) => {
                                setUserSearchTerm(e.target.value);
                                fetchClientUsers(e.target.value);
                              }}
                              className="border-0 p-0 focus:ring-0"
                              onClick={(e) => e.stopPropagation()}
                            />
                          </div>
                        </div>
                        {loadingUsers ? (
                          <div className="p-4 text-center text-sm text-slate-500">
                            <Loader2 className="h-4 w-4 animate-spin mx-auto" />
                            Loading users...
                          </div>
                        ) : availableUsers.length === 0 ? (
                          <div className="p-4 text-center text-sm text-slate-500">
                            No users found
                          </div>
                        ) : (
                          availableUsers.map((user) => (
                            <SelectItem
                              key={user.id}
                              value={user.id}
                              className="cursor-pointer"
                            >
                              <div className="flex flex-col">
                                <span className="font-medium">
                                  {user.full_name}
                                </span>
                                <span className="text-xs text-slate-400">
                                  {user.email}
                                </span>
                                {user.designation && (
                                  <span className="text-xs text-slate-500">
                                    {user.designation}
                                  </span>
                                )}
                              </div>
                            </SelectItem>
                          ))
                        )}
                      </SelectContent>
                    </Select>
                  </div>
                ) : (
                  <Input
                    placeholder="Enter visitor name"
                    value={newTeamMember.visitor_name || ""}
                    onChange={(e) =>
                      setNewTeamMember({
                        ...newTeamMember,
                        visitor_name: e.target.value,
                      })
                    }
                    className="flex-1"
                  />
                )}

                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    const hasValue =
                      newTeamMember.member_type === "internal"
                        ? newTeamMember.user_id
                        : newTeamMember.visitor_name;
                    if (hasValue) {
                      if (newTeamMember.member_type === "internal") {
                        const selectedUser = availableUsers.find(
                          (u) => u.id === newTeamMember.user_id,
                        );
                        setTeamMembers([
                          ...teamMembers,
                          {
                            ...newTeamMember,
                            user_details: selectedUser
                              ? {
                                  id: selectedUser.id,
                                  full_name: selectedUser.full_name,
                                  email: selectedUser.email,
                                  phone: selectedUser.phone,
                                  designation: selectedUser.designation,
                                }
                              : undefined,
                          },
                        ]);
                      } else {
                        setTeamMembers([...teamMembers, { ...newTeamMember }]);
                      }
                      setNewTeamMember({
                        member_type: "internal",
                        role: "",
                        is_lead: false,
                        user_id: "",
                        visitor_name: "",
                      });
                    }
                  }}
                  className="cursor-pointer"
                >
                  <Plus className="h-4 w-4" />
                </Button>
              </div>
              {teamMembers.length > 0 && (
                <div className="flex flex-wrap gap-2 mt-2">
                  {teamMembers.map((member, index) => (
                    <Badge
                      key={index}
                      variant="secondary"
                      className="flex items-center gap-1"
                    >
                      {member.member_type === "internal"
                        ? member.user_details?.full_name ||
                          member.user_id ||
                          "Internal User"
                        : member.visitor_name || "External"}
                      {member.is_lead && (
                        <span className="text-xs text-blue-500 ml-1">
                          (Lead)
                        </span>
                      )}
                      {member.role && (
                        <span className="text-xs text-slate-400 ml-1">
                          - {member.role}
                        </span>
                      )}
                      <button
                        onClick={() => {
                          setTeamMembers(
                            teamMembers.filter((_, i) => i !== index),
                          );
                        }}
                        className="ml-1 hover:text-red-500 cursor-pointer"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </Badge>
                  ))}
                </div>
              )}
            </div>

            {/* Checkpoints Section */}
            <div className="space-y-2">
              <Label className="cursor-pointer">Checkpoints</Label>
              <div className="flex items-center gap-2">
                <Input
                  placeholder="Add checkpoint name"
                  value={newCheckpoint.checkpoint_name}
                  onChange={(e) =>
                    setNewCheckpoint({
                      ...newCheckpoint,
                      checkpoint_name: e.target.value,
                    })
                  }
                  className="flex-1"
                />
                <Select
                  value={newCheckpoint.checkpoint_status || "Pending"}
                  onValueChange={(value) =>
                    setNewCheckpoint({
                      ...newCheckpoint,
                      checkpoint_status: value ?? "",
                    })
                  }
                >
                  <SelectTrigger className="w-[130px]">
                    <SelectValue placeholder="Status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Pending" className="cursor-pointer">
                      Pending
                    </SelectItem>
                    <SelectItem value="In Progress" className="cursor-pointer">
                      In Progress
                    </SelectItem>
                    <SelectItem value="Completed" className="cursor-pointer">
                      Completed
                    </SelectItem>
                    <SelectItem value="Failed" className="cursor-pointer">
                      Failed
                    </SelectItem>
                    <SelectItem value="Skipped" className="cursor-pointer">
                      Skipped
                    </SelectItem>
                  </SelectContent>
                </Select>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    if (newCheckpoint.checkpoint_name) {
                      setCheckpoints([...checkpoints, { ...newCheckpoint }]);
                      setNewCheckpoint({
                        checkpoint_name: "",
                        checkpoint_type: "",
                        location: "",
                        description: "",
                        checkpoint_status: "Pending",
                      });
                    }
                  }}
                  className="cursor-pointer"
                >
                  <Plus className="h-4 w-4" />
                </Button>
              </div>
              {checkpoints.length > 0 && (
                <div className="flex flex-wrap gap-2 mt-2">
                  {checkpoints.map((checkpoint, index) => (
                    <Badge
                      key={index}
                      variant="outline"
                      className="flex items-center gap-1"
                    >
                      {checkpoint.checkpoint_name}
                      {checkpoint.checkpoint_status &&
                        checkpoint.checkpoint_status !== "Pending" && (
                          <span
                            className={`text-xs ml-1 ${
                              checkpoint.checkpoint_status === "Completed"
                                ? "text-green-500"
                                : checkpoint.checkpoint_status === "Failed"
                                  ? "text-red-500"
                                  : "text-yellow-500"
                            }`}
                          >
                            ({checkpoint.checkpoint_status})
                          </span>
                        )}
                      <button
                        onClick={() => {
                          setCheckpoints(
                            checkpoints.filter((_, i) => i !== index),
                          );
                        }}
                        className="ml-1 hover:text-red-500 cursor-pointer"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </Badge>
                  ))}
                </div>
              )}
            </div>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={closeVisitDialog}
              className="cursor-pointer"
            >
              Cancel
            </Button>
            <Button
              onClick={handleCreateVisit}
              disabled={submitting}
              className="cursor-pointer"
            >
              {submitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Schedule Visit
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* View Visit Dialog */}
      <Dialog
        open={isVisitViewDialogOpen}
        onOpenChange={setIsVisitViewDialogOpen}
      >
        <DialogContent className="sm:max-w-[650px] max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{selectedVisit?.visit_title}</DialogTitle>
            <DialogDescription className="flex items-center gap-2 flex-wrap">
              <Calendar className="h-4 w-4" />
              {selectedVisit && formatDate(selectedVisit.visit_date)}
              <StatusBadge status={selectedVisit?.visit_status} />
              {selectedVisit?.visit_type && (
                <Badge variant="outline">{selectedVisit.visit_type}</Badge>
              )}
            </DialogDescription>
          </DialogHeader>
          {selectedVisit && (
            <div className="space-y-4 py-4">
              {selectedVisit.description && (
                <div>
                  <p className="text-sm text-slate-500">Description</p>
                  <p className="text-sm mt-1">{selectedVisit.description}</p>
                </div>
              )}
              {selectedVisit.findings && (
                <div>
                  <p className="text-sm text-slate-500">Findings</p>
                  <p className="text-sm mt-1">{selectedVisit.findings}</p>
                </div>
              )}
              {selectedVisit.recommendations && (
                <div>
                  <p className="text-sm text-slate-500">Recommendations</p>
                  <p className="text-sm mt-1">
                    {selectedVisit.recommendations}
                  </p>
                </div>
              )}
              <div className="border-t border-slate-200 dark:border-slate-700 pt-4" />

              {/* Team Members */}
              <div>
                <div className="flex items-center justify-between">
                  <p className="text-sm text-slate-500">Team Members</p>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setIsTeamMemberDialogOpen(true)}
                    className="cursor-pointer"
                  >
                    <UserPlus className="h-4 w-4 mr-2" />
                    Add Member
                  </Button>
                </div>
                <div className="mt-2 space-y-2">
                  {!selectedVisit.team_members ||
                  selectedVisit.team_members.length === 0 ? (
                    <p className="text-sm text-slate-400">
                      No team members added
                    </p>
                  ) : (
                    selectedVisit.team_members.map((member, index) => {
                      let displayName = "Unknown";
                      let displayRole = "";

                      if (
                        member.member_type === "internal" &&
                        member.user_details
                      ) {
                        displayName =
                          member.user_details.full_name ||
                          member.user_id ||
                          "Internal User";
                        displayRole =
                          member.user_details.designation || member.role || "";
                      } else if (member.member_type === "external") {
                        displayName = member.visitor_name || "External Visitor";
                        displayRole =
                          member.visitor_designation || member.role || "";
                      } else if (member.user_id) {
                        displayName = member.user_id;
                      }

                      if (
                        displayName === "Unknown" ||
                        displayName === "External Visitor"
                      ) {
                        displayName =
                          member.visitor_name ||
                          member.user_id ||
                          "Team Member";
                      }

                      return (
                        <div
                          key={member.id || index}
                          className="flex items-center justify-between text-sm p-2 bg-slate-50 dark:bg-slate-800 rounded-md"
                        >
                          <div>
                            <span className="font-medium">{displayName}</span>
                            {member.is_lead && (
                              <Badge
                                variant="secondary"
                                className="ml-2 text-xs"
                              >
                                Lead
                              </Badge>
                            )}
                            {displayRole && (
                              <span className="text-slate-500 ml-2">
                                {displayRole}
                              </span>
                            )}
                          </div>
                          <span className="text-xs text-slate-400">
                            {member.member_type === "internal"
                              ? "Internal"
                              : "External"}
                          </span>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>

              <div className="border-t border-slate-200 dark:border-slate-700 pt-4" />

              {/* Checkpoints */}
              <div>
                <div className="flex items-center justify-between">
                  <p className="text-sm text-slate-500">Checkpoints</p>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setIsCheckpointDialogOpen(true)}
                    className="cursor-pointer"
                  >
                    <ListChecks className="h-4 w-4 mr-2" />
                    Add Checkpoint
                  </Button>
                </div>
                <div className="mt-2 space-y-2">
                  {!selectedVisit.checkpoints ||
                  selectedVisit.checkpoints.length === 0 ? (
                    <p className="text-sm text-slate-400">
                      No checkpoints added
                    </p>
                  ) : (
                    selectedVisit.checkpoints.map((checkpoint, index) => {
                      return (
                        <div
                          key={checkpoint.id || index}
                          className="flex items-center justify-between text-sm p-3 bg-slate-50 dark:bg-slate-800 rounded-md"
                        >
                          <div className="flex-1">
                            <div className="flex items-center gap-2 flex-wrap">
                              <span className="font-medium">
                                {checkpoint.checkpoint_name || "Unnamed"}
                              </span>
                              <StatusBadge
                                status={checkpoint.checkpoint_status}
                              />
                              {checkpoint.location && (
                                <span className="text-slate-500 text-xs">
                                  📍 {checkpoint.location}
                                </span>
                              )}
                            </div>
                            {checkpoint.remarks && (
                              <p className="text-xs text-slate-400 mt-1">
                                Remarks: {checkpoint.remarks}
                              </p>
                            )}
                            {checkpoint.completed_at && (
                              <p className="text-xs text-green-500 mt-1">
                                Completed: {formatDate(checkpoint.completed_at)}
                              </p>
                            )}
                          </div>

                          <div className="flex items-center gap-1 ml-4">
                            {checkpoint.checkpoint_status !== "Completed" && (
                              <Button
                                variant="ghost"
                                size="sm"
                                className="h-7 px-2 text-green-600 hover:text-green-700 hover:bg-green-50 cursor-pointer"
                                onClick={() => {
                                  const remarks = prompt(
                                    "Enter remarks for completing this checkpoint (optional):",
                                  );
                                  handleUpdateCheckpointStatus(
                                    checkpoint.id!,
                                    "Completed",
                                    remarks || undefined,
                                  );
                                }}
                                title="Mark as Completed"
                              >
                                <Check className="h-4 w-4" />
                              </Button>
                            )}
                            {checkpoint.checkpoint_status !== "Failed" &&
                              checkpoint.checkpoint_status !== "Completed" && (
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  className="h-7 px-2 text-red-600 hover:text-red-700 hover:bg-red-50 cursor-pointer"
                                  onClick={() => {
                                    const remarks = prompt(
                                      "Enter reason for failing this checkpoint:",
                                    );
                                    if (remarks !== null) {
                                      handleUpdateCheckpointStatus(
                                        checkpoint.id!,
                                        "Failed",
                                        remarks || "Failed",
                                      );
                                    }
                                  }}
                                  title="Mark as Failed"
                                >
                                  <XCircle className="h-4 w-4" />
                                </Button>
                              )}
                            {checkpoint.checkpoint_status === "Pending" && (
                              <Button
                                variant="ghost"
                                size="sm"
                                className="h-7 px-2 text-yellow-600 hover:text-yellow-700 hover:bg-yellow-50 cursor-pointer"
                                onClick={() => {
                                  handleUpdateCheckpointStatus(
                                    checkpoint.id!,
                                    "In Progress",
                                    "Started working on this checkpoint",
                                  );
                                }}
                                title="Start Progress"
                              >
                                <Clock className="h-4 w-4" />
                              </Button>
                            )}
                            {checkpoint.checkpoint_status !== "Skipped" &&
                              checkpoint.checkpoint_status !== "Completed" && (
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  className="h-7 px-2 text-gray-600 hover:text-gray-700 hover:bg-gray-50 cursor-pointer"
                                  onClick={() => {
                                    const remarks = prompt(
                                      "Enter reason for skipping this checkpoint:",
                                    );
                                    if (remarks !== null) {
                                      handleUpdateCheckpointStatus(
                                        checkpoint.id!,
                                        "Skipped",
                                        remarks || "Skipped",
                                      );
                                    }
                                  }}
                                  title="Skip"
                                >
                                  <X className="h-4 w-4" />
                                </Button>
                              )}
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>
            </div>
          )}
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setIsVisitViewDialogOpen(false)}
              className="cursor-pointer"
            >
              Close
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Add Checkpoint Dialog */}
      <Dialog
        open={isCheckpointDialogOpen}
        onOpenChange={setIsCheckpointDialogOpen}
      >
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>Add Checkpoint</DialogTitle>
            <DialogDescription>
              Add a checkpoint or milestone for this visit.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label className="cursor-pointer">Checkpoint Name *</Label>
              <Input
                placeholder="Enter checkpoint name"
                value={newCheckpoint.checkpoint_name}
                onChange={(e) =>
                  setNewCheckpoint({
                    ...newCheckpoint,
                    checkpoint_name: e.target.value,
                  })
                }
              />
            </div>
            <div className="space-y-2">
              <Label className="cursor-pointer">Checkpoint Type</Label>
              <Input
                placeholder="e.g., Safety, Quality, Timeline"
                value={newCheckpoint.checkpoint_type || ""}
                onChange={(e) =>
                  setNewCheckpoint({
                    ...newCheckpoint,
                    checkpoint_type: e.target.value,
                  })
                }
              />
            </div>
            <div className="space-y-2">
              <Label className="cursor-pointer">Location</Label>
              <Input
                placeholder="Enter location"
                value={newCheckpoint.location || ""}
                onChange={(e) =>
                  setNewCheckpoint({
                    ...newCheckpoint,
                    location: e.target.value,
                  })
                }
              />
            </div>
            <div className="space-y-2">
              <Label className="cursor-pointer">Description</Label>
              <Textarea
                placeholder="Enter checkpoint description"
                value={newCheckpoint.description || ""}
                onChange={(e) =>
                  setNewCheckpoint({
                    ...newCheckpoint,
                    description: e.target.value,
                  })
                }
                rows={2}
              />
            </div>
            <div className="space-y-2">
              <Label className="cursor-pointer">Status</Label>
              <Select
                value={newCheckpoint.checkpoint_status || "Pending"}
                onValueChange={(value) =>
                  setNewCheckpoint({
                    ...newCheckpoint,
                    checkpoint_status: value ?? "",
                  })
                }
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Pending" className="cursor-pointer">
                    Pending
                  </SelectItem>
                  <SelectItem value="In Progress" className="cursor-pointer">
                    In Progress
                  </SelectItem>
                  <SelectItem value="Completed" className="cursor-pointer">
                    Completed
                  </SelectItem>
                  <SelectItem value="Failed" className="cursor-pointer">
                    Failed
                  </SelectItem>
                  <SelectItem value="Skipped" className="cursor-pointer">
                    Skipped
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setIsCheckpointDialogOpen(false)}
              className="cursor-pointer"
            >
              Cancel
            </Button>
            <Button onClick={handleAddCheckpoint} className="cursor-pointer">
              <ListChecks className="h-4 w-4 mr-2" />
              Add Checkpoint
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Add Team Member Dialog */}
      <Dialog
        open={isTeamMemberDialogOpen}
        onOpenChange={setIsTeamMemberDialogOpen}
      >
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>Add Team Member</DialogTitle>
            <DialogDescription>
              Add an internal or external team member to this visit.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label className="cursor-pointer">Member Type</Label>
              <Select
                value={newTeamMember.member_type || "internal"}
                onValueChange={(value) =>
                  setNewTeamMember({
                    ...newTeamMember,
                    member_type: value ?? "",
                  })
                }
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="internal" className="cursor-pointer">
                    Internal
                  </SelectItem>
                  <SelectItem value="external" className="cursor-pointer">
                    External
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>
            {newTeamMember.member_type === "internal" ? (
              <div className="space-y-2">
                <Label className="cursor-pointer">User ID</Label>
                <Input
                  placeholder="Enter user ID"
                  value={newTeamMember.user_id || ""}
                  onChange={(e) =>
                    setNewTeamMember({
                      ...newTeamMember,
                      user_id: e.target.value,
                    })
                  }
                />
              </div>
            ) : (
              <>
                <div className="space-y-2">
                  <Label className="cursor-pointer">Name *</Label>
                  <Input
                    placeholder="Enter name"
                    value={newTeamMember.visitor_name || ""}
                    onChange={(e) =>
                      setNewTeamMember({
                        ...newTeamMember,
                        visitor_name: e.target.value,
                      })
                    }
                  />
                </div>
                <div className="space-y-2">
                  <Label className="cursor-pointer">Email</Label>
                  <Input
                    placeholder="Enter email"
                    value={newTeamMember.visitor_email || ""}
                    onChange={(e) =>
                      setNewTeamMember({
                        ...newTeamMember,
                        visitor_email: e.target.value,
                      })
                    }
                  />
                </div>
                <div className="space-y-2">
                  <Label className="cursor-pointer">Phone</Label>
                  <Input
                    placeholder="Enter phone"
                    value={newTeamMember.visitor_phone || ""}
                    onChange={(e) =>
                      setNewTeamMember({
                        ...newTeamMember,
                        visitor_phone: e.target.value,
                      })
                    }
                  />
                </div>
                <div className="space-y-2">
                  <Label className="cursor-pointer">Designation</Label>
                  <Input
                    placeholder="Enter designation"
                    value={newTeamMember.visitor_designation || ""}
                    onChange={(e) =>
                      setNewTeamMember({
                        ...newTeamMember,
                        visitor_designation: e.target.value,
                      })
                    }
                  />
                </div>
                <div className="space-y-2">
                  <Label className="cursor-pointer">Department</Label>
                  <Input
                    placeholder="Enter department"
                    value={newTeamMember.visitor_department || ""}
                    onChange={(e) =>
                      setNewTeamMember({
                        ...newTeamMember,
                        visitor_department: e.target.value,
                      })
                    }
                  />
                </div>
                <div className="space-y-2">
                  <Label className="cursor-pointer">Organization</Label>
                  <Input
                    placeholder="Enter organization"
                    value={newTeamMember.visitor_organization || ""}
                    onChange={(e) =>
                      setNewTeamMember({
                        ...newTeamMember,
                        visitor_organization: e.target.value,
                      })
                    }
                  />
                </div>
              </>
            )}
            <div className="space-y-2">
              <Label className="cursor-pointer">Role</Label>
              <Input
                placeholder="Enter role (e.g., Lead Inspector)"
                value={newTeamMember.role || ""}
                onChange={(e) =>
                  setNewTeamMember({ ...newTeamMember, role: e.target.value })
                }
              />
            </div>
            <div className="flex items-center space-x-2">
              <input
                type="checkbox"
                id="is_lead"
                checked={newTeamMember.is_lead || false}
                onChange={(e) =>
                  setNewTeamMember({
                    ...newTeamMember,
                    is_lead: e.target.checked,
                  })
                }
                className="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500 cursor-pointer"
              />
              <Label htmlFor="is_lead" className="text-sm cursor-pointer">
                Team Lead
              </Label>
            </div>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setIsTeamMemberDialogOpen(false)}
              className="cursor-pointer"
            >
              Cancel
            </Button>
            <Button onClick={handleAddTeamMember} className="cursor-pointer">
              <UserPlus className="h-4 w-4 mr-2" />
              Add Member
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Dialog */}
      <Dialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete Project</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete this project? This action cannot
              be undone.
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
              disabled={deleting}
              className="cursor-pointer"
            >
              {deleting ? "Deleting..." : "Delete"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </motion.div>
  );
}