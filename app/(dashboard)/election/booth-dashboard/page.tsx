"use client";

import { useState, useEffect } from "react";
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

// ============================================
// 📋 TYPE DEFINITIONS
// ============================================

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

// ============================================
// 🖥️ MAIN COMPONENT
// ============================================

export default function BoothDashboard() {
  // ========== STATE ==========
  const [clients, setClients] = useState<Client[]>([]);
  const [booths, setBooths] = useState<Booth[]>([]);
  const [selectedClientId, setSelectedClientId] = useState<string>("");
  const [selectedBoothId, setSelectedBoothId] = useState<string>("");
  const [dashboard, setDashboard] = useState<DashboardData | null>(null);
  const [voters, setVoters] = useState<Voter[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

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

  const fetchBooths = async () => {
    if (!selectedClientId) return;
    try {
      // Fetch polling booths from hierarchy
      const response = await hierarchyAPI.pollingBooths.getAll();
      // Filter by client if needed, or use all
      setBooths(response || []);
      if (response?.length > 0 && !selectedBoothId) {
        setSelectedBoothId(response[0].id);
      }
    } catch (error) {
      console.error("Error fetching booths:", error);
    }
  };

  const fetchDashboard = async () => {
    if (!selectedClientId || !selectedBoothId) return;
    try {
      setLoading(true);
      const response = await boothDashboardAPI.getDashboard(
        selectedClientId,
        selectedBoothId,
      );
      setDashboard(response);
    } catch (error) {
      console.error("Error fetching dashboard:", error);
    } finally {
      setLoading(false);
    }
  };

  const fetchVoters = async () => {
    if (!selectedClientId || !selectedBoothId) return;
    try {
      const response = await boothDashboardAPI.getWithVoters(
        selectedClientId,
        selectedBoothId,
        0,
        100,
      );
      setVoters(response?.voters || []);
    } catch (error) {
      console.error("Error fetching voters:", error);
    }
  };

  const handleRefresh = async () => {
    if (!selectedClientId || !selectedBoothId) return;
    try {
      setRefreshing(true);
      await boothDashboardAPI.refreshDashboard(
        selectedClientId,
        selectedBoothId,
      );
      await fetchDashboard();
      await fetchVoters();
    } catch (error) {
      console.error("Error refreshing dashboard:", error);
    } finally {
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchClients();
  }, []);

  useEffect(() => {
    if (selectedClientId) {
      fetchBooths();
    }
  }, [selectedClientId]);

  useEffect(() => {
    if (selectedClientId && selectedBoothId) {
      fetchDashboard();
      fetchVoters();
    }
  }, [selectedClientId, selectedBoothId]);

  // ========== CHART DATA ==========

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

  // ========== RENDER ==========

  const selectedClient = clients.find((c) => c.id === selectedClientId);

  return (
    <div className="space-y-6">
      {/* ===== PAGE HEADER ===== */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white tracking-tight">
            Booth Dashboard
          </h1>
          <p className="text-slate-500 dark:text-slate-400 mt-1">
            View booth performance and voter statistics
          </p>
        </div>
        <Button
          onClick={handleRefresh}
          disabled={refreshing || !selectedClientId || !selectedBoothId}
          className="h-10"
        >
          <RefreshCw
            className={`h-4 w-4 mr-2 ${refreshing ? "animate-spin" : ""}`}
          />
          {refreshing ? "Refreshing..." : "Refresh Data"}
        </Button>
      </div>

      {/* ===== CLIENT & BOOTH SELECTOR ===== */}
      <Card className="border-0 shadow-sm">
        <CardContent className="p-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="client" className="text-sm font-medium">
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
            <div>
              <Label htmlFor="booth" className="text-sm font-medium">
                Select Booth
              </Label>
              <Select
                value={selectedBoothId || ""}
                onValueChange={(value: string | null) => {
                  if (value) setSelectedBoothId(value);
                }}
                disabled={!selectedClientId}
              >
                <SelectTrigger className="h-10 mt-1">
                  <SelectValue placeholder="Select a booth" />
                </SelectTrigger>
                <SelectContent>
                  {booths.map((booth) => (
                    <SelectItem key={booth.id} value={booth.id}>
                      {booth.name || booth.code}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* ===== CLIENT INFO ===== */}
      {selectedClient && (
        <Card className="border-0 shadow-sm bg-primary/5">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <Building className="h-5 w-5 text-primary" />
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
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          {[...Array(6)].map((_, i) => (
            <Card key={i} className="border-0 shadow-sm">
              <CardContent className="p-4">
                <Skeleton className="h-8 w-16 mx-auto" />
                <Skeleton className="h-4 w-20 mx-auto mt-2" />
              </CardContent>
            </Card>
          ))}
        </div>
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
      ) : (
        <Card className="border-0 shadow-sm">
          <CardContent className="p-8 text-center text-slate-500">
            <AlertCircle className="h-12 w-12 mx-auto text-slate-300" />
            <p className="mt-2">No dashboard data available.</p>
            <p className="text-sm">Select a client and booth to view data.</p>
          </CardContent>
        </Card>
      )}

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
              <TableRow>
                <TableHead>#</TableHead>
                <TableHead>Voter ID</TableHead>
                <TableHead>Name</TableHead>
                <TableHead>Gender</TableHead>
                <TableHead>Age</TableHead>
                <TableHead>AC</TableHead>
                <TableHead>Booth</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                <TableRow>
                  <TableCell
                    colSpan={7}
                    className="text-center py-8 text-slate-500"
                  >
                    Loading...
                  </TableCell>
                </TableRow>
              ) : voters.length === 0 ? (
                <TableRow>
                  <TableCell
                    colSpan={7}
                    className="text-center py-8 text-slate-500"
                  >
                    No voters found for this booth.
                  </TableCell>
                </TableRow>
              ) : (
                voters.map((voter, index) => (
                  <TableRow key={voter.id}>
                    <TableCell>{index + 1}</TableCell>
                    <TableCell className="font-mono text-sm">
                      {voter.voter_id}
                    </TableCell>
                    <TableCell className="font-medium">
                      {voter.name_english}
                    </TableCell>
                    <TableCell>{voter.gender}</TableCell>
                    <TableCell>{voter.age}</TableCell>
                    <TableCell>{voter.ac_no}</TableCell>
                    <TableCell>{voter.booth_no}</TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
