"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { useRouter } from "next/navigation";
import { useMapEvents } from "react-leaflet";
import dynamic from "next/dynamic";
import {
  Plus,
  Pencil,
  Trash2,
  Search,
  RefreshCw,
  ChevronLeft,
  ChevronRight,
  Eye,
  TrendingUp,
  Building2,
  AlertCircle,
  CheckCircle,
  Clock,
  X,
  Upload,
  Image as ImageIcon,
  Loader2,
  MapPin,
  Crosshair,
  Users,
  Briefcase,
  WifiOff,
  Building,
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
import {
  developmentProjectsAPI,
  flatHierarchyAPI,
  apiClient,
  clientsAPI,
} from "@/app/services/api";
import type {
  DevelopmentProject,
  ProjectStats,
  FlatHierarchyItem,
} from "@/app/services/api";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

import "leaflet/dist/leaflet.css";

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

interface Client {
  id: string;
  client_code: string;
  client_name: string;
  party?: string;
  email: string;
  phone?: string;
  is_mp: boolean;
  is_mla: boolean;
  is_minister: boolean;
  is_party_president: boolean;
  constituency?: string;
  state?: string;
  district?: string;
  is_active: boolean;
}

interface ClientRoleResponse {
  client_id: string;
  client_name: string;
  client_code: string;
  is_mp: boolean;
  is_mla: boolean;
  is_minister: boolean;
  is_party_president: boolean;
  constituency?: string;
  party?: string;
  state?: string;
  district?: string;
  role: "MLA" | "MP" | "MLA_MINISTER" | "MP_MINISTER" | "PRESIDENT" | "OTHER";
  tabs: string[];
  hierarchy_levels: string[];
  available_project_types?: string[];
  default_project_type?: string;
}

const clientRoleAPI = {
  getMyRole: async (): Promise<ClientRoleResponse> => {
    try {
      const token = localStorage.getItem("access_token");
      if (!token) {
        throw new Error("No authentication token found. Please log in.");
      }
      const response = await apiClient.get("/api/client-role/me");
      return response.data;
    } catch (error: any) {
      if (error.response?.status === 401) {
        localStorage.removeItem("access_token");
        window.location.href = "/login";
        throw new Error("Session expired. Please log in again.");
      }
      throw error;
    }
  },
  getClientRole: async (clientId: string): Promise<ClientRoleResponse> => {
    try {
      const token = localStorage.getItem("access_token");
      if (!token) {
        throw new Error("No authentication token found. Please log in.");
      }
      const response = await apiClient.get(`/api/client-role/${clientId}`);
      return response.data;
    } catch (error: any) {
      if (error.response?.status === 401) {
        localStorage.removeItem("access_token");
        window.location.href = "/login";
        throw new Error("Session expired. Please log in again.");
      }
      throw error;
    }
  },
};

const getProjectTypesForRole = (role: string): string[] => {
  const roleProjectTypes: Record<string, string[]> = {
    MLA: ["Assembly Project"],
    MLA_MINISTER: ["State Project", "Assembly Project"],
    MP: ["Parliament Project"],
    MP_MINISTER: ["Country Project", "Parliament Project"],
    PRESIDENT: ["Party Project"],
    OTHER: ["General Project"],
  };
  return roleProjectTypes[role] || ["General Project"];
};

const getDefaultProjectTypeForRole = (role: string): string => {
  const roleDefault: Record<string, string> = {
    MLA: "Assembly Project",
    MLA_MINISTER: "Assembly Project",
    MP: "Parliament Project",
    MP_MINISTER: "Parliament Project",
    PRESIDENT: "Party Project",
    OTHER: "General Project",
  };
  return roleDefault[role] || "General Project";
};

const PROJECT_CATEGORIES = [
  "Infrastructure",
  "Water Supply",
  "Health",
  "Education",
  "Road Construction",
  "Housing",
  "Sanitation",
  "Others",
];

const TAB_TO_PROJECT_TYPES: Record<string, string[]> = {
  "All Projects": [],
  "State Projects": ["State Project"],
  "Assembly Projects": ["Assembly Project"],
  "Parliament Projects": ["Parliament Project"],
  "Country Projects": ["Country Project"],
  "Party Projects": ["Party Project"],
  "General Projects": ["General Project"],
};

const StatsSkeleton = () => {
  return (
    <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
      {[...Array(5)].map((_, i) => (
        <Card key={i} className="border-0 shadow-sm">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <div className="h-4 w-20 bg-slate-200 dark:bg-slate-700 rounded animate-pulse" />
                <div className="h-8 w-16 bg-slate-200 dark:bg-slate-700 rounded mt-1 animate-pulse" />
              </div>
              <div className="h-8 w-8 bg-slate-200 dark:bg-slate-700 rounded animate-pulse" />
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
};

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
              className="h-4 w-20 bg-slate-200 dark:bg-slate-700 rounded"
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
              className="h-4 w-20 bg-slate-200 dark:bg-slate-700 rounded"
            />
          </TableCell>
          <TableCell>
            <motion.div
              animate={{ opacity: [0.5, 1, 0.5] }}
              transition={{ duration: 1.5, repeat: Infinity, delay: 0.4 }}
              className="h-4 w-20 bg-slate-200 dark:bg-slate-700 rounded"
            />
          </TableCell>
          <TableCell>
            <motion.div
              animate={{ opacity: [0.5, 1, 0.5] }}
              transition={{ duration: 1.5, repeat: Infinity, delay: 0.5 }}
              className="h-4 w-24 bg-slate-200 dark:bg-slate-700 rounded"
            />
          </TableCell>
          <TableCell>
            <motion.div
              animate={{ opacity: [0.5, 1, 0.5] }}
              transition={{ duration: 1.5, repeat: Infinity, delay: 0.6 }}
              className="h-4 w-16 bg-slate-200 dark:bg-slate-700 rounded text-right ml-auto"
            />
          </TableCell>
          <TableCell>
            <motion.div
              animate={{ opacity: [0.5, 1, 0.5] }}
              transition={{ duration: 1.5, repeat: Infinity, delay: 0.7 }}
              className="h-4 w-20 bg-slate-200 dark:bg-slate-700 rounded mx-auto"
            />
          </TableCell>
          <TableCell>
            <motion.div
              animate={{ opacity: [0.5, 1, 0.5] }}
              transition={{ duration: 1.5, repeat: Infinity, delay: 0.8 }}
              className="h-5 w-16 bg-slate-200 dark:bg-slate-700 rounded-full"
            />
          </TableCell>
          <TableCell>
            <motion.div
              animate={{ opacity: [0.5, 1, 0.5] }}
              transition={{ duration: 1.5, repeat: Infinity, delay: 0.9 }}
              className="h-5 w-16 bg-slate-200 dark:bg-slate-700 rounded-full"
            />
          </TableCell>
          <TableCell className="text-right">
            <div className="flex justify-end gap-1">
              {[1, 2, 3].map((i) => (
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

const FundSourceBadge = ({ source }: { source?: string }) => {
  const sourceMap: Record<string, { label: string; className: string }> = {
    "MLA-LAD": {
      label: "MLA-LAD",
      className:
        "bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-400",
    },
    "MP-LAD": {
      label: "MP-LAD",
      className:
        "bg-indigo-100 text-indigo-800 dark:bg-indigo-900/30 dark:text-indigo-400",
    },
    General: {
      label: "General",
      className:
        "bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-400",
    },
    State: {
      label: "State",
      className:
        "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400",
    },
    Central: {
      label: "Central",
      className:
        "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400",
    },
    Other: {
      label: "Other",
      className:
        "bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-400",
    },
  };

  const sourceInfo = sourceMap[source || "General"] || sourceMap.General;

  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${sourceInfo.className}`}
    >
      {sourceInfo.label}
    </span>
  );
};

const RoleBadge = ({ role }: { role?: string }) => {
  const roleMap: Record<
    string,
    { label: string; className: string; icon: any }
  > = {
    MLA: {
      label: "MLA",
      className:
        "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400",
      icon: Users,
    },
    MP: {
      label: "MP",
      className:
        "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400",
      icon: Users,
    },
    MLA_MINISTER: {
      label: "MLA + Minister",
      className:
        "bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-400",
      icon: Briefcase,
    },
    MP_MINISTER: {
      label: "MP + Minister",
      className:
        "bg-indigo-100 text-indigo-800 dark:bg-indigo-900/30 dark:text-indigo-400",
      icon: Briefcase,
    },
    PRESIDENT: {
      label: "Party President",
      className:
        "bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-400",
      icon: Users,
    },
    OTHER: {
      label: "Other",
      className:
        "bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-400",
      icon: Users,
    },
  };

  const roleInfo = roleMap[role || "OTHER"] || roleMap.OTHER;
  const Icon = roleInfo.icon;

  return (
    <span
      className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium ${roleInfo.className}`}
    >
      <Icon className="h-3 w-3" />
      {roleInfo.label}
    </span>
  );
};

const ProgressBar = ({
  value,
  className = "",
}: {
  value: number;
  className?: string;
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
    <div
      className={`w-full h-2 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden ${className}`}
    >
      <div
        className={`h-full ${color} rounded-full transition-all duration-500 ease-in-out`}
        style={{ width: `${percentage}%` }}
      />
    </div>
  );
};

interface ImageItem {
  id: string;
  image_url: string;
  caption: string;
  is_primary: boolean;
  file: File;
}

const ImageUploadSection = ({
  images,
  onAddImage,
  onRemoveImage,
  onSetPrimary,
  onUpdateCaption,
}: {
  images: ImageItem[];
  onAddImage: (image: ImageItem) => void;
  onRemoveImage: (id: string) => void;
  onSetPrimary: (id: string) => void;
  onUpdateCaption: (id: string, caption: string) => void;
}) => {
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;

    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      const reader = new FileReader();
      reader.onload = (event) => {
        const imageUrl = event.target?.result as string;
        onAddImage({
          id: `img_${Date.now()}_${i}`,
          image_url: imageUrl,
          caption: file.name,
          is_primary: images.length === 0 && i === 0,
          file: file,
        });
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <Label className="cursor-pointer">Project Images</Label>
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
            className="cursor-pointer"
          >
            <Upload className="h-4 w-4 mr-2" />
            Add Images
          </Button>
        </div>
      </div>

      {images.length === 0 ? (
        <div className="border-2 border-dashed border-slate-200 dark:border-slate-700 rounded-lg p-8 text-center">
          <ImageIcon className="h-12 w-12 text-slate-400 mx-auto mb-3" />
          <p className="text-sm text-slate-500">No images added</p>
          <p className="text-xs text-slate-400 mt-1">
            Click "Add Images" to upload
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
          {images.map((image) => (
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
                className="w-full h-32 object-cover"
              />
              <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8 text-white hover:text-white hover:bg-white/20 cursor-pointer"
                  onClick={() => onSetPrimary(image.id)}
                  title="Set as primary"
                >
                  <CheckCircle className="h-4 w-4" />
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8 text-red-400 hover:text-red-300 hover:bg-red-500/20 cursor-pointer"
                  onClick={() => onRemoveImage(image.id)}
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
                  onChange={(e) => onUpdateCaption(image.id, e.target.value)}
                  placeholder="Add caption..."
                  className="h-7 text-xs"
                />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

const MapClickHandler = ({ onMapClick }: { onMapClick: (e: any) => void }) => {
  useMapEvents({
    click: (e) => {
      onMapClick(e);
    },
  });
  return null;
};

// ============================================================
// ENHANCED LOCATION PICKER WITH AUTO-SUGGESTIONS & AUTO-CENTER
// ============================================================

interface LocationPickerProps {
  latitude: number | undefined;
  longitude: number | undefined;
  onLocationChange: (lat: number, lng: number) => void;
  onAddressChange?: (address: string) => void;
}

const LocationPicker = ({
  latitude,
  longitude,
  onLocationChange,
  onAddressChange,
}: LocationPickerProps) => {
  const [isMapReady, setIsMapReady] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [searching, setSearching] = useState(false);
  const [suggestions, setSuggestions] = useState<any[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [currentLat, setCurrentLat] = useState(latitude || 12.9716);
  const [currentLng, setCurrentLng] = useState(longitude || 77.5946);
  const [tempLat, setTempLat] = useState(latitude || 12.9716);
  const [tempLng, setTempLng] = useState(longitude || 77.5946);
  const [address, setAddress] = useState("");
  const [isSearchingAddress, setIsSearchingAddress] = useState(false);
  const [mapRef, setMapRef] = useState<any>(null);
  const searchTimeoutRef = useRef<NodeJS.Timeout | null>(null);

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
      if (latitude && longitude) {
        getAddressFromCoords(latitude, longitude);
        if (mapRef) {
          mapRef.setView([latitude, longitude], 15);
        }
      }
    }
  }, [latitude, longitude]);

  // Debounced search for suggestions
  useEffect(() => {
    if (searchTimeoutRef.current) {
      clearTimeout(searchTimeoutRef.current);
    }

    if (searchQuery.length < 2) {
      setSuggestions([]);
      setShowSuggestions(false);
      return;
    }

    searchTimeoutRef.current = setTimeout(() => {
      fetchSuggestions(searchQuery);
    }, 500);

    return () => {
      if (searchTimeoutRef.current) {
        clearTimeout(searchTimeoutRef.current);
      }
    };
  }, [searchQuery]);

  const fetchSuggestions = async (query: string) => {
    try {
      setSearching(true);
      const response = await fetch(
        `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(query)}&limit=5&addressdetails=1&polygon_geojson=0&featuretype=settlement&featuretype=city&featuretype=town&featuretype=village`,
      );
      const data = await response.json();
      setSuggestions(data);
      setShowSuggestions(true);
    } catch (error) {
      console.error("Error fetching suggestions:", error);
    } finally {
      setSearching(false);
    }
  };

  const getAddressFromCoords = async (lat: number, lng: number) => {
    try {
      setIsSearchingAddress(true);
      const response = await fetch(
        `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}&zoom=18&addressdetails=1`,
      );
      const data = await response.json();

      if (data && data.display_name) {
        const formattedAddress = data.display_name;
        setAddress(formattedAddress);
        if (onAddressChange) {
          onAddressChange(formattedAddress);
        }
      }
    } catch (error) {
      console.error("Error fetching address:", error);
    } finally {
      setIsSearchingAddress(false);
    }
  };

  const handleSuggestionSelect = (suggestion: any) => {
    const lat = parseFloat(suggestion.lat);
    const lng = parseFloat(suggestion.lon);

    setCurrentLat(lat);
    setCurrentLng(lng);
    setTempLat(lat);
    setTempLng(lng);

    if (mapRef) {
      mapRef.setView([lat, lng], 15);
    }

    if (suggestion.display_name) {
      setAddress(suggestion.display_name);
      if (onAddressChange) {
        onAddressChange(suggestion.display_name);
      }
    } else if (suggestion.address) {
      const addressParts = [];
      if (suggestion.address.road) addressParts.push(suggestion.address.road);
      if (suggestion.address.village || suggestion.address.town || suggestion.address.city) {
        addressParts.push(suggestion.address.village || suggestion.address.town || suggestion.address.city);
      }
      if (suggestion.address.state) addressParts.push(suggestion.address.state);
      if (suggestion.address.country) addressParts.push(suggestion.address.country);
      const formattedAddress = addressParts.join(", ");
      setAddress(formattedAddress);
      if (onAddressChange) {
        onAddressChange(formattedAddress);
      }
    }

    onLocationChange(lat, lng);
    setShowSuggestions(false);
    setSearchQuery(suggestion.display_name || suggestion.address?.road || "");

    toast.success("Location Found", {
      description: `Selected: ${suggestion.display_name || suggestion.address?.road || "Location"}`,
    });
  };

  const handleMapClick = (e: any) => {
    const { lat, lng } = e.latlng;
    setCurrentLat(lat);
    setCurrentLng(lng);
    setTempLat(lat);
    setTempLng(lng);
    onLocationChange(lat, lng);
    getAddressFromCoords(lat, lng);
  };

  const handleSearch = async () => {
    if (!searchQuery.trim()) return;

    setSearching(true);
    try {
      const response = await fetch(
        `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(searchQuery)}&limit=1&addressdetails=1`,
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

        if (mapRef) {
          mapRef.setView([lat, lng], 15);
        }

        if (data[0].display_name) {
          setAddress(data[0].display_name);
          if (onAddressChange) {
            onAddressChange(data[0].display_name);
          }
        }

        setShowSuggestions(false);
        toast.success("Location Found", {
          description: "Map has been centered to the location.",
        });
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
        getAddressFromCoords(lat, lng);

        if (mapRef) {
          mapRef.setView([lat, lng], 15);
        }

        toast.success("Location Found", {
          description: "Your current location has been set.",
        });
      },
      (error) => {
        console.error("Error getting location:", error);
        toast.error("Location Failed", {
          description: "Unable to get your location. Please check permissions.",
        });
      },
    );
  };

  const handleApplyCoordinates = () => {
    onLocationChange(tempLat, tempLng);
    setCurrentLat(tempLat);
    setCurrentLng(tempLng);
    getAddressFromCoords(tempLat, tempLng);

    if (mapRef) {
      mapRef.setView([tempLat, tempLng], 15);
    }

    toast.success("Location Set", {
      description: `Coordinates: ${tempLat.toFixed(6)}, ${tempLng.toFixed(6)}`,
    });
  };

  return (
    <div className="space-y-4">
      {/* Search with Autocomplete */}
      <div className="relative z-50">
        <div className="flex items-center gap-2">
          <div className="flex-1 relative">
            <Input
              placeholder="Search for a location (e.g., New Delhi, India)"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                if (e.target.value.length < 2) {
                  setSuggestions([]);
                  setShowSuggestions(false);
                }
              }}
              onFocus={() => {
                if (suggestions.length > 0 && searchQuery.length >= 2) {
                  setShowSuggestions(true);
                }
              }}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  handleSearch();
                }
                if (e.key === "Escape") {
                  setShowSuggestions(false);
                }
              }}
              className="flex-1 h-10"
            />
            {searching && (
              <div className="absolute right-3 top-1/2 -translate-y-1/2">
                <Loader2 className="h-4 w-4 animate-spin text-slate-400" />
              </div>
            )}

            {/* Suggestions Dropdown */}
            {showSuggestions && suggestions.length > 0 && (
              <div
                className="absolute z-[9999] w-full mt-1 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg shadow-2xl max-h-60 overflow-y-auto"
                style={{ position: 'absolute', top: '100%', left: 0, right: 0 }}
              >
                {suggestions.map((suggestion, index) => (
                  <button
                    key={index}
                    className="w-full text-left px-4 py-2 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors flex items-start gap-2 border-b border-slate-100 dark:border-slate-700 last:border-0 cursor-pointer"
                    onClick={() => handleSuggestionSelect(suggestion)}
                  >
                    <MapPin className="h-4 w-4 text-slate-400 mt-0.5 flex-shrink-0" />
                    <div>
                      <p className="text-sm font-medium text-slate-900 dark:text-white">
                        {suggestion.display_name || suggestion.name || "Unknown"}
                      </p>
                      {suggestion.address && (
                        <p className="text-xs text-slate-500 dark:text-slate-400">
                          {suggestion.address.city || suggestion.address.town || suggestion.address.village || ""}
                          {suggestion.address.state && `, ${suggestion.address.state}`}
                          {suggestion.address.country && `, ${suggestion.address.country}`}
                        </p>
                      )}
                      <p className="text-xs text-slate-400 mt-0.5">
                        {suggestion.type || suggestion.category || "Location"}
                      </p>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>
          <Button
            variant="outline"
            onClick={handleSearch}
            disabled={searching}
            size="sm"
            className="h-10 cursor-pointer"
          >
            <Search className="h-4 w-4" />
          </Button>
          <Button
            variant="outline"
            onClick={handleUseCurrentLocation}
            size="sm"
            title="Use my current location"
            className="h-10 cursor-pointer"
          >
            <Crosshair className="h-4 w-4" />
          </Button>
        </div>
        {suggestions.length === 0 && searchQuery.length >= 2 && !searching && (
          <p className="text-xs text-slate-400 mt-1">
            No suggestions found. Press Enter to search directly.
          </p>
        )}
      </div>

      {/* Map */}
      <div className="relative z-10 h-[300px] w-full rounded-md overflow-hidden border border-slate-200 dark:border-slate-700">
        {isMapReady ? (
          <MapContainer
            center={[currentLat, currentLng]}
            zoom={15}
            style={{ height: "100%", width: "100%" }}
            ref={setMapRef}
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
                  getAddressFromCoords(position.lat, position.lng);
                },
              }}
            >
              <Popup>
                <div className="text-sm max-w-[200px]">
                  <p className="font-medium">📍 Selected Location</p>
                  <p className="text-slate-600 text-xs truncate">
                    {address || "No address available"}
                  </p>
                  <p className="text-slate-500 text-xs mt-1">
                    Lat: {currentLat.toFixed(6)}
                  </p>
                  <p className="text-slate-500 text-xs">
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

      {/* Address Display */}
      <div className="space-y-1 relative z-10">
        <div className="flex items-center justify-between">
          <Label className="text-xs font-medium text-slate-600 dark:text-slate-400">
            Address
          </Label>
          {isSearchingAddress && (
            <Loader2 className="h-3 w-3 animate-spin text-slate-400" />
          )}
        </div>
        <div className="p-2 bg-slate-50 dark:bg-slate-800 rounded-md border border-slate-200 dark:border-slate-700 min-h-[40px]">
          <p className="text-sm text-slate-700 dark:text-slate-300">
            {address || "Click on the map or search for a location to get the address"}
          </p>
        </div>
      </div>

      {/* Coordinates Input */}
      <div className="grid grid-cols-2 gap-4 relative z-10">
        <div className="space-y-1">
          <Label className="text-xs text-slate-500 cursor-pointer">
            Latitude
          </Label>
          <Input
            type="number"
            step="any"
            value={tempLat}
            onChange={(e) => setTempLat(parseFloat(e.target.value) || 0)}
            className="font-mono h-9 text-sm"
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
            className="font-mono h-9 text-sm"
          />
        </div>
      </div>

      <div className="flex justify-end gap-2 relative z-10">
        <Button
          variant="outline"
          size="sm"
          onClick={() => {
            if (latitude !== undefined && longitude !== undefined) {
              setTempLat(latitude);
              setTempLng(longitude);
              setCurrentLat(latitude);
              setCurrentLng(longitude);
              onLocationChange(latitude, longitude);
              getAddressFromCoords(latitude, longitude);
              if (mapRef) {
                mapRef.setView([latitude, longitude], 15);
              }
            }
          }}
          className="cursor-pointer"
        >
          Reset
        </Button>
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

      <p className="text-xs text-slate-400 relative z-10">
        💡 Click on the map to select a location, drag the marker to adjust, 
        or search for a place. The address will be automatically filled.
      </p>
    </div>
  );
};

// ============================================================
// MAIN COMPONENT
// ============================================================

export default function DevelopmentProjectsPage() {
  const router = useRouter();

  // ============================================================
  // USER TYPE STATE
  // ============================================================
  const [userType, setUserType] = useState<string>("");
  const [isPlatformAdmin, setIsPlatformAdmin] = useState(false);

  // ============================================================
  // CLIENT ROLE STATE
  // ============================================================
  const [clientRole, setClientRole] = useState<ClientRoleResponse | null>(null);
  const [loadingRole, setLoadingRole] = useState(true);
  const [roleError, setRoleError] = useState<string | null>(null);
  const [clients, setClients] = useState<Client[]>([]);
  const [selectedClientId, setSelectedClientId] = useState<string>("");
  const [loadingClients, setLoadingClients] = useState(false);
  const [selectedClientRole, setSelectedClientRole] =
    useState<ClientRoleResponse | null>(null);
  const [loadingClientRole, setLoadingClientRole] = useState(false);

  const [projects, setProjects] = useState<DevelopmentProject[]>([]);
  const [stats, setStats] = useState<ProjectStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;
  const [retryCount, setRetryCount] = useState(0);

  const [activeTab, setActiveTab] = useState<string>("");
  const [availableProjectTypes, setAvailableProjectTypes] = useState<string[]>([
    "General Project",
  ]);
  const [selectedProjectType, setSelectedProjectType] =
    useState<string>("General Project");

  const [filters, setFilters] = useState({
    district_id: "",
    assembly_id: "",
    block_id: "",
    panchayat_ward_id: "",
    polling_booth_id: "",
    status: "",
    project_type: "",
    project_category: "",
    fund_source: "",
    state_id: "",
    country_id: "",
  });

  const [hierarchyData, setHierarchyData] = useState<{
    countries: FlatHierarchyItem[];
    states: FlatHierarchyItem[];
    districts: FlatHierarchyItem[];
    assemblies: FlatHierarchyItem[];
    blocks: FlatHierarchyItem[];
    panchayatWards: FlatHierarchyItem[];
    pollingBooths: FlatHierarchyItem[];
  }>({
    countries: [],
    states: [],
    districts: [],
    assemblies: [],
    blocks: [],
    panchayatWards: [],
    pollingBooths: [],
  });

  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [isViewDialogOpen, setIsViewDialogOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<DevelopmentProject | null>(
    null,
  );
  const [viewingItem, setViewingItem] = useState<DevelopmentProject | null>(
    null,
  );
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const [formData, setFormData] = useState<Partial<DevelopmentProject>>({
    project_code: "",
    project_name: "",
    project_type: "",
    project_category: "",
    description: "",
    district_id: "",
    assembly_id: "",
    block_id: "",
    panchayat_ward_id: "",
    polling_booth_id: "",
    village: "",
    budget: 0,
    allocated_amount: 0,
    start_date: "",
    expected_completion: "",
    actual_completion: "",
    progress_percentage: 0,
    project_status: "Planning",
    fund_source: "General",
    client_id: "",
  });

  const [formImages, setFormImages] = useState<ImageItem[]>([]);
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});
  const [isLocationPickerOpen, setIsLocationPickerOpen] = useState(false);
  const [locationAddress, setLocationAddress] = useState("");

  const fundSources = [
    "General",
    "MLA-LAD",
    "MP-LAD",
    "State",
    "Central",
    "Other",
  ];

  const getDisplayName = (
    id: string | undefined,
    items: FlatHierarchyItem[],
    defaultText: string,
  ) => {
    if (!id) return defaultText;
    const item = items.find((i) => i.id === id);
    return item?.name || id;
  };

  // ============================================================
  // FETCH FUNCTIONS
  // ============================================================

  const fetchClients = async () => {
    try {
      setLoadingClients(true);
      const response = await clientsAPI.getAll(0, 100);
      console.log("📋 Clients response:", response);
      setClients(response.items || []);
    } catch (error) {
      console.error("Error fetching clients:", error);
    } finally {
      setLoadingClients(false);
    }
  };

  const fetchClientRoleForSelectedClient = async (clientId: string) => {
    try {
      setLoadingClientRole(true);
      const role = await clientRoleAPI.getClientRole(clientId);
      setSelectedClientRole(role);

      let types: string[];
      if (
        role.available_project_types &&
        role.available_project_types.length > 0
      ) {
        types = role.available_project_types;
      } else {
        types = getProjectTypesForRole(role.role);
      }

      if (isPlatformAdmin) {
        const allTypes = [
          "Assembly Project",
          "State Project",
          "Parliament Project",
          "Country Project",
          "Party Project",
          "General Project",
        ];
        const mergedTypes = [...new Set([...allTypes, ...types])];
        setAvailableProjectTypes(mergedTypes);
      } else {
        setAvailableProjectTypes(types);
      }

      const defaultType =
        role.default_project_type || getDefaultProjectTypeForRole(role.role);
      setSelectedProjectType(defaultType);
      setFormData((prev) => ({ ...prev, project_type: defaultType }));

      console.log("📋 Client role loaded:", role);
      console.log("📋 Available project types:", types);
      console.log("📋 Default project type:", defaultType);
    } catch (error) {
      console.error("Error fetching client role:", error);
    } finally {
      setLoadingClientRole(false);
    }
  };

  const fetchClientRole = useCallback(async () => {
    try {
      setLoadingRole(true);
      setRoleError(null);
      const role = await clientRoleAPI.getMyRole();
      setClientRole(role);

      let types: string[];
      if (
        role.available_project_types &&
        role.available_project_types.length > 0
      ) {
        types = role.available_project_types;
      } else {
        types = getProjectTypesForRole(role.role);
      }

      if (isPlatformAdmin) {
        const allTypes = [
          "Assembly Project",
          "State Project",
          "Parliament Project",
          "Country Project",
          "Party Project",
          "General Project",
        ];
        const mergedTypes = [...new Set([...allTypes, ...types])];
        setAvailableProjectTypes(mergedTypes);
      } else {
        setAvailableProjectTypes(types);
      }

      const defaultType =
        role.default_project_type || getDefaultProjectTypeForRole(role.role);
      setSelectedProjectType(defaultType);

      if (role.tabs.length > 0) {
        setActiveTab(role.tabs[0]);
      }
    } catch (error: any) {
      console.error("Error fetching client role:", error);

      if (error.code === "ERR_NETWORK" || error.message === "Network Error") {
        setRoleError(
          "🚨 Cannot connect to server. Please check if the backend server is running.",
        );
        toast.error("Network Error", {
          description: "Cannot connect to server. Please check your network.",
        });
      } else if (error.response?.status === 401) {
        setRoleError("🔒 Session expired. Please login again.");
        toast.error("Session Expired", {
          description: "Please login again to continue.",
        });
        router.push("/login");
        return;
      } else {
        setRoleError("❌ Failed to load user profile. Please try again.");
        toast.error("Failed to Load", {
          description: "Could not load user profile. Please refresh.",
        });
      }

      const defaultRole = {
        client_id: "",
        client_name: "",
        client_code: "",
        is_mp: false,
        is_mla: false,
        is_minister: false,
        is_party_president: false,
        role: "OTHER" as const,
        tabs: ["All Projects"],
        hierarchy_levels: ["all"],
      };
      setClientRole(defaultRole);
      setAvailableProjectTypes(["General Project"]);
      setSelectedProjectType("General Project");
      setActiveTab("All Projects");
    } finally {
      setLoadingRole(false);
    }
  }, [router, isPlatformAdmin]);

  useEffect(() => {
    if (roleError && retryCount < 3) {
      const timer = setTimeout(() => {
        setRetryCount((prev) => prev + 1);
        fetchClientRole();
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, [roleError, retryCount, fetchClientRole]);

  const fetchHierarchyData = useCallback(async () => {
    try {
      const response = await flatHierarchyAPI.getFlatHierarchy(true);
      setHierarchyData({
        countries: response.countries || [],
        states: response.states || [],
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
  }, []);

  const fetchProjects = useCallback(async () => {
    if (!clientRole) return;
    try {
      setLoading(true);
      setError(null);
      const params: any = {
        search: searchTerm || undefined,
        limit: 100,
      };

      if (isPlatformAdmin && selectedClientId) {
        params.client_id = selectedClientId;
        console.log(`📡 Filtering projects by client_id: ${selectedClientId}`);
      }

      if (filters.district_id) params.district_id = filters.district_id;
      if (filters.assembly_id) params.assembly_id = filters.assembly_id;
      if (filters.block_id) params.block_id = filters.block_id;
      if (filters.panchayat_ward_id)
        params.panchayat_ward_id = filters.panchayat_ward_id;
      if (filters.polling_booth_id)
        params.polling_booth_id = filters.polling_booth_id;
      if (filters.status) params.status = filters.status;
      if (filters.project_type) params.project_type = filters.project_type;
      if (filters.project_category)
        params.project_category = filters.project_category;
      if (filters.fund_source) params.fund_source = filters.fund_source;
      if (filters.state_id) params.state_id = filters.state_id;
      if (filters.country_id) params.country_id = filters.country_id;

      const [projectsRes, statsRes] = await Promise.all([
        developmentProjectsAPI.getProjects(params),
        developmentProjectsAPI.getStats(),
      ]);

      if (projectsRes && typeof projectsRes === "object") {
        if (Array.isArray(projectsRes.projects)) {
          setProjects(projectsRes.projects);
        } else if (Array.isArray(projectsRes)) {
          setProjects(projectsRes);
        } else {
          const possibleArray = Object.values(projectsRes).find((val) =>
            Array.isArray(val),
          );
          if (possibleArray) {
            setProjects(possibleArray);
          } else {
            setProjects([]);
          }
        }
      } else {
        setProjects([]);
      }

      setStats(statsRes);
      setRetryCount(0);
    } catch (error: any) {
      console.error("Error fetching projects:", error);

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
        setError("❌ Failed to load projects. Please try again.");
        toast.error("Failed to Load", {
          description: "Could not load projects. Please refresh.",
        });
      }

      setProjects([]);
    } finally {
      setLoading(false);
    }
  }, [clientRole, searchTerm, filters, isPlatformAdmin, selectedClientId]);

  useEffect(() => {
    const userStr = localStorage.getItem("user");
    const userTypeFromKey = localStorage.getItem("user_type");

    console.log("📋 User string from localStorage:", userStr);
    console.log("📋 user_type from separate key:", userTypeFromKey);

    let isPA = false;
    let type = "";

    if (userStr) {
      try {
        const user = JSON.parse(userStr);
        console.log("📋 User object:", user);

        type = user.user_type || userTypeFromKey || "";
        console.log("📋 Final user type:", type);

        isPA = type === "PLATFORM_ADMIN" || type === "PlatformAdmin";
        console.log("📋 Is Platform Admin:", isPA);
      } catch (error) {
        console.error("Error parsing user data:", error);
      }
    } else {
      if (userTypeFromKey) {
        type = userTypeFromKey;
        isPA = type === "PLATFORM_ADMIN" || type === "PlatformAdmin";
        console.log("📋 User type from key:", type);
        console.log("📋 Is Platform Admin:", isPA);
      }
    }

    setUserType(type);
    setIsPlatformAdmin(isPA);

    fetchClientRole();
    fetchHierarchyData();

    if (isPA) {
      fetchClients();
    }
  }, []);

  useEffect(() => {
    if (clientRole) {
      fetchProjects();
    }
  }, [filters, clientRole, activeTab, fetchProjects]);

  useEffect(() => {
    setCurrentPage(1);
  }, [activeTab, searchTerm]);

  useEffect(() => {
    if (error && retryCount < 3) {
      const timer = setTimeout(() => {
        setRetryCount((prev) => prev + 1);
        fetchProjects();
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, [error, retryCount, fetchProjects]);

  useEffect(() => {
    if (isPlatformAdmin && selectedClientId) {
      fetchClientRoleForSelectedClient(selectedClientId);
      fetchProjects();
    }
  }, [selectedClientId, isPlatformAdmin]);

  const validateForm = () => {
    const errors: Record<string, string> = {};

    if (!formData.project_code?.trim()) {
      errors.project_code = "Project Code is required";
    }

    if (!formData.project_name?.trim()) {
      errors.project_name = "Project Name is required";
    }

    const projectType = formData.project_type || selectedProjectType;
    if (!projectType || projectType === "") {
      errors.project_type = "Project Type is required";
      console.log("❌ project_type is missing");
    } else {
      console.log("✅ project_type:", projectType);
    }

    const needsAssembly = ["Assembly Project", "State Project"].includes(
      projectType,
    );
    if (needsAssembly && !formData.assembly_id) {
      errors.assembly_id = "Please select an Assembly";
    }

    const needsBlock = [
      "Assembly Project",
      "State Project",
      "Country Project",
      "General Project",
    ].includes(projectType);
    if (needsBlock && !formData.block_id) {
      errors.block_id = "Please select a Block";
    }

    if (!formData.budget || formData.budget <= 0) {
      errors.budget = "Budget must be greater than 0";
    }

    if (!formData.fund_source) {
      errors.fund_source = "Please select a Fund Source";
    }

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async () => {
    const isValid = validateForm();
    if (!isValid) {
      const errorMessages = Object.values(formErrors).join("\n");
      toast.error("Validation Failed", {
        description: errorMessages,
      });
      return;
    }

    try {
      setSubmitting(true);

      if (editingItem?.id) {
        const formDataObj = new FormData();
        const fieldsToUpdate: string[] = [];

        Object.entries(formData).forEach(([key, value]) => {
          if (value !== undefined && value !== null && value !== "") {
            if (
              key === "budget" ||
              key === "allocated_amount" ||
              key === "progress_percentage"
            ) {
              formDataObj.append(key, String(value));
            } else {
              formDataObj.append(key, String(value));
            }
            fieldsToUpdate.push(key);
          }
        });

        const hasNewImages = formImages.some((img) => img.file);
        if (hasNewImages) {
          formImages.forEach((image) => {
            if (image.file) {
              formDataObj.append("images", image.file);
            }
          });
        }

        await developmentProjectsAPI.patchProjectWithImages(
          editingItem.id,
          formDataObj,
        );
        toast.success("Updated Successfully", {
          description: "Project has been updated.",
        });
      } else {
        const formDataObj = new FormData();

        const projectCode = formData.project_code || "";
        const projectName = formData.project_name || "";
        const projectType =
          formData.project_type || selectedProjectType || "General Project";

        formDataObj.append("project_code", projectCode);
        formDataObj.append("project_name", projectName);
        formDataObj.append("project_type", projectType);

        if (formData.project_category) {
          formDataObj.append("project_category", formData.project_category);
          console.log(`Project Category: ${formData.project_category}`);
        }

        console.log(`Project Code: ${projectCode}`);
        console.log(`Project Name: ${projectName}`);
        console.log(`Project Type: ${projectType}`);
        console.log(
          `Client ID: ${formData.client_id || clientRole?.client_id || "Not set"}`,
        );

        if (formData.district_id) {
          formDataObj.append("district_id", formData.district_id);
        }
        if (formData.assembly_id) {
          formDataObj.append("assembly_id", formData.assembly_id);
        }
        if (formData.block_id) {
          formDataObj.append("block_id", formData.block_id);
        }
        if (formData.budget) {
          formDataObj.append("budget", String(formData.budget));
        }
        if (formData.fund_source) {
          formDataObj.append("fund_source", formData.fund_source);
        }

        if (formData.description)
          formDataObj.append("description", formData.description);
        if (formData.panchayat_ward_id)
          formDataObj.append("panchayat_ward_id", formData.panchayat_ward_id);
        if (formData.polling_booth_id)
          formDataObj.append("polling_booth_id", formData.polling_booth_id);
        if (formData.village) formDataObj.append("village", formData.village);
        if (formData.latitude)
          formDataObj.append("latitude", String(formData.latitude));
        if (formData.longitude)
          formDataObj.append("longitude", String(formData.longitude));
        if (formData.location_address)
          formDataObj.append("location_address", formData.location_address);
        if (formData.allocated_amount)
          formDataObj.append(
            "allocated_amount",
            String(formData.allocated_amount),
          );
        if (formData.start_date)
          formDataObj.append("start_date", formData.start_date);
        if (formData.expected_completion)
          formDataObj.append(
            "expected_completion",
            formData.expected_completion,
          );
        if (formData.actual_completion)
          formDataObj.append("actual_completion", formData.actual_completion);
        if (
          formData.progress_percentage !== undefined &&
          formData.progress_percentage !== null
        ) {
          formDataObj.append(
            "progress_percentage",
            String(formData.progress_percentage),
          );
        }
        if (formData.project_status)
          formDataObj.append("project_status", formData.project_status);

        if (formImages.length > 0) {
          formImages.forEach((image) => {
            if (image.file) {
              formDataObj.append("images", image.file);
            }
          });
        }

        await developmentProjectsAPI.createProjectWithImages(formDataObj);
        toast.success("Created Successfully", {
          description: "Project has been created.",
        });
      }

      await fetchProjects();
      closeDialog();
    } catch (error: any) {
      console.error("Error saving project:", error);
      toast.error("Operation Failed", {
        description: error.response?.data?.detail || "Could not save project.",
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (!deletingId) return;
    try {
      await developmentProjectsAPI.deleteProject(deletingId);
      toast.success("Deleted Successfully", {
        description: "Project has been deleted.",
      });
      await fetchProjects();
      setIsDeleteDialogOpen(false);
      setDeletingId(null);
    } catch (error) {
      console.error("Error deleting project:", error);
      toast.error("Delete Failed", {
        description: "Could not delete project. Please try again.",
      });
    }
  };

  const openCreateDialog = () => {
    setEditingItem(null);
    setFormData({
      project_code: "",
      project_name: "",
      project_type: selectedProjectType || "",
      project_category: "",
      description: "",
      district_id: "",
      assembly_id: "",
      block_id: "",
      panchayat_ward_id: "",
      polling_booth_id: "",
      village: "",
      budget: 0,
      allocated_amount: 0,
      start_date: "",
      expected_completion: "",
      actual_completion: "",
      progress_percentage: 0,
      project_status: "Planning",
      fund_source: "General",
      client_id: isPlatformAdmin
        ? selectedClientId
        : clientRole?.client_id || "",
    });
    setLocationAddress("");
    setFormImages([]);
    setFormErrors({});
    setIsDialogOpen(true);
  };

  const openEditDialog = (item: DevelopmentProject) => {
    setEditingItem(item);
    setFormData({ ...item });
    setLocationAddress(item.location_address || "");
    setFormImages([]);
    setFormErrors({});
    setIsDialogOpen(true);
  };

  const openViewDialog = (item: DevelopmentProject) => {
    setViewingItem(item);
    setIsViewDialogOpen(true);
  };

  const closeDialog = () => {
    setIsDialogOpen(false);
    setEditingItem(null);
    setFormData({
      project_code: "",
      project_name: "",
      project_type: selectedProjectType || "",
      project_category: "",
      description: "",
      district_id: "",
      assembly_id: "",
      block_id: "",
      panchayat_ward_id: "",
      polling_booth_id: "",
      village: "",
      budget: 0,
      allocated_amount: 0,
      start_date: "",
      expected_completion: "",
      actual_completion: "",
      progress_percentage: 0,
      project_status: "Planning",
      fund_source: "General",
      client_id: isPlatformAdmin
        ? selectedClientId
        : clientRole?.client_id || "",
    });
    setLocationAddress("");
    setFormImages([]);
    setFormErrors({});
  };

  const clearFilters = () => {
    setFilters({
      district_id: "",
      assembly_id: "",
      block_id: "",
      panchayat_ward_id: "",
      polling_booth_id: "",
      status: "",
      project_type: "",
      project_category: "",
      fund_source: "",
      state_id: "",
      country_id: "",
    });
    setSearchTerm("");
    setCurrentPage(1);
  };

  const handleLocationChange = (lat: number, lng: number) => {
    setFormData({ ...formData, latitude: lat, longitude: lng });
  };

  const handleAddressChange = (address: string) => {
    setLocationAddress(address);
    setFormData({ ...formData, location_address: address });
  };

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

  const getStateName = (id: string) => {
    if (!id) return "N/A";
    const item = hierarchyData.states.find((s) => s.id === id);
    return item?.name || id;
  };

  const getCountryName = (id: string) => {
    if (!id) return "N/A";
    const item = hierarchyData.countries.find((c) => c.id === id);
    return item?.name || id;
  };

  const handleAddImage = (image: ImageItem) => {
    setFormImages((prev) => [...prev, image]);
  };

  const handleRemoveImage = (id: string) => {
    setFormImages((prev) => prev.filter((img) => img.id !== id));
  };

  const handleSetPrimary = (id: string) => {
    setFormImages((prev) =>
      prev.map((img) => ({
        ...img,
        is_primary: img.id === id,
      })),
    );
  };

  const handleUpdateCaption = (id: string, caption: string) => {
    setFormImages((prev) =>
      prev.map((img) => (img.id === id ? { ...img, caption } : img)),
    );
  };

  const getFilteredProjectsForTab = (tab: string): DevelopmentProject[] => {
    if (!Array.isArray(projects)) return [];

    const projectTypesForTab = TAB_TO_PROJECT_TYPES[tab];

    if (!projectTypesForTab || projectTypesForTab.length === 0) {
      return projects;
    }

    return projects.filter(
      (project) =>
        !!project.project_type &&
        projectTypesForTab.includes(project.project_type),
    );
  };

  const handleRowClick = (projectId: string) => {
    router.push(`/election/development/${projectId}`);
  };

  const renderHierarchyFilters = () => {
    if (!clientRole) return null;

    const role = clientRole.role;
    const projectType =
      selectedProjectType || formData.project_type || "General Project";

    const districts = hierarchyData.districts || [];
    const assemblies = hierarchyData.assemblies || [];
    const blocks = hierarchyData.blocks || [];
    const panchayatWards = hierarchyData.panchayatWards || [];
    const pollingBooths = hierarchyData.pollingBooths || [];
    const states = hierarchyData.states || [];
    const countries = hierarchyData.countries || [];

    const getHierarchyDisplayName = (
      id: string | undefined,
      items: FlatHierarchyItem[],
      defaultText: string,
    ) => {
      if (!id) return defaultText;
      const item = items.find((i) => i.id === id);
      return item?.name || id;
    };

    const renderSelect = (
      value: string | undefined,
      onValueChange: (value: string) => void,
      items: FlatHierarchyItem[],
      placeholder: string,
      defaultText: string,
      disabled?: boolean,
    ) => {
      const displayValue = getHierarchyDisplayName(value, items, defaultText);

      return (
        <Select
          value={value || ""}
          onValueChange={(val: string | null) => {
            if (val !== null) {
              onValueChange(val);
            }
          }}
          disabled={disabled}
        >
          <SelectTrigger className="h-9 text-xs w-full cursor-pointer">
            <span className="flex-1 text-left text-sm truncate">
              {displayValue}
            </span>
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="" className="cursor-pointer">
              {placeholder}
            </SelectItem>
            {items.map((item) => (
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
      );
    };

    const statusSelect = (
      <Select
        value={filters.status || ""}
        onValueChange={(value: string | null) =>
          setFilters((prev) => ({ ...prev, status: value ?? "" }))
        }
      >
        <SelectTrigger className="h-9 text-xs w-full cursor-pointer">
          <SelectValue placeholder="All Status" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="" className="cursor-pointer">
            All Status
          </SelectItem>
          <SelectItem value="Planning" className="cursor-pointer">
            Planning
          </SelectItem>
          <SelectItem value="In Progress" className="cursor-pointer">
            In Progress
          </SelectItem>
          <SelectItem value="Completed" className="cursor-pointer">
            Completed
          </SelectItem>
          <SelectItem value="Delayed" className="cursor-pointer">
            Delayed
          </SelectItem>
          <SelectItem value="On Hold" className="cursor-pointer">
            On Hold
          </SelectItem>
          <SelectItem value="Cancelled" className="cursor-pointer">
            Cancelled
          </SelectItem>
        </SelectContent>
      </Select>
    );

    const projectTypeSelect = (
      <Select
        value={filters.project_type || ""}
        onValueChange={(value: string | null) =>
          setFilters((prev) => ({ ...prev, project_type: value ?? "" }))
        }
      >
        <SelectTrigger className="h-9 text-xs w-full cursor-pointer">
          <SelectValue placeholder="All Types" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="" className="cursor-pointer">
            All Types
          </SelectItem>
          {availableProjectTypes.map((type) => (
            <SelectItem key={type} value={type} className="cursor-pointer">
              {type}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    );

    const projectCategorySelect = (
      <Select
        value={filters.project_category || ""}
        onValueChange={(value: string | null) =>
          setFilters((prev) => ({ ...prev, project_category: value ?? "" }))
        }
      >
        <SelectTrigger className="h-9 text-xs w-full cursor-pointer">
          <SelectValue placeholder="All Categories" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="" className="cursor-pointer">
            All Categories
          </SelectItem>
          {PROJECT_CATEGORIES.map((category) => (
            <SelectItem
              key={category}
              value={category}
              className="cursor-pointer"
            >
              {category}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    );

    const fundSourceSelect = (
      <Select
        value={filters.fund_source || ""}
        onValueChange={(value: string | null) =>
          setFilters((prev) => ({ ...prev, fund_source: value ?? "" }))
        }
      >
        <SelectTrigger className="h-9 text-xs w-full cursor-pointer">
          <SelectValue placeholder="All Fund Sources" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="" className="cursor-pointer">
            All Fund Sources
          </SelectItem>
          {fundSources.map((source) => (
            <SelectItem key={source} value={source} className="cursor-pointer">
              {source}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    );

    // Render based on role
    if (role === "MLA") {
      return (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-3 mt-4">
          {renderSelect(
            filters.assembly_id,
            (value) =>
              setFilters((prev) => ({
                ...prev,
                assembly_id: value,
                block_id: "",
              })),
            assemblies,
            "All Assemblies",
            "All Assemblies",
          )}
          {renderSelect(
            filters.block_id,
            (value) => setFilters((prev) => ({ ...prev, block_id: value })),
            blocks,
            "All Blocks",
            "All Blocks",
            !filters.assembly_id,
          )}
          {renderSelect(
            filters.panchayat_ward_id,
            (value) =>
              setFilters((prev) => ({ ...prev, panchayat_ward_id: value })),
            panchayatWards,
            "All Panchayat Wards",
            "All Panchayat Wards",
          )}
          {renderSelect(
            filters.polling_booth_id,
            (value) =>
              setFilters((prev) => ({ ...prev, polling_booth_id: value })),
            pollingBooths,
            "All Polling Booths",
            "All Polling Booths",
          )}
          {statusSelect}
          {projectTypeSelect}
          {projectCategorySelect}
        </div>
      );
    }

    if (role === "MLA_MINISTER") {
      const showState = [
        "State Project",
        "Country Project",
        "Party Project",
      ].includes(projectType);
      const showDistrict = [
        "State Project",
        "Country Project",
        "Party Project",
        "General Project",
      ].includes(projectType);
      const showAssembly = ["Assembly Project", "State Project"].includes(
        projectType,
      );
      const showBlock = [
        "Assembly Project",
        "State Project",
        "Country Project",
        "General Project",
      ].includes(projectType);

      return (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-3 mt-4">
          {showState &&
            renderSelect(
              filters.state_id,
              (value) =>
                setFilters((prev) => ({
                  ...prev,
                  state_id: value,
                  district_id: "",
                })),
              states,
              "All States",
              "All States",
            )}
          {showDistrict &&
            renderSelect(
              filters.district_id,
              (value) =>
                setFilters((prev) => ({
                  ...prev,
                  district_id: value,
                  assembly_id: "",
                })),
              districts,
              "All Districts",
              "All Districts",
              showState && !filters.state_id,
            )}
          {showAssembly &&
            renderSelect(
              filters.assembly_id,
              (value) =>
                setFilters((prev) => ({
                  ...prev,
                  assembly_id: value,
                  block_id: "",
                })),
              assemblies,
              "All Assemblies",
              "All Assemblies",
              showDistrict && !filters.district_id,
            )}
          {showBlock &&
            renderSelect(
              filters.block_id,
              (value) => setFilters((prev) => ({ ...prev, block_id: value })),
              blocks,
              "All Blocks",
              "All Blocks",
              showAssembly && !filters.assembly_id,
            )}
          {statusSelect}
          {projectTypeSelect}
          {projectCategorySelect}
          {fundSourceSelect}
        </div>
      );
    }

    if (role === "MP") {
      return (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-3 mt-4">
          {renderSelect(
            filters.district_id,
            (value) => setFilters((prev) => ({ ...prev, district_id: value })),
            districts,
            "All Districts",
            "All Districts",
          )}
          {statusSelect}
          {fundSourceSelect}
          {projectTypeSelect}
          {projectCategorySelect}
        </div>
      );
    }

    if (role === "MP_MINISTER") {
      const showCountry = ["Country Project", "Party Project"].includes(
        projectType,
      );
      const showState = [
        "State Project",
        "Country Project",
        "Party Project",
      ].includes(projectType);
      const showDistrict = [
        "State Project",
        "Country Project",
        "Party Project",
        "General Project",
      ].includes(projectType);
      const showBlock = [
        "Assembly Project",
        "State Project",
        "Country Project",
        "General Project",
      ].includes(projectType);

      return (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-3 mt-4">
          {showCountry &&
            renderSelect(
              filters.country_id,
              (value) =>
                setFilters((prev) => ({
                  ...prev,
                  country_id: value,
                  state_id: "",
                })),
              countries,
              "All Countries",
              "All Countries",
            )}
          {showState &&
            renderSelect(
              filters.state_id,
              (value) =>
                setFilters((prev) => ({
                  ...prev,
                  state_id: value,
                  district_id: "",
                })),
              states,
              "All States",
              "All States",
              showCountry && !filters.country_id,
            )}
          {showDistrict &&
            renderSelect(
              filters.district_id,
              (value) =>
                setFilters((prev) => ({ ...prev, district_id: value })),
              districts,
              "All Districts",
              "All Districts",
              showState && !filters.state_id,
            )}
          {showBlock &&
            renderSelect(
              filters.block_id,
              (value) => setFilters((prev) => ({ ...prev, block_id: value })),
              blocks,
              "All Blocks",
              "All Blocks",
              showDistrict && !filters.district_id,
            )}
          {statusSelect}
          {projectTypeSelect}
          {projectCategorySelect}
          {fundSourceSelect}
        </div>
      );
    }

    // Default: OTHER
    return (
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-3 mt-4">
        {renderSelect(
          filters.district_id,
          (value) =>
            setFilters((prev) => ({
              ...prev,
              district_id: value,
              assembly_id: "",
              block_id: "",
            })),
          districts,
          "All Districts",
          "All Districts",
        )}
        {renderSelect(
          filters.assembly_id,
          (value) =>
            setFilters((prev) => ({
              ...prev,
              assembly_id: value,
              block_id: "",
            })),
          assemblies,
          "All Assemblies",
          "All Assemblies",
          !filters.district_id,
        )}
        {renderSelect(
          filters.block_id,
          (value) => setFilters((prev) => ({ ...prev, block_id: value })),
          blocks,
          "All Blocks",
          "All Blocks",
          !filters.assembly_id,
        )}
        {renderSelect(
          filters.panchayat_ward_id,
          (value) =>
            setFilters((prev) => ({ ...prev, panchayat_ward_id: value })),
          panchayatWards,
          "All Panchayat Wards",
          "All Panchayat Wards",
        )}
        {renderSelect(
          filters.polling_booth_id,
          (value) =>
            setFilters((prev) => ({ ...prev, polling_booth_id: value })),
          pollingBooths,
          "All Polling Booths",
          "All Polling Booths",
        )}
        {statusSelect}
        {projectTypeSelect}
        {projectCategorySelect}
        {fundSourceSelect}
      </div>
    );
  };

  const renderTabs = () => {
    if (!clientRole) return null;

    const role = clientRole.role;
    const tabs = clientRole.tabs;

    if (tabs.length === 1) {
      return (
        <div className="mt-6">
          <div className="flex items-center gap-4 mb-4">
            <h2 className="text-lg font-semibold">{tabs[0]}</h2>
            <RoleBadge role={role} />
          </div>
          {renderProjectsTable(getFilteredProjectsForTab(tabs[0]))}
        </div>
      );
    }

    return (
      <div className="mt-6">
        <div className="flex gap-2 border-b border-slate-200 dark:border-slate-700 mb-6">
          {tabs.map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`py-2 px-4 text-sm font-medium border-b-2 transition-colors cursor-pointer ${
                activeTab === tab
                  ? "border-red-600 text-red-600 dark:text-red-400 dark:border-red-400"
                  : "border-transparent text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-300"
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        {tabs.map((tab) => (
          <div key={tab} className={activeTab === tab ? "block" : "hidden"}>
            <div className="flex items-center gap-4 mb-4">
              <h2 className="text-lg font-semibold">{tab}</h2>
              <RoleBadge role={role} />
            </div>
            {activeTab === tab &&
              renderProjectsTable(getFilteredProjectsForTab(tab))}
          </div>
        ))}
      </div>
    );
  };

  const renderProjectsTable = (
    projectsToShow: DevelopmentProject[] = projects,
  ) => {
    if (loading) {
      return (
        <div className="rounded-md border">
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
                  Project Name
                </TableHead>
                <TableHead className="text-left text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                  Type
                </TableHead>
                <TableHead className="text-left text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                  Category
                </TableHead>
                <TableHead className="text-left text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                  District
                </TableHead>
                <TableHead className="text-right text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                  Budget
                </TableHead>
                <TableHead className="text-center text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                  Progress
                </TableHead>
                <TableHead className="text-left text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                  Status
                </TableHead>
                <TableHead className="text-left text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                  Fund Source
                </TableHead>
                <TableHead className="text-right text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider px-8">
                  Actions
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableSkeleton rows={5} />
          </Table>
        </div>
      );
    }

    const filteredItems = Array.isArray(projectsToShow)
      ? projectsToShow.filter(
          (item) =>
            item.project_name
              ?.toLowerCase()
              .includes(searchTerm.toLowerCase()) ||
            item.project_code?.toLowerCase().includes(searchTerm.toLowerCase()),
        )
      : [];

    if (filteredItems.length === 0) {
      return (
        <div className="text-center py-8 text-slate-500">
          {error
            ? "Unable to load data"
            : "No projects found in this category. Click 'Create Project' to add one."}
        </div>
      );
    }

    const totalPages = Math.ceil(filteredItems.length / itemsPerPage);
    const safePage = Math.min(currentPage, totalPages) || 1;
    const paginatedItems = filteredItems.slice(
      (safePage - 1) * itemsPerPage,
      safePage * itemsPerPage,
    );

    return (
      <>
        <div className="rounded-md border">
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
                  Project Name
                </TableHead>
                <TableHead className="text-left text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                  Type
                </TableHead>
                <TableHead className="text-left text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                  Category
                </TableHead>
                <TableHead className="text-left text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                  District
                </TableHead>
                <TableHead className="text-right text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                  Budget
                </TableHead>
                <TableHead className="text-center text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                  Progress
                </TableHead>
                <TableHead className="text-left text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                  Status
                </TableHead>
                <TableHead className="text-left text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                  Fund Source
                </TableHead>
                <TableHead className="text-right text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider px-8">
                  Actions
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              <AnimatePresence>
                {paginatedItems.map((item, index) => (
                  <motion.tr
                    key={item.id || index}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    transition={{ duration: 0.2, delay: index * 0.02 }}
                    className="border-b border-slate-100 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors cursor-pointer group"
                    onClick={() => handleRowClick(item.id!)}
                  >
                    <TableCell className="text-sm text-slate-500">
                      {(safePage - 1) * itemsPerPage + index + 1}
                    </TableCell>
                    <TableCell className="font-mono text-xs text-slate-600 dark:text-slate-300">
                      {item.project_code}
                    </TableCell>
                    <TableCell>
                      <span className="font-medium text-slate-900 dark:text-white group-hover:text-red-600 group-hover:underline transition-colors">
                        {item.project_name}
                      </span>
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline" className="text-xs font-normal">
                        {item.project_type || "N/A"}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <Badge
                        variant="secondary"
                        className="text-xs font-normal"
                      >
                        {item.project_category || "N/A"}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-sm text-slate-600 dark:text-slate-300">
                      {getDistrictName(item.district_id)}
                    </TableCell>
                    <TableCell className="text-right font-mono text-sm text-slate-600 dark:text-slate-300">
                      ₹{item.budget?.toLocaleString()}
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center justify-center gap-2">
                        <ProgressBar
                          value={item.progress_percentage || 0}
                          className="w-16"
                        />
                        <span className="text-xs font-medium text-slate-600 dark:text-slate-400">
                          {item.progress_percentage || 0}%
                        </span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <StatusBadge status={item.project_status} />
                    </TableCell>
                    <TableCell>
                      <FundSourceBadge source={item.fund_source} />
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex items-center justify-end gap-1">
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={(e) => {
                            e.stopPropagation();
                            openViewDialog(item);
                          }}
                          className="h-8 w-8 text-blue-600 hover:text-blue-700 hover:bg-blue-50 dark:hover:bg-blue-950/30 cursor-pointer"
                        >
                          <Eye className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={(e) => {
                            e.stopPropagation();
                            openEditDialog(item);
                          }}
                          className="h-8 w-8 text-blue-600 hover:text-blue-700 hover:bg-blue-50 dark:hover:bg-blue-950/30 cursor-pointer"
                        >
                          <Pencil className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={(e) => {
                            e.stopPropagation();
                            setDeletingId(item.id!);
                            setIsDeleteDialogOpen(true);
                          }}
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
          </Table>
        </div>

        {totalPages > 1 && (
          <div className="flex items-center justify-between mt-4">
            <p className="text-sm text-slate-500">
              Showing {(safePage - 1) * itemsPerPage + 1} to{" "}
              {Math.min(safePage * itemsPerPage, filteredItems.length)} of{" "}
              {filteredItems.length} entries
            </p>
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                disabled={safePage === 1}
                className="cursor-pointer"
              >
                <ChevronLeft className="h-4 w-4" />
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() =>
                  setCurrentPage((p) => Math.min(totalPages, p + 1))
                }
                disabled={safePage === totalPages}
                className="cursor-pointer"
              >
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
          </div>
        )}
      </>
    );
  };

  if (loadingRole) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loader2 className="h-8 w-8 animate-spin text-red-500" />
        <span className="ml-3 text-slate-500">Loading user profile...</span>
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
              onClick={() => fetchProjects()}
              className="border-red-200 text-red-600 hover:bg-red-50 cursor-pointer"
            >
              Retry Now
            </Button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-bold text-slate-900 dark:text-white tracking-tight">
              Development Projects
            </h1>
            {clientRole && <RoleBadge role={clientRole.role} />}
            {isPlatformAdmin && (
              <Badge className="bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-400">
                Platform Admin
              </Badge>
            )}
          </div>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1 flex items-center gap-2">
            <span>{clientRole?.client_name || "Client"}</span>
            {clientRole?.constituency && (
              <>
                <span>•</span>
                <span className="text-sm">{clientRole.constituency}</span>
              </>
            )}
            {clientRole?.party && (
              <>
                <span>•</span>
                <span className="text-sm">{clientRole.party}</span>
              </>
            )}
          </p>
        </div>
        <Button
          onClick={openCreateDialog}
          className="h-10 bg-red-600 hover:bg-red-700 cursor-pointer"
        >
          <Plus className="h-4 w-4 mr-2" />
          Create Project
        </Button>
      </div>

      {/* Platform Admin - Client Selection */}
      {isPlatformAdmin && (
        <Card className="border-0 shadow-sm bg-blue-50 dark:bg-blue-950/20">
          <CardContent className="p-4">
            <div className="flex items-center gap-4">
              <Building className="h-5 w-5 text-blue-600" />
              <div className="flex-1">
                <Label className="text-sm font-medium text-blue-700 dark:text-blue-400">
                  Select Client
                </Label>
                <Select
                  value={selectedClientId}
                  onValueChange={(value) => {
                    setSelectedClientId(value ?? "");
                    setProjects([]);
                    setStats(null);
                  }}
                >
                  <SelectTrigger className="w-full max-w-md bg-white dark:bg-slate-800">
                    <SelectValue placeholder="Select a client to view projects" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="">Select a client...</SelectItem>
                    {clients.map((client) => (
                      <SelectItem key={client.id} value={client.id}>
                        {client.client_name} ({client.client_code})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              {loadingClients && (
                <Loader2 className="h-5 w-5 animate-spin text-blue-500" />
              )}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Stats */}
      {loading ? (
        <StatsSkeleton />
      ) : stats ? (
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
          <Card className="border-0 shadow-sm">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-slate-500">Total Projects</p>
                  <p className="text-2xl font-bold text-slate-900 dark:text-white">
                    {stats.total_projects || 0}
                  </p>
                </div>
                <Building2 className="h-8 w-8 text-blue-500" />
              </div>
            </CardContent>
          </Card>
          <Card className="border-0 shadow-sm">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-slate-500">Completed</p>
                  <p className="text-2xl font-bold text-green-600">
                    {stats.completed || 0}
                  </p>
                </div>
                <CheckCircle className="h-8 w-8 text-green-500" />
              </div>
            </CardContent>
          </Card>
          <Card className="border-0 shadow-sm">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-slate-500">In Progress</p>
                  <p className="text-2xl font-bold text-yellow-600">
                    {stats.in_progress || 0}
                  </p>
                </div>
                <Clock className="h-8 w-8 text-yellow-500" />
              </div>
            </CardContent>
          </Card>
          <Card className="border-0 shadow-sm">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-slate-500">Delayed</p>
                  <p className="text-2xl font-bold text-red-600">
                    {stats.delayed || 0}
                  </p>
                </div>
                <AlertCircle className="h-8 w-8 text-red-500" />
              </div>
            </CardContent>
          </Card>
          <Card className="border-0 shadow-sm">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-slate-500">Avg. Progress</p>
                  <p className="text-2xl font-bold text-indigo-600">
                    {stats.average_progress || 0}%
                  </p>
                </div>
                <TrendingUp className="h-8 w-8 text-indigo-500" />
              </div>
            </CardContent>
          </Card>
        </div>
      ) : null}

      {/* Search and Filters */}
      <Card className="border-0 shadow-sm">
        <CardContent className="p-4">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
              <Input
                placeholder="Search projects..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-9 pr-10 h-10"
              />
              {searchTerm && (
                <button
                  type="button"
                  onClick={() => {
                    setSearchTerm("");
                    setCurrentPage(1);
                  }}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 transition-colors cursor-pointer p-1 rounded-md hover:bg-slate-100 dark:hover:bg-slate-800"
                  aria-label="Clear search"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>
            <Button
              variant="outline"
              onClick={() => fetchProjects()}
              className="h-10 cursor-pointer"
              disabled={loading}
            >
              <RefreshCw
                className={cn("h-4 w-4 mr-2", loading && "animate-spin")}
              />
              Refresh
            </Button>
          </div>

          {renderHierarchyFilters()}
        </CardContent>
      </Card>

      {!isPlatformAdmin || (isPlatformAdmin && selectedClientId) ? (
        renderTabs()
      ) : (
        <div className="text-center py-12 text-slate-500">
          <Building className="h-12 w-12 mx-auto mb-4 text-slate-400" />
          <p className="text-lg font-medium">
            Select a client to view projects
          </p>
          <p className="text-sm text-slate-400 mt-1">
            Please select a client from the dropdown above to see their
            development projects.
          </p>
        </div>
      )}

      {/* ============================================================
          DIALOGS
          ============================================================ */}

      {/* Create/Edit Dialog */}
      <Dialog
        open={isDialogOpen}
        onOpenChange={(open) => {
          if (!open && !submitting) {
            closeDialog();
          }
        }}
      >
        <DialogContent className="sm:max-w-[700px] max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              {editingItem
                ? "Edit Development Project"
                : "Create Development Project"}
            </DialogTitle>
            <DialogDescription>
              {editingItem
                ? "Update the project details below."
                : "Fill in the details to create a new development project."}
            </DialogDescription>
          </DialogHeader>
          {/* ===== MAIN FORM - COMPACT & BALANCED ===== */}
          <div className="space-y-4 py-4">
            {/* Row 1: Project Code & Name */}
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label htmlFor="project_code" className="text-xs font-medium">
                  Project Code <span className="text-red-500">*</span>
                </Label>
                <Input
                  id="project_code"
                  placeholder="e.g., DEV001"
                  value={formData.project_code || ""}
                  onChange={(e) => {
                    setFormData({ ...formData, project_code: e.target.value });
                    if (formErrors.project_code) {
                      setFormErrors({ ...formErrors, project_code: "" });
                    }
                  }}
                  className={cn(
                    "h-9 text-sm",
                    formErrors.project_code && "border-red-500",
                  )}
                />
                {formErrors.project_code && (
                  <p className="text-xs text-red-500">
                    {formErrors.project_code}
                  </p>
                )}
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="project_name" className="text-xs font-medium">
                  Project Name <span className="text-red-500">*</span>
                </Label>
                <Input
                  id="project_name"
                  placeholder="Enter project name"
                  value={formData.project_name || ""}
                  onChange={(e) => {
                    setFormData({ ...formData, project_name: e.target.value });
                    if (formErrors.project_name) {
                      setFormErrors({ ...formErrors, project_name: "" });
                    }
                  }}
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

            {/* Row 2: Project Type & Category */}
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label htmlFor="project_type" className="text-xs font-medium">
                  Project Type <span className="text-red-500">*</span>
                </Label>
                <Select
                  value={formData.project_type || selectedProjectType}
                  onValueChange={(value: string | null) => {
                    setFormData({ ...formData, project_type: value ?? "" });
                    setSelectedProjectType(value ?? "");
                    if (formErrors.project_type) {
                      setFormErrors({ ...formErrors, project_type: "" });
                    }
                  }}
                >
                  <SelectTrigger
                    className={cn(
                      "h-9 text-sm",
                      formErrors.project_type && "border-red-500",
                    )}
                  >
                    <SelectValue placeholder="Select Project Type" />
                  </SelectTrigger>
                  <SelectContent>
                    {availableProjectTypes.map((type) => (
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
                  htmlFor="project_category"
                  className="text-xs font-medium"
                >
                  Project Category
                </Label>
                <Select
                  value={formData.project_category || ""}
                  onValueChange={(value: string | null) => {
                    setFormData({ ...formData, project_category: value ?? "" });
                  }}
                >
                  <SelectTrigger className="h-9 text-sm">
                    <SelectValue placeholder="Select Category" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="">Select Category</SelectItem>
                    {PROJECT_CATEGORIES.map((category) => (
                      <SelectItem key={category} value={category}>
                        {category}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* Row 3: Status & Fund Source */}
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label htmlFor="project_status" className="text-xs font-medium">
                  Status
                </Label>
                <Select
                  value={formData.project_status || "Planning"}
                  onValueChange={(value: string | null) =>
                    setFormData({ ...formData, project_status: value as any })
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
              <div className="space-y-1.5">
                <Label htmlFor="fund_source" className="text-xs font-medium">
                  Fund Source <span className="text-red-500">*</span>
                </Label>
                <Select
                  value={formData.fund_source || "General"}
                  onValueChange={(value: string | null) => {
                    setFormData({ ...formData, fund_source: value ?? "" });
                    if (formErrors.fund_source) {
                      setFormErrors({ ...formErrors, fund_source: "" });
                    }
                  }}
                >
                  <SelectTrigger
                    className={cn(
                      "h-9 text-sm",
                      formErrors.fund_source && "border-red-500",
                    )}
                  >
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
                {formErrors.fund_source && (
                  <p className="text-xs text-red-500">
                    {formErrors.fund_source}
                  </p>
                )}
              </div>
            </div>

            {/* ===== LOCATION HIERARCHY ===== */}
            <div className="pt-2 border-t border-slate-200 dark:border-slate-700">
              <div className="mb-3">
                <Label className="text-sm font-semibold">
                  Location Hierarchy
                </Label>
                <p className="text-xs text-slate-400">
                  Select location details for the project
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                {/* Assembly */}
                <div className="space-y-1">
                  <Label className="text-xs font-medium text-slate-600 dark:text-slate-300">
                    Assembly{" "}
                    {["Assembly Project", "State Project"].includes(
                      selectedProjectType,
                    ) && <span className="text-red-500">*</span>}
                  </Label>
                  <Select
                    value={formData.assembly_id || ""}
                    onValueChange={(value: string | null) => {
                      setFormData({
                        ...formData,
                        assembly_id: value ?? "",
                        block_id: "",
                        panchayat_ward_id: "",
                        polling_booth_id: "",
                      });
                      if (formErrors.assembly_id) {
                        setFormErrors({ ...formErrors, assembly_id: "" });
                      }
                    }}
                    disabled={
                      !["Assembly Project", "State Project"].includes(
                        selectedProjectType,
                      )
                    }
                  >
                    <SelectTrigger
                      className={cn(
                        "h-8 text-xs",
                        formErrors.assembly_id && "border-red-500",
                        !["Assembly Project", "State Project"].includes(
                          selectedProjectType,
                        ) &&
                          "bg-slate-100 dark:bg-slate-800 cursor-not-allowed opacity-60",
                      )}
                    >
                      <SelectValue placeholder="Select Assembly" />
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
                    Block{" "}
                    {[
                      "Assembly Project",
                      "State Project",
                      "Country Project",
                      "General Project",
                    ].includes(selectedProjectType) && (
                      <span className="text-red-500">*</span>
                    )}
                  </Label>
                  <Select
                    value={formData.block_id || ""}
                    onValueChange={(value: string | null) => {
                      setFormData({
                        ...formData,
                        block_id: value ?? "",
                        panchayat_ward_id: "",
                        polling_booth_id: "",
                      });
                      if (formErrors.block_id) {
                        setFormErrors({ ...formErrors, block_id: "" });
                      }
                    }}
                    disabled={
                      ![
                        "Assembly Project",
                        "State Project",
                        "Country Project",
                        "General Project",
                      ].includes(selectedProjectType) ||
                      (!formData.assembly_id &&
                        !["Country Project", "General Project"].includes(
                          selectedProjectType,
                        ))
                    }
                  >
                    <SelectTrigger
                      className={cn(
                        "h-8 text-xs",
                        formErrors.block_id && "border-red-500",
                        (![
                          "Assembly Project",
                          "State Project",
                          "Country Project",
                          "General Project",
                        ].includes(selectedProjectType) ||
                          (!formData.assembly_id &&
                            !["Country Project", "General Project"].includes(
                              selectedProjectType,
                            ))) &&
                          "bg-slate-100 dark:bg-slate-800 cursor-not-allowed opacity-60",
                      )}
                    >
                      <SelectValue placeholder="Select Block" />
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
                    onValueChange={(value: string | null) => {
                      setFormData({
                        ...formData,
                        panchayat_ward_id: value ?? "",
                        polling_booth_id: "",
                      });
                    }}
                    disabled={
                      !["Assembly Project", "General Project"].includes(
                        selectedProjectType,
                      ) || !formData.block_id
                    }
                  >
                    <SelectTrigger
                      className={cn(
                        "h-8 text-xs",
                        (!["Assembly Project", "General Project"].includes(
                          selectedProjectType,
                        ) ||
                          !formData.block_id) &&
                          "bg-slate-100 dark:bg-slate-800 cursor-not-allowed opacity-60",
                      )}
                    >
                      <SelectValue placeholder="Select Panchayat Ward" />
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
                    onValueChange={(value: string | null) => {
                      setFormData({
                        ...formData,
                        polling_booth_id: value ?? "",
                      });
                    }}
                    disabled={
                      !["Assembly Project", "General Project"].includes(
                        selectedProjectType,
                      ) || !formData.panchayat_ward_id
                    }
                  >
                    <SelectTrigger
                      className={cn(
                        "h-8 text-xs",
                        (!["Assembly Project", "General Project"].includes(
                          selectedProjectType,
                        ) ||
                          !formData.panchayat_ward_id) &&
                          "bg-slate-100 dark:bg-slate-800 cursor-not-allowed opacity-60",
                      )}
                    >
                      <SelectValue placeholder="Select Polling Booth" />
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
                    onChange={(e) =>
                      setFormData({ ...formData, village: e.target.value })
                    }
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
                      formData.assembly_id
                        ? getDisplayName(
                            formData.assembly_id,
                            hierarchyData.assemblies,
                            "",
                          )
                        : "Select Assembly first"
                    }
                    disabled
                    className="h-8 text-xs bg-slate-50 dark:bg-slate-800 cursor-not-allowed opacity-70"
                  />
                </div>
              </div>
            </div>

            {/* ===== BUDGET & DATES ===== */}
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label htmlFor="budget" className="text-xs font-medium">
                  Budget (₹) <span className="text-red-500">*</span>
                </Label>
                <Input
                  id="budget"
                  type="number"
                  placeholder="Enter budget amount"
                  value={formData.budget || ""}
                  onChange={(e) => {
                    const val = parseFloat(e.target.value) || 0;
                    setFormData({ ...formData, budget: val });
                    if (formErrors.budget) {
                      setFormErrors({ ...formErrors, budget: "" });
                    }
                  }}
                  className={cn(
                    "h-9 text-sm",
                    formErrors.budget && "border-red-500",
                  )}
                />
                {formErrors.budget && (
                  <p className="text-xs text-red-500">{formErrors.budget}</p>
                )}
              </div>
              <div className="space-y-1.5">
                <Label
                  htmlFor="allocated_amount"
                  className="text-xs font-medium"
                >
                  Allocated Amount (₹)
                </Label>
                <Input
                  id="allocated_amount"
                  type="number"
                  placeholder="Enter allocated amount"
                  value={formData.allocated_amount || ""}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      allocated_amount: parseFloat(e.target.value) || 0,
                    })
                  }
                  className="h-9 text-sm"
                />
              </div>
            </div>

            {/* ===== DATES ===== */}
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label htmlFor="start_date" className="text-xs font-medium">
                  Start Date
                </Label>
                <Input
                  id="start_date"
                  type="date"
                  value={formData.start_date || ""}
                  onChange={(e) =>
                    setFormData({ ...formData, start_date: e.target.value })
                  }
                  className="h-9 text-sm"
                />
              </div>
              <div className="space-y-1.5">
                <Label
                  htmlFor="expected_completion"
                  className="text-xs font-medium"
                >
                  Expected Completion
                </Label>
                <Input
                  id="expected_completion"
                  type="date"
                  value={formData.expected_completion || ""}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      expected_completion: e.target.value,
                    })
                  }
                  className="h-9 text-sm"
                />
              </div>
            </div>

            {/* ===== PROGRESS ===== */}
            <div className="space-y-1.5">
              <Label
                htmlFor="progress_percentage"
                className="text-xs font-medium"
              >
                Progress (%)
              </Label>
              <Input
                id="progress_percentage"
                type="number"
                min="0"
                max="100"
                placeholder="0"
                value={formData.progress_percentage || ""}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    progress_percentage: parseFloat(e.target.value) || 0,
                  })
                }
                className="h-9 text-sm"
              />
            </div>

            {/* ===== LOCATION PICKER ===== */}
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
                    setFormData({
                      ...formData,
                      latitude: parseFloat(e.target.value) || undefined,
                    })
                  }
                  className="h-9 text-sm font-mono"
                />
                <Input
                  type="number"
                  step="any"
                  placeholder="Longitude"
                  value={formData.longitude || ""}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      longitude: parseFloat(e.target.value) || undefined,
                    })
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

            {/* ===== ADDRESS ===== */}
            <div className="space-y-1.5">
              <Label htmlFor="location_address" className="text-xs font-medium">
                Location Address
              </Label>
              <Input
                id="location_address"
                placeholder="Enter location address"
                value={formData.location_address || locationAddress || ""}
                onChange={(e) => {
                  setFormData({ ...formData, location_address: e.target.value });
                  setLocationAddress(e.target.value);
                }}
                className="h-9 text-sm"
              />
              {locationAddress && !formData.location_address && (
                <p className="text-xs text-green-600">
                  Address auto-filled from map
                </p>
              )}
            </div>

            {/* ===== DESCRIPTION ===== */}
            <div className="space-y-1.5">
              <Label htmlFor="description" className="text-xs font-medium">
                Description
              </Label>
              <Textarea
                id="description"
                placeholder="Enter project description"
                value={formData.description || ""}
                onChange={(e) =>
                  setFormData({ ...formData, description: e.target.value })
                }
                rows={3}
                className="text-sm resize-none"
              />
            </div>

            {/* ===== IMAGES ===== */}
            <ImageUploadSection
              images={formImages}
              onAddImage={handleAddImage}
              onRemoveImage={handleRemoveImage}
              onSetPrimary={handleSetPrimary}
              onUpdateCaption={handleUpdateCaption}
            />
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={closeDialog}
              disabled={submitting}
              className="cursor-pointer"
            >
              Cancel
            </Button>
            <Button
              onClick={handleSubmit}
              disabled={submitting}
              className="bg-red-600 hover:bg-red-700 text-white cursor-pointer"
            >
              {submitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {editingItem ? "Update" : "Create"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Location Picker Dialog */}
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
              onAddressChange={handleAddressChange}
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

      {/* View Dialog */}
      <Dialog open={isViewDialogOpen} onOpenChange={setIsViewDialogOpen}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle className="text-xl">
              {viewingItem?.project_name}
            </DialogTitle>
            <DialogDescription className="flex items-center gap-2 flex-wrap">
              <span className="font-mono text-xs bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded">
                {viewingItem?.project_code}
              </span>
              <StatusBadge status={viewingItem?.project_status} />
              <FundSourceBadge source={viewingItem?.fund_source} />
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <p className="text-slate-500 text-xs uppercase tracking-wider">
                  Type
                </p>
                <p className="font-medium mt-0.5">
                  {viewingItem?.project_type || "N/A"}
                </p>
              </div>
              <div>
                <p className="text-slate-500 text-xs uppercase tracking-wider">
                  Category
                </p>
                <p className="font-medium mt-0.5">
                  {viewingItem?.project_category || "N/A"}
                </p>
              </div>
              <div>
                <p className="text-slate-500 text-xs uppercase tracking-wider">
                  Progress
                </p>
                <div className="flex items-center gap-2 mt-0.5">
                  <ProgressBar
                    value={viewingItem?.progress_percentage || 0}
                    className="flex-1"
                  />
                  <span className="font-medium text-sm">
                    {viewingItem?.progress_percentage || 0}%
                  </span>
                </div>
              </div>
              <div>
                <p className="text-slate-500 text-xs uppercase tracking-wider">
                  Budget
                </p>
                <p className="font-medium font-mono mt-0.5">
                  ₹{viewingItem?.budget?.toLocaleString()}
                </p>
              </div>
              <div>
                <p className="text-slate-500 text-xs uppercase tracking-wider">
                  Allocated
                </p>
                <p className="font-medium font-mono mt-0.5">
                  ₹{viewingItem?.allocated_amount?.toLocaleString() || "N/A"}
                </p>
              </div>
              <div>
                <p className="text-slate-500 text-xs uppercase tracking-wider">
                  Fund Source
                </p>
                <p className="font-medium mt-0.5">
                  <FundSourceBadge source={viewingItem?.fund_source} />
                </p>
              </div>
              <div>
                <p className="text-slate-500 text-xs uppercase tracking-wider">
                  Start Date
                </p>
                <p className="font-medium mt-0.5">
                  {viewingItem?.start_date || "N/A"}
                </p>
              </div>
              <div className="col-span-2">
                <p className="text-slate-500 text-xs uppercase tracking-wider">
                  Expected Completion
                </p>
                <p className="font-medium mt-0.5">
                  {viewingItem?.expected_completion || "N/A"}
                </p>
              </div>
            </div>

            <div className="border-t pt-4">
              <p className="text-slate-500 text-xs uppercase tracking-wider mb-2">
                Location
              </p>
              <div className="grid grid-cols-2 gap-2 text-sm">
                <div>
                  <span className="text-slate-500">District:</span>
                  <span className="ml-1 font-medium">
                    {getDistrictName(viewingItem?.district_id || "")}
                  </span>
                </div>
                <div>
                  <span className="text-slate-500">Assembly:</span>
                  <span className="ml-1 font-medium">
                    {getAssemblyName(viewingItem?.assembly_id || "")}
                  </span>
                </div>
                <div>
                  <span className="text-slate-500">Block:</span>
                  <span className="ml-1 font-medium">
                    {getBlockName(viewingItem?.block_id || "")}
                  </span>
                </div>
                <div>
                  <span className="text-slate-500">Village:</span>
                  <span className="ml-1 font-medium">
                    {viewingItem?.village || "N/A"}
                  </span>
                </div>
                {viewingItem?.latitude && viewingItem?.longitude && (
                  <div className="col-span-2">
                    <span className="text-slate-500">Coordinates:</span>
                    <span className="ml-1 font-mono text-xs">
                      {viewingItem.latitude.toFixed(6)},{" "}
                      {viewingItem.longitude.toFixed(6)}
                    </span>
                  </div>
                )}
                {viewingItem?.panchayat_ward_id && (
                  <div className="col-span-2">
                    <span className="text-slate-500">Panchayat/Ward:</span>
                    <span className="ml-1 font-medium">
                      {getPanchayatWardName(viewingItem.panchayat_ward_id)}
                    </span>
                  </div>
                )}
                {viewingItem?.polling_booth_id && (
                  <div className="col-span-2">
                    <span className="text-slate-500">Polling Booth:</span>
                    <span className="ml-1 font-medium">
                      {getPollingBoothName(viewingItem.polling_booth_id)}
                    </span>
                  </div>
                )}
              </div>
            </div>

            {viewingItem?.description && (
              <div className="border-t pt-4">
                <p className="text-slate-500 text-xs uppercase tracking-wider mb-1">
                  Description
                </p>
                <p className="text-sm">{viewingItem.description}</p>
              </div>
            )}
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setIsViewDialogOpen(false)}
              className="cursor-pointer"
            >
              Close
            </Button>
            {viewingItem?.id && (
              <Button
                onClick={() => {
                  setIsViewDialogOpen(false);
                  openEditDialog(viewingItem);
                }}
                className="cursor-pointer"
              >
                <Pencil className="h-4 w-4 mr-2" />
                Edit
              </Button>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Dialog */}
      <Dialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>Delete Project</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete this development project? This
              action cannot be undone.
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