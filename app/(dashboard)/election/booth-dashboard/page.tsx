"use client";

import { useState, useEffect, useCallback } from "react";
import {
  RefreshCw,
  Users,
  User,
  UserX,
  BarChart3,
  PieChart,
  TrendingUp,
  Calendar,
  MapPin,
  Building,
  Award,
  AlertCircle,
  CheckCircle,
  XCircle,
  Loader2,
  WifiOff,
} from "lucide-react";
import { Button } from "@/components/ui/button";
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
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart as RePieChart,
  Pie,
  Cell,
  Legend,
} from "recharts";
import {
  clientsAPI,
  boothDashboardAPI,
  hierarchyAPI,
} from "@/app/services/api";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

interface Client {
  id: string;
  client_name: string;
  client_code: string;
}

interface Booth {
  id: string;
  name: string;
  code: string;
}

interface DashboardData {
  total_voters: number;
  male_voters: number;
  female_voters: number;
  other_voters: number;
  previous_election_year: number;
  previous_election_total_votes: number;
  previous_election_winner: string;
  previous_election_winner_party: string;
  previous_election_margin: number;
  booth_strength: number;
  worker_strength: number;
  opposition_strength: number;
  weak_areas: string;
  strong_areas: string;
  voter_demographics: string;
  booth_strength_details: string;
  last_updated: string;
}

interface Voter {
  id: string;
  voter_id: string;
  name_english: string;
  gender: string;
  age: number;
  ac_no: string;
  booth_no: string;
}

const StatsSkeleton = () => {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
      {[...Array(6)].map((_, i) => (
        <Card key={i} className="border-0 shadow-sm">
          <CardContent className="p-4">
            <div className="h-8 w-16 bg-slate-200 dark:bg-slate-700 rounded mx-auto animate-pulse" />
            <div className="h-4 w-20 bg-slate-200 dark:bg-slate-700 rounded mx-auto mt-2 animate-pulse" />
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
            <div className="h-4 w-6 bg-slate-200 dark:bg-slate-700 rounded animate-pulse" />
          </TableCell>
          <TableCell>
            <div className="h-4 w-24 bg-slate-200 dark:bg-slate-700 rounded animate-pulse" />
          </TableCell>
          <TableCell>
            <div className="h-4 w-32 bg-slate-200 dark:bg-slate-700 rounded animate-pulse" />
          </TableCell>
          <TableCell>
            <div className="h-4 w-12 bg-slate-200 dark:bg-slate-700 rounded animate-pulse" />
          </TableCell>
          <TableCell>
            <div className="h-4 w-8 bg-slate-200 dark:bg-slate-700 rounded animate-pulse" />
          </TableCell>
          <TableCell>
            <div className="h-4 w-12 bg-slate-200 dark:bg-slate-700 rounded animate-pulse" />
          </TableCell>
          <TableCell>
            <div className="h-4 w-12 bg-slate-200 dark:bg-slate-700 rounded animate-pulse" />
          </TableCell>
        </TableRow>
      ))}
    </TableBody>
  );
};

export default function BoothDashboard() {
  const [clients, setClients] = useState<Client[]>([]);
  const [booths, setBooths] = useState<Booth[]>([]);
  const [selectedClientId, setSelectedClientId] = useState<string>("");
  const [selectedBoothId, setSelectedBoothId] = useState<string>("");
  const [dashboard, setDashboard] = useState<DashboardData | null>(null);
  const [voters, setVoters] = useState<Voter[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const [retryCount, setRetryCount] = useState(0);

  const fetchClients = useCallback(async () => {
    try {
      const response = await clientsAPI.getAll(0, 100);
      setClients(response.items || []);
      if (response.items?.length > 0 && !selectedClientId) {
        setSelectedClientId(response.items[0].id);
      }
    } catch (error) {
      console.error("Error fetching clients:", error);
      toast.error("Failed to Load Clients", {
        description: "Could not load clients list.",
      });
    }
  }, [selectedClientId]);

  const fetchBooths = useCallback(async () => {
    if (!selectedClientId) return;
    try {
      const response = await hierarchyAPI.pollingBooths.getAll();
      setBooths(response || []);
      if (response?.length > 0 && !selectedBoothId) {
        setSelectedBoothId(response[0].id);
      }
    } catch (error) {
      console.error("Error fetching booths:", error);
      toast.error("Failed to Load Booths", {
        description: "Could not load booths list.",
      });
    }
  }, [selectedClientId, selectedBoothId]);

  const fetchDashboard = useCallback(async () => {
    if (!selectedClientId || !selectedBoothId) return;
    try {
      setLoading(true);
      setError(null);
      const response = await boothDashboardAPI.getDashboard(
        selectedClientId,
        selectedBoothId,
      );
      setDashboard(response);
      setRetryCount(0);
    } catch (error: any) {
      console.error("Error fetching dashboard:", error);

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
        setError("❌ Failed to load dashboard data. Please try again.");
        toast.error("Failed to Load", {
          description: "Could not load dashboard data. Please refresh.",
        });
      }
    } finally {
      setLoading(false);
    }
  }, [selectedClientId, selectedBoothId]);

  const fetchVoters = useCallback(async () => {
    if (!selectedClientId || !selectedBoothId) return;
    try {
      const response = await boothDashboardAPI.getWithVoters(
        selectedClientId,
        selectedBoothId,
        0,
        100,
      );
      // ✅ FIX: voters.items is the actual array
      setVoters(response?.voters?.items || []);
    } catch (error) {
      console.error("Error fetching voters:", error);
      setVoters([]);
    }
  }, [selectedClientId, selectedBoothId]);

  const handleRefresh = async () => {
    if (!selectedClientId || !selectedBoothId) return;
    try {
      setRefreshing(true);
      await boothDashboardAPI.refreshDashboard(
        selectedClientId,
        selectedBoothId,
      );
      toast.success("Dashboard Refreshed", {
        description: "Data has been updated successfully.",
      });
      await fetchDashboard();
      await fetchVoters();
    } catch (error) {
      console.error("Error refreshing dashboard:", error);
      toast.error("Refresh Failed", {
        description: "Could not refresh dashboard data. Please try again.",
      });
    } finally {
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchClients();
  }, [fetchClients]);

  useEffect(() => {
    if (selectedClientId) {
      fetchBooths();
    }
  }, [selectedClientId, fetchBooths]);

  useEffect(() => {
    if (selectedClientId && selectedBoothId) {
      fetchDashboard();
      fetchVoters();
    }
  }, [selectedClientId, selectedBoothId, fetchDashboard, fetchVoters]);

  useEffect(() => {
    if (error && retryCount < 3) {
      const timer = setTimeout(() => {
        setRetryCount((prev) => prev + 1);
        fetchDashboard();
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, [error, retryCount, fetchDashboard]);

  const genderData = dashboard
    ? [
        { name: "Male", value: dashboard.male_voters || 0 },
        { name: "Female", value: dashboard.female_voters || 0 },
        { name: "Other", value: dashboard.other_voters || 0 },
      ]
    : [];

  const COLORS = ["#3b82f6", "#ec4899", "#8b5cf6"];

  const strengthData = dashboard
    ? [
        { name: "Booth Strength", value: dashboard.booth_strength || 0 },
        { name: "Worker Strength", value: dashboard.worker_strength || 0 },
        { name: "Opposition", value: dashboard.opposition_strength || 0 },
      ]
    : [];

  const STRENGTH_COLORS = ["#22c55e", "#3b82f6", "#ef4444"];

  const selectedClient = clients.find((c) => c.id === selectedClientId);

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
            Booth Dashboard
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            View booth performance and voter statistics
          </p>
        </div>
        <Button
          onClick={handleRefresh}
          disabled={refreshing || !selectedClientId || !selectedBoothId}
          className="h-10 bg-red-600 hover:bg-red-700 cursor-pointer"
        >
          <RefreshCw
            className={cn("h-4 w-4 mr-2", refreshing && "animate-spin")}
          />
          {refreshing ? "Refreshing..." : "Refresh Data"}
        </Button>
      </div>

      {/* ===== CLIENT & BOOTH SELECTOR ===== */}
      <Card className="border-0 shadow-sm">
        <CardContent className="p-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="client" className="text-sm font-medium cursor-pointer">
                Select Client
              </Label>
              <Select
                value={selectedClientId || ""}
                onValueChange={(value: string | null) => {
                  if (value) {
                    setSelectedClientId(value);
                    setSelectedBoothId("");
                  }
                }}
              >
                <SelectTrigger className="h-10 mt-1 cursor-pointer">
                  <SelectValue placeholder="Select a client" />
                </SelectTrigger>
                <SelectContent>
                  {clients.map((client) => (
                    <SelectItem key={client.id} value={client.id} className="cursor-pointer">
                      {client.client_name} ({client.client_code})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label htmlFor="booth" className="text-sm font-medium cursor-pointer">
                Select Booth
              </Label>
              <Select
                value={selectedBoothId || ""}
                onValueChange={(value: string | null) => {
                  if (value) setSelectedBoothId(value);
                }}
                disabled={!selectedClientId}
              >
                <SelectTrigger className="h-10 mt-1 cursor-pointer">
                  <SelectValue placeholder="Select a booth" />
                </SelectTrigger>
                <SelectContent>
                  {booths.map((booth) => (
                    <SelectItem key={booth.id} value={booth.id} className="cursor-pointer">
                      {booth.name || booth.code}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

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
              onClick={() => fetchDashboard()}
              className="border-red-200 text-red-600 hover:bg-red-50 cursor-pointer"
            >
              Retry Now
            </Button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ===== CLIENT INFO ===== */}
      {selectedClient && !error && (
        <Card className="border-0 shadow-sm bg-red-50/50 dark:bg-red-950/20">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <Building className="h-5 w-5 text-red-600" />
              <div>
                <p className="font-semibold text-slate-900 dark:text-white">
                  {selectedClient.client_name}
                </p>
                <p className="text-sm text-slate-500 dark:text-slate-400">
                  Code: {selectedClient.client_code} • Last Updated:{" "}
                  {dashboard?.last_updated
                    ? new Date(dashboard.last_updated).toLocaleString()
                    : "N/A"}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* ===== STATS CARDS ===== */}
      {loading ? (
        <StatsSkeleton />
      ) : dashboard ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          <Card className="border-0 shadow-sm">
            <CardContent className="p-4 text-center">
              <p className="text-2xl font-bold text-blue-600">
                {dashboard.total_voters}
              </p>
              <p className="text-xs text-slate-500">Total Voters</p>
            </CardContent>
          </Card>
          <Card className="border-0 shadow-sm">
            <CardContent className="p-4 text-center">
              <p className="text-2xl font-bold text-green-600">
                {dashboard.male_voters}
              </p>
              <p className="text-xs text-slate-500">Male</p>
            </CardContent>
          </Card>
          <Card className="border-0 shadow-sm">
            <CardContent className="p-4 text-center">
              <p className="text-2xl font-bold text-pink-600">
                {dashboard.female_voters}
              </p>
              <p className="text-xs text-slate-500">Female</p>
            </CardContent>
          </Card>
          <Card className="border-0 shadow-sm">
            <CardContent className="p-4 text-center">
              <p className="text-2xl font-bold text-purple-600">
                {dashboard.booth_strength}
              </p>
              <p className="text-xs text-slate-500">Booth Strength</p>
            </CardContent>
          </Card>
          <Card className="border-0 shadow-sm">
            <CardContent className="p-4 text-center">
              <p className="text-2xl font-bold text-amber-600">
                {dashboard.worker_strength}
              </p>
              <p className="text-xs text-slate-500">Worker Strength</p>
            </CardContent>
          </Card>
          <Card className="border-0 shadow-sm">
            <CardContent className="p-4 text-center">
              <p className="text-2xl font-bold text-red-600">
                {dashboard.opposition_strength}
              </p>
              <p className="text-xs text-slate-500">Opposition</p>
            </CardContent>
          </Card>
        </div>
      ) : null}

      {/* ===== CHARTS ===== */}
      {dashboard && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {/* Gender Distribution */}
          <Card className="border-0 shadow-sm">
            <CardHeader>
              <CardTitle className="text-base font-semibold">
                Gender Distribution
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={250}>
                <RePieChart>
                  <Pie
                    data={genderData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={80}
                    paddingAngle={2}
                    dataKey="value"
                  >
                    {genderData.map((entry, index) => (
                      <Cell
                        key={`cell-${index}`}
                        fill={COLORS[index % COLORS.length]}
                      />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "white",
                      borderRadius: "8px",
                      border: "1px solid #e2e8f0",
                    }}
                  />
                  <Legend />
                </RePieChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          {/* Strength Comparison */}
          <Card className="border-0 shadow-sm">
            <CardHeader>
              <CardTitle className="text-base font-semibold">
                Strength Comparison
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={250}>
                <BarChart data={strengthData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="name" stroke="#94a3b8" fontSize={12} />
                  <YAxis stroke="#94a3b8" fontSize={12} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "white",
                      borderRadius: "8px",
                      border: "1px solid #e2e8f0",
                    }}
                  />
                  <Bar dataKey="value" radius={[4, 4, 0, 0]}>
                    {strengthData.map((entry, index) => (
                      <Cell
                        key={`cell-${index}`}
                        fill={STRENGTH_COLORS[index % STRENGTH_COLORS.length]}
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </div>
      )}

      {/* ===== AREAS & PREVIOUS ELECTION ===== */}
      {dashboard && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Card className="border-0 shadow-sm">
            <CardHeader>
              <CardTitle className="text-base font-semibold">Areas</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div>
                <p className="text-sm font-medium text-green-600">
                  Strong Areas
                </p>
                <p className="text-sm text-slate-600 dark:text-slate-400">
                  {dashboard.strong_areas || "Not specified"}
                </p>
              </div>
              <div>
                <p className="text-sm font-medium text-red-600">Weak Areas</p>
                <p className="text-sm text-slate-600 dark:text-slate-400">
                  {dashboard.weak_areas || "Not specified"}
                </p>
              </div>
              <div>
                <p className="text-sm font-medium text-slate-600">
                  Demographics
                </p>
                <p className="text-sm text-slate-600 dark:text-slate-400">
                  {dashboard.voter_demographics || "Not specified"}
                </p>
              </div>
            </CardContent>
          </Card>

          <Card className="border-0 shadow-sm">
            <CardHeader>
              <CardTitle className="text-base font-semibold">
                Previous Election
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <p className="text-sm text-slate-500">Year</p>
                  <p className="font-medium">
                    {dashboard.previous_election_year || "N/A"}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-slate-500">Total Votes</p>
                  <p className="font-medium">
                    {dashboard.previous_election_total_votes || "N/A"}
                  </p>
                </div>
              </div>
              <div>
                <p className="text-sm text-slate-500">Winner</p>
                <p className="font-medium">
                  {dashboard.previous_election_winner || "N/A"}
                  {dashboard.previous_election_winner_party && (
                    <Badge variant="outline" className="ml-2">
                      {dashboard.previous_election_winner_party}
                    </Badge>
                  )}
                </p>
              </div>
              <div>
                <p className="text-sm text-slate-500">Margin</p>
                <p className="font-medium">
                  {dashboard.previous_election_margin || "N/A"}
                </p>
              </div>
              <div>
                <p className="text-sm text-slate-500">Booth Strength Details</p>
                <p className="text-sm text-slate-600 dark:text-slate-400">
                  {dashboard.booth_strength_details || "Not specified"}
                </p>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* ===== VOTER LIST ===== */}
      <Card className="border-0 shadow-sm">
        <CardHeader>
          <CardTitle className="text-base font-semibold">
            Recent Voters
          </CardTitle>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            List of voters in this booth
          </p>
        </CardHeader>
        <CardContent className="p-0 overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow className="bg-slate-50 dark:bg-slate-800/50">
                <TableHead className="text-left text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                  #
                </TableHead>
                <TableHead className="text-left text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                  Voter ID
                </TableHead>
                <TableHead className="text-left text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                  Name
                </TableHead>
                <TableHead className="text-left text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                  Gender
                </TableHead>
                <TableHead className="text-left text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                  Age
                </TableHead>
                <TableHead className="text-left text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                  AC
                </TableHead>
                <TableHead className="text-left text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                  Booth
                </TableHead>
              </TableRow>
            </TableHeader>
            {loading ? (
              <TableSkeleton rows={5} />
            ) : voters.length === 0 ? (
              <TableBody>
                <TableRow>
                  <TableCell
                    colSpan={7}
                    className="text-center py-8 text-slate-500"
                  >
                    No voters found for this booth.
                  </TableCell>
                </TableRow>
              </TableBody>
            ) : (
              <TableBody>
                <AnimatePresence>
                  {voters.map((voter, index) => (
                    <motion.tr
                      key={voter.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      transition={{ duration: 0.2, delay: index * 0.02 }}
                      className="border-b border-slate-100 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors"
                    >
                      <TableCell className="text-sm text-slate-500">
                        {index + 1}
                      </TableCell>
                      <TableCell className="font-mono text-sm text-slate-600 dark:text-slate-300">
                        {voter.voter_id}
                      </TableCell>
                      <TableCell className="font-medium text-slate-900 dark:text-white">
                        {voter.name_english}
                      </TableCell>
                      <TableCell className="text-slate-600 dark:text-slate-300">
                        {voter.gender}
                      </TableCell>
                      <TableCell className="text-slate-600 dark:text-slate-300">
                        {voter.age}
                      </TableCell>
                      <TableCell className="text-slate-600 dark:text-slate-300">
                        {voter.ac_no}
                      </TableCell>
                      <TableCell className="text-slate-600 dark:text-slate-300">
                        {voter.booth_no}
                      </TableCell>
                    </motion.tr>
                  ))}
                </AnimatePresence>
              </TableBody>
            )}
          </Table>
        </CardContent>
      </Card>
    </motion.div>
  );
}