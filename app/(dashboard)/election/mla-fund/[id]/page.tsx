'use client';

import { useParams, useRouter } from 'next/navigation';
import { useState, useEffect } from 'react';
import { ArrowLeft, Calendar, MapPin, User, IndianRupee, Loader2, Building, FolderOpen, Edit } from 'lucide-react';
import { toast } from 'sonner';
import { motion } from 'framer-motion';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { mlaladAPI, type MlaLadProject } from '@/app/services/api';

const formatCurrency = (amount: string | number | undefined) => {
  if (!amount || amount === '0' || amount === 'NaN') return '₹0';
  const num = typeof amount === 'string' ? parseFloat(amount) : amount;
  if (isNaN(num)) return '₹0';
  
  if (num >= 10000000) {
    return `₹${(num / 10000000).toFixed(2)} Cr`;
  } else if (num >= 100000) {
    return `₹${(num / 100000).toFixed(2)} L`;
  } else if (num >= 1000) {
    return `₹${(num / 1000).toFixed(2)} K`;
  }
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(num);
};

const formatDate = (dateString?: string) => {
  if (!dateString) return 'N/A';
  return new Date(dateString).toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
};

const getStatusColor = (status: string) => {
  const map: Record<string, string> = {
    Approved: 'bg-green-100 text-green-800 border-green-200',
    'In Progress': 'bg-blue-100 text-blue-800 border-blue-200',
    Completed: 'bg-emerald-100 text-emerald-800 border-emerald-200',
    'On Hold': 'bg-yellow-100 text-yellow-800 border-yellow-200',
    Cancelled: 'bg-red-100 text-red-800 border-red-200',
    Planning: 'bg-gray-100 text-gray-800 border-gray-200',
  };
  return map[status] || 'bg-gray-100 text-gray-800 border-gray-200';
};

const DetailSkeleton = () => {
  return (
    <div className="container mx-auto p-6 max-w-4xl">
      <div className="h-10 w-32 bg-slate-200 dark:bg-slate-700 rounded animate-pulse mb-6" />
      <Card className="border-0 shadow-lg">
        <CardContent className="p-6">
          <div className="space-y-6">
            <div className="flex items-start justify-between">
              <div className="space-y-3 flex-1">
                <div className="h-8 w-3/4 bg-slate-200 dark:bg-slate-700 rounded animate-pulse" />
                <div className="h-4 w-1/3 bg-slate-200 dark:bg-slate-700 rounded animate-pulse" />
              </div>
              <div className="h-8 w-24 bg-slate-200 dark:bg-slate-700 rounded animate-pulse" />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-4">
                {[1, 2, 3, 4].map((i) => (
                  <div key={i}>
                    <div className="h-4 w-20 bg-slate-200 dark:bg-slate-700 rounded animate-pulse" />
                    <div className="h-6 w-32 bg-slate-200 dark:bg-slate-700 rounded animate-pulse mt-1" />
                  </div>
                ))}
              </div>
              <div className="space-y-4">
                {[1, 2, 3, 4].map((i) => (
                  <div key={i}>
                    <div className="h-4 w-20 bg-slate-200 dark:bg-slate-700 rounded animate-pulse" />
                    <div className="h-6 w-32 bg-slate-200 dark:bg-slate-700 rounded animate-pulse mt-1" />
                  </div>
                ))}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default function ProjectDetailPage() {
  const params = useParams();
  const router = useRouter();
  const [project, setProject] = useState<MlaLadProject | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (params.id) {
      fetchProjectDetails(params.id as string);
    }
  }, [params.id]);

  const fetchProjectDetails = async (id: string) => {
    try {
      setLoading(true);
      setError(null);
      const data = await mlaladAPI.getProject(id);
      setProject(data);
    } catch (error: any) {
      console.error('Error fetching project:', error);
      
      if (error?.response?.status === 404) {
        setError('Project not found');
        toast.error('Project not found');
      } else if (error.code === "ERR_NETWORK" || error.message === "Network Error") {
        setError('Network error. Please check your connection.');
        toast.error('Network Error', {
          description: 'Cannot connect to server.',
        });
      } else {
        setError('Failed to load project details');
        toast.error('Failed to load project details');
      }
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <DetailSkeleton />;
  }

  if (error || !project) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="container mx-auto p-6 max-w-4xl"
      >
        <Button
          variant="ghost"
          onClick={() => router.back()}
          className="mb-6 cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back to Projects
        </Button>

        <Card className="border-0 shadow-lg">
          <CardContent className="flex flex-col items-center justify-center py-16">
            <FolderOpen className="h-16 w-16 text-muted-foreground/30 mb-4" />
            <h2 className="text-2xl font-bold text-text-primary mb-2">
              {error === 'Project not found' ? 'Project Not Found' : 'Error Loading Project'}
            </h2>
            <p className="text-text-secondary mb-6 text-center max-w-md">
              {error === 'Project not found' 
                ? 'The project you are looking for does not exist or may have been deleted.'
                : error || 'Unable to load project details. Please try again.'}
            </p>
            <div className="flex gap-3">
              <Button 
                variant="outline" 
                onClick={() => router.back()}
                className="cursor-pointer"
              >
                Go Back
              </Button>
              {error !== 'Project not found' && (
                <Button 
                  onClick={() => fetchProjectDetails(params.id as string)}
                  className="cursor-pointer"
                >
                  Try Again
                </Button>
              )}
            </div>
          </CardContent>
        </Card>
      </motion.div>
    );
  }

  const progress = project.progress_percentage || 0;
  const images = project.images || [];

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="container mx-auto p-6 max-w-4xl"
    >
      {/* Back Button */}
      <Button
        variant="ghost"
        onClick={() => router.back()}
        className="mb-6 cursor-pointer hover:bg-slate-100"
      >
        <ArrowLeft className="h-4 w-4 mr-2" />
        Back to Projects
      </Button>

      {/* Project Details Card */}
      <Card className="border-0 shadow-lg">
        <CardContent className="p-6">
          {/* Header */}
          <div className="flex items-start justify-between mb-6 pb-4 border-b border-border-light">
            <div className="flex-1">
              <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
                {project.project_name}
              </h1>
              <div className="flex items-center gap-3 mt-1">
                <p className="text-sm text-slate-500">
                  Code: <span className="font-mono">{project.project_code}</span>
                </p>
                <span className="text-slate-300">|</span>
                <p className="text-sm text-slate-500">
                  Type: <span className="font-medium">{project.project_type || 'N/A'}</span>
                </p>
              </div>
            </div>
            <Badge className={`${getStatusColor(project.project_status)} px-4 py-1.5 text-sm font-medium`}>
              {project.project_status}
            </Badge>
          </div>

          {/* Main Content */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Left Column - Details */}
            <div className="lg:col-span-2 space-y-6">
              {/* Description */}
              {project.description && (
                <div>
                  <Label className="text-sm font-medium text-slate-500">Description</Label>
                  <p className="mt-1 text-slate-700 dark:text-slate-300">
                    {project.description}
                  </p>
                </div>
              )}

              {/* Location */}
              <div>
                <Label className="text-sm font-medium text-slate-500">Location Details</Label>
                <div className="mt-2 grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <p className="text-xs text-slate-400">District</p>
                    <p className="font-medium">{project.district_name || 'N/A'}</p>
                  </div>
                  <div className="space-y-1">
                    <p className="text-xs text-slate-400">Assembly</p>
                    <p className="font-medium">{project.assembly_name || 'N/A'}</p>
                  </div>
                  <div className="space-y-1">
                    <p className="text-xs text-slate-400">Block</p>
                    <p className="font-medium">{project.block_name || 'N/A'}</p>
                  </div>
                  <div className="space-y-1">
                    <p className="text-xs text-slate-400">Panchayat</p>
                    <p className="font-medium">{project.panchayat_name || 'N/A'}</p>
                  </div>
                  <div className="space-y-1">
                    <p className="text-xs text-slate-400">Polling Booth</p>
                    <p className="font-medium">{project.polling_booth_name || 'N/A'}</p>
                  </div>
                  <div className="space-y-1">
                    <p className="text-xs text-slate-400">Village</p>
                    <p className="font-medium">{project.village || 'N/A'}</p>
                  </div>
                </div>
                {project.location_address && (
                  <div className="mt-2">
                    <p className="text-xs text-slate-400">Address</p>
                    <p className="text-sm">{project.location_address}</p>
                  </div>
                )}
              </div>

              {/* Progress */}
              <div>
                <Label className="text-sm font-medium text-slate-500">Progress</Label>
                <div className="mt-2">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-sm text-slate-600">Overall Progress</span>
                    <span className="text-sm font-semibold">{progress}%</span>
                  </div>
                  <div className="w-full h-3 bg-gray-200 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-700 ${
                        progress === 100 ? 'bg-emerald-500' : 'bg-blue-500'
                      }`}
                      style={{ width: `${progress}%` }}
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Right Column - Financial & Timeline */}
            <div className="space-y-6">
              {/* Financial */}
              <div className="bg-slate-50 dark:bg-slate-800/50 rounded-lg p-4">
                <Label className="text-sm font-medium text-slate-500">Financial Details</Label>
                <div className="mt-3 space-y-3">
                  <div>
                    <p className="text-xs text-slate-400">Budget</p>
                    <p className="text-lg font-bold text-slate-900 dark:text-white">
                      {formatCurrency(project.budget ?? "")}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-slate-400">Allocated Amount</p>
                    <p className="text-lg font-bold text-emerald-600 dark:text-emerald-400">
                      {formatCurrency(project.allocated_amount ?? "")}
                    </p>
                  </div>
                </div>
              </div>

              {/* Timeline */}
              <div className="bg-slate-50 dark:bg-slate-800/50 rounded-lg p-4">
                <Label className="text-sm font-medium text-slate-500">Timeline</Label>
                <div className="mt-3 space-y-2">
                  <div className="flex justify-between">
                    <span className="text-xs text-slate-400">Start Date</span>
                    <span className="text-sm font-medium">{formatDate(project.start_date ?? "")}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-xs text-slate-400">Expected Completion</span>
                    <span className="text-sm font-medium">{formatDate(project.expected_completion ?? "")}</span>
                  </div>
                  {project.actual_completion && (
                    <div className="flex justify-between">
                      <span className="text-xs text-slate-400">Actual Completion</span>
                      <span className="text-sm font-medium text-emerald-600">
                        {formatDate(project.actual_completion)}
                      </span>
                    </div>
                  )}
                </div>
              </div>

              {/* Created Info */}
              <div className="bg-slate-50 dark:bg-slate-800/50 rounded-lg p-4">
                <Label className="text-sm font-medium text-slate-500">Project Info</Label>
                <div className="mt-3 space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-slate-400">Created</span>
                    <span>{formatDate(project.created_at)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Last Updated</span>
                    <span>{formatDate(project.updated_at)}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Images */}
          {images.length > 0 && (
            <div className="mt-6 pt-4 border-t border-border-light">
              <Label className="text-sm font-medium text-slate-500">Project Images</Label>
              <div className="flex gap-4 mt-3 flex-wrap">
                {images.map((img) => (
                  <div
                    key={img.id}
                    className="relative group rounded-lg overflow-hidden border border-border-light"
                  >
                    <img
                      src={img.image_url}
                      alt={project.project_name}
                      className="h-48 w-auto object-cover transition-transform duration-300 group-hover:scale-105"
                      onError={(e) => {
                        e.currentTarget.style.display = 'none';
                      }}
                    />
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Map Location */}
          {project.latitude && project.longitude && (
            <div className="mt-6 pt-4 border-t border-border-light">
              <Label className="text-sm font-medium text-slate-500">Location Map</Label>
              <div className="mt-3 p-4 bg-slate-50 dark:bg-slate-800/50 rounded-lg">
                <div className="flex items-center gap-4">
                  <MapPin className="h-5 w-5 text-red-500" />
                  <div>
                    <p className="text-sm">
                      <span className="text-slate-500">Latitude:</span>{' '}
                      <span className="font-medium">{project.latitude}</span>
                    </p>
                    <p className="text-sm">
                      <span className="text-slate-500">Longitude:</span>{' '}
                      <span className="font-medium">{project.longitude}</span>
                    </p>
                    <a
                      href={`https://www.google.com/maps?q=${project.latitude},${project.longitude}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-sm text-blue-600 hover:underline mt-1 inline-block"
                    >
                      View on Google Maps →
                    </a>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Action Buttons */}
          <div className="mt-6 pt-4 border-t border-border-light flex gap-3">
            <Button
              variant="outline"
              onClick={() => router.back()}
              className="cursor-pointer"
            >
              Close
            </Button>
            <Button
              variant="outline"
              className="cursor-pointer"
              onClick={() => {
                toast.info('Edit functionality coming soon');
              }}
            >
              <Edit className="h-4 w-4 mr-2" />
              Edit Project
            </Button>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}