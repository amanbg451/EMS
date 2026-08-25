"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import type { ElementType, ReactNode } from "react";
import { motion } from "framer-motion";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  AlertTriangle,
  Calendar,
  Download,
  MapPin,
  RefreshCw,
  TrendingUp,
  UserCheck,
  Users,
  UserX,
  Vote,
} from "lucide-react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { AnimatedCard } from "@/components/common/AnimatedCard";
import { AnimatedButton } from "@/components/common/AnimatedButton";
import { FadeIn } from "@/components/common/FadeIn";

type DistributionItem = {
  caste?: string;
  booth_no?: string | number;
  booth_name?: string;
  ac_no?: string | number;
  ac_name?: string;
  count: number;
};

type DashboardStats = {
  total_voters: number;
  active_voters: number;
  inactive_voters: number;
  gender: { male: number; female: number; other: number };
  age: {
    age_18_22: number;
    age_23_30: number;
    age_31_40: number;
    age_41_50: number;
    age_51_60: number;
    age_61_plus: number;
    avg_age: number;
  };
  voter_status: {
    voted: number;
    not_voted: number;
    pending: number;
    absent: number;
    rejected: number;
  };
  vote_status: {
    favor: number;
    not_favor: number;
    neutral: number;
    undecided: number;
    not_contacted: number;
  };
  top_castes: DistributionItem[];
  booth_distribution: DistributionItem[];
  ac_distribution: DistributionItem[];
  last_calculated: string;
  client_id: string;
};

type ApiResponse = {
  success: boolean;
  message?: string;
  data: DashboardStats;
  cached?: boolean;
};

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL ?? "https://jansetu.leadtech.in";
const DEFAULT_CLIENT_ID =
  process.env.NEXT_PUBLIC_CLIENT_ID ?? "b29fe391-f801-4e8f-baaf-cd1e76fd95b5";

const COLORS = {
  red: "#dc2626",
  green: "#16a34a",
  amber: "#d97706",
  blue: "#2563eb",
  purple: "#7c3aed",
  slate: "#64748b",
};

const numberFormatter = new Intl.NumberFormat("en-IN");
const formatNumber = (value: number | undefined | null) =>
  numberFormatter.format(Number(value ?? 0));
const percentage = (value: number, total: number) =>
  total > 0 ? `${((value / total) * 100).toFixed(1)}%` : "0.0%";

function getAccessToken() {
  if (typeof window === "undefined") return "";

  // Keep the token out of source code. Adjust these keys to match your auth flow.
  return (
    localStorage.getItem("access_token") ??
    localStorage.getItem("token") ??
    localStorage.getItem("authToken") ??
    ""
  );
}

function formatCalculatedDate(value?: string) {
  if (!value) return "Not available";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleString("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

function downloadCsv(stats: DashboardStats) {
  const rows = [
    ["Metric", "Value"],
    ["Total voters", stats.total_voters],
    ["Active voters", stats.active_voters],
    ["Inactive voters", stats.inactive_voters],
    ["Average age", stats.age.avg_age],
    ["Voted", stats.voter_status.voted],
    ["Not voted", stats.voter_status.not_voted],
    ["Pending", stats.voter_status.pending],
    ["Absent", stats.voter_status.absent],
    ["Rejected", stats.voter_status.rejected],
    ["In favour", stats.vote_status.favor],
    ["Not in favour", stats.vote_status.not_favor],
    ["Neutral", stats.vote_status.neutral],
    ["Undecided", stats.vote_status.undecided],
    ["Not contacted", stats.vote_status.not_contacted],
  ];

  const csv = rows
    .map((row) =>
      row.map((cell) => `"${String(cell).replaceAll('"', '""')}"`).join(","),
    )
    .join("\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `election-dashboard-${new Date().toISOString().slice(0, 10)}.csv`;
  link.click();
  URL.revokeObjectURL(url);
}

function StatCard({
  title,
  value,
  description,
  icon: Icon,
  iconClassName = "text-red-600 dark:text-red-400",
  index,
}: {
  title: string;
  value: string;
  description: string;
  icon: ElementType;
  iconClassName?: string;
  index: number;
}) {
  return (
    <AnimatedCard hoverScale={1.02} className="border-0 shadow-sm">
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: index * 0.05, duration: 0.35 }}
      >
        <CardContent className="p-4 md:p-5">
          <div className="flex items-center justify-between gap-3">
            <div className="min-w-0 flex-1">
              <p className="text-xs font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400">
                {title}
              </p>
              <p className="mt-1 text-xl font-bold text-slate-900 dark:text-white md:text-2xl">
                {value}
              </p>
              <p className="mt-1 text-xs text-slate-400">{description}</p>
            </div>
            <div className="flex-shrink-0 rounded-xl bg-red-50 p-2.5 dark:bg-red-950/30">
              <Icon className={cn("h-5 w-5", iconClassName)} />
            </div>
          </div>
        </CardContent>
      </motion.div>
    </AnimatedCard>
  );
}

function ChartCard({
  title,
  description,
  children,
}: {
  title: string;
  description: string;
  children: ReactNode;
}) {
  return (
    <Card className="border-0 shadow-sm">
      <CardHeader className="pb-2">
        <CardTitle className="text-sm font-semibold">{title}</CardTitle>
        <CardDescription className="text-xs">{description}</CardDescription>
      </CardHeader>
      <CardContent>{children}</CardContent>
    </Card>
  );
}

const chartTooltipStyle = {
  backgroundColor: "white",
  borderRadius: "8px",
  border: "1px solid #e2e8f0",
  fontSize: "12px",
};

export default function ElectionDashboardPage() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchStats = useCallback(async (forceRecalculate = false) => {
    setError(null);
    setIsRefreshing(true);

    try {
      const token = getAccessToken();
      const query = new URLSearchParams({
        use_cache: String(!forceRecalculate),
        force_recalculate: String(forceRecalculate),
      });
      const response = await fetch(
        `${API_BASE_URL}/api/dashboard/stats/${DEFAULT_CLIENT_ID}?${query.toString()}`,
        {
          method: "GET",
          headers: {
            Accept: "application/json",
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
          },
          cache: "no-store",
        },
      );

      const payload = (await response.json()) as
        | ApiResponse
        | { detail?: unknown };
      if (!response.ok) {
        const detail = "detail" in payload ? payload.detail : undefined;
        throw new Error(
          typeof detail === "string"
            ? detail
            : `Dashboard request failed with status ${response.status}`,
        );
      }
      if (!(payload as ApiResponse).success || !(payload as ApiResponse).data) {
        throw new Error(
          (payload as ApiResponse).message ?? "Invalid dashboard response",
        );
      }
      setStats((payload as ApiResponse).data);
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "Unable to load dashboard statistics",
      );
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  }, []);

  useEffect(() => {
    void fetchStats();
  }, [fetchStats]);

  const ageData = useMemo(
    () =>
      stats
        ? [
            { name: "18–22", value: stats.age.age_18_22 },
            { name: "23–30", value: stats.age.age_23_30 },
            { name: "31–40", value: stats.age.age_31_40 },
            { name: "41–50", value: stats.age.age_41_50 },
            { name: "51–60", value: stats.age.age_51_60 },
            { name: "61+", value: stats.age.age_61_plus },
          ]
        : [],
    [stats],
  );

  const genderData = useMemo(
    () =>
      stats
        ? [
            { name: "Male", value: stats.gender.male },
            { name: "Female", value: stats.gender.female },
            { name: "Other", value: stats.gender.other },
          ]
        : [],
    [stats],
  );

  const voterStatusData = useMemo(
    () =>
      stats
        ? [
            {
              name: "Voted",
              value: stats.voter_status.voted,
              fill: COLORS.green,
            },
            {
              name: "Not voted",
              value: stats.voter_status.not_voted,
              fill: COLORS.blue,
            },
            {
              name: "Pending",
              value: stats.voter_status.pending,
              fill: COLORS.amber,
            },
            {
              name: "Absent",
              value: stats.voter_status.absent,
              fill: COLORS.slate,
            },
            {
              name: "Rejected",
              value: stats.voter_status.rejected,
              fill: COLORS.red,
            },
          ]
        : [],
    [stats],
  );

  const voteStatusData = useMemo(
    () =>
      stats
        ? [
            {
              name: "In favour",
              value: stats.vote_status.favor,
              fill: COLORS.green,
            },
            {
              name: "Not in favour",
              value: stats.vote_status.not_favor,
              fill: COLORS.red,
            },
            {
              name: "Neutral",
              value: stats.vote_status.neutral,
              fill: COLORS.slate,
            },
            {
              name: "Undecided",
              value: stats.vote_status.undecided,
              fill: COLORS.purple,
            },
            {
              name: "Not contacted",
              value: stats.vote_status.not_contacted,
              fill: COLORS.amber,
            },
          ]
        : [],
    [stats],
  );

  const boothData = useMemo(
    () =>
      (stats?.booth_distribution ?? []).slice(0, 12).map((booth) => ({
        name: `Booth ${booth.booth_no ?? "—"}`,
        count: booth.count,
        fullName: booth.booth_name ?? "Unnamed booth",
      })),
    [stats],
  );

  const casteData = stats?.top_castes ?? [];
  const acData = stats?.ac_distribution ?? [];

  if (isLoading) {
    return (
      <div className="flex min-h-[420px] items-center justify-center">
        <RefreshCw
          className="h-7 w-7 animate-spin text-red-600"
          aria-label="Loading"
        />
      </div>
    );
  }

  if (error && !stats) {
    return (
      <Card className="border-0 shadow-sm">
        <CardContent className="flex flex-col items-center justify-center gap-4 p-10 text-center">
          <AlertTriangle className="h-10 w-10 text-red-600" />
          <div>
            <h2 className="font-semibold text-slate-900 dark:text-white">
              Could not load dashboard
            </h2>
            <p className="mt-1 text-sm text-slate-500">{error}</p>
          </div>
          <AnimatedButton
            onClick={() => void fetchStats()}
            className="bg-red-600 hover:bg-red-700"
          >
            <RefreshCw className="mr-2 h-4 w-4" /> Try again
          </AnimatedButton>
        </CardContent>
      </Card>
    );
  }

  if (!stats) return null;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="space-y-6"
    >
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between"
      >
        <div>
          <h1 className="text-xl font-bold text-slate-900 dark:text-white md:text-2xl">
            Election Dashboard
          </h1>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Client ID: {stats.client_id} · Last calculated:{" "}
            {formatCalculatedDate(stats.last_calculated)}
            {error ? " · Showing the last successful response" : ""}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <AnimatedButton
            variant="outline"
            size="sm"
            className="h-9"
            onClick={() => void fetchStats(true)}
            disabled={isRefreshing}
          >
            <RefreshCw
              className={cn("mr-2 h-4 w-4", isRefreshing && "animate-spin")}
            />
            Refresh
          </AnimatedButton>
          <AnimatedButton
            size="sm"
            className="h-9 bg-red-600 hover:bg-red-700"
            onClick={() => downloadCsv(stats)}
          >
            <Download className="mr-2 h-4 w-4" /> Export
          </AnimatedButton>
        </div>
      </motion.div>

      <div className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-6">
        <StatCard
          index={0}
          title="Total Voters"
          value={formatNumber(stats.total_voters)}
          description="Registered voters"
          icon={Users}
        />
        <StatCard
          index={1}
          title="Active Voters"
          value={formatNumber(stats.active_voters)}
          description={`${percentage(stats.active_voters, stats.total_voters)} of total`}
          icon={UserCheck}
          iconClassName="text-green-600 dark:text-green-400"
        />
        <StatCard
          index={2}
          title="Inactive Voters"
          value={formatNumber(stats.inactive_voters)}
          description={`${percentage(stats.inactive_voters, stats.total_voters)} of total`}
          icon={UserX}
          iconClassName="text-slate-600 dark:text-slate-400"
        />
        <StatCard
          index={3}
          title="Voted"
          value={formatNumber(stats.voter_status.voted)}
          description={`${percentage(stats.voter_status.voted, stats.total_voters)} of total`}
          icon={Vote}
          iconClassName="text-blue-600 dark:text-blue-400"
        />
        <StatCard
          index={4}
          title="Pending"
          value={formatNumber(stats.voter_status.pending)}
          description={`${percentage(stats.voter_status.pending, stats.total_voters)} of total`}
          icon={AlertTriangle}
          iconClassName="text-amber-600 dark:text-amber-400"
        />
        <StatCard
          index={5}
          title="Average Age"
          value={stats.age.avg_age.toFixed(1)}
          description="Years"
          icon={Calendar}
          iconClassName="text-purple-600 dark:text-purple-400"
        />
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <FadeIn delay={0.2}>
          <ChartCard
            title="Age Demographics"
            description="Distribution of voters by age group"
          >
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={ageData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="name" stroke="#94a3b8" fontSize={11} />
                <YAxis
                  stroke="#94a3b8"
                  fontSize={11}
                  tickFormatter={formatNumber}
                />
                <Tooltip
                  contentStyle={chartTooltipStyle}
                  formatter={(value) => formatNumber(Number(value))}
                />
                <Bar
                  dataKey="value"
                  name="Voters"
                  fill={COLORS.red}
                  radius={[4, 4, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </ChartCard>
        </FadeIn>

        <FadeIn delay={0.3}>
          <ChartCard
            title="Gender Demographics"
            description="Gender distribution across the voter base"
          >
            <ResponsiveContainer width="100%" height={280}>
              <PieChart>
                <Pie
                  data={genderData}
                  cx="50%"
                  cy="46%"
                  innerRadius={58}
                  outerRadius={92}
                  paddingAngle={3}
                  dataKey="value"
                  nameKey="name"
                >
                  {genderData.map((entry, index) => (
                    <Cell
                      key={entry.name}
                      fill={[COLORS.blue, COLORS.red, COLORS.purple][index]}
                    />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={chartTooltipStyle}
                  formatter={(value) => formatNumber(Number(value))}
                />
                <Legend
                  verticalAlign="bottom"
                  height={32}
                  formatter={(value) => (
                    <span className="text-xs text-slate-600">{value}</span>
                  )}
                />
              </PieChart>
            </ResponsiveContainer>
          </ChartCard>
        </FadeIn>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <FadeIn delay={0.4}>
          <ChartCard title="Voter Status" description="Current voting progress">
            <ResponsiveContainer width="100%" height={280}>
              <BarChart
                data={voterStatusData}
                layout="vertical"
                margin={{ left: 12, right: 16 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis
                  type="number"
                  stroke="#94a3b8"
                  fontSize={11}
                  tickFormatter={formatNumber}
                />
                <YAxis
                  type="category"
                  dataKey="name"
                  width={78}
                  stroke="#94a3b8"
                  fontSize={11}
                />
                <Tooltip
                  contentStyle={chartTooltipStyle}
                  formatter={(value) => formatNumber(Number(value))}
                />
                <Bar dataKey="value" name="Voters" radius={[0, 4, 4, 0]}>
                  {voterStatusData.map((entry) => (
                    <Cell key={entry.name} fill={entry.fill} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </ChartCard>
        </FadeIn>

        <FadeIn delay={0.5}>
          <ChartCard
            title="Vote Preference"
            description="Contact and preference status"
          >
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={voteStatusData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis
                  dataKey="name"
                  stroke="#94a3b8"
                  fontSize={10}
                  interval={0}
                  angle={-18}
                  textAnchor="end"
                  height={55}
                />
                <YAxis
                  stroke="#94a3b8"
                  fontSize={11}
                  tickFormatter={formatNumber}
                />
                <Tooltip
                  contentStyle={chartTooltipStyle}
                  formatter={(value) => formatNumber(Number(value))}
                />
                <Bar dataKey="value" name="Voters" radius={[4, 4, 0, 0]}>
                  {voteStatusData.map((entry) => (
                    <Cell key={entry.name} fill={entry.fill} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </ChartCard>
        </FadeIn>
      </div>

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
        <FadeIn delay={0.6}>
          <ChartCard
            title="Top Booths"
            description="Highest voter concentration by booth"
          >
            {boothData.length ? (
              <ResponsiveContainer width="100%" height={360}>
                <BarChart
                  data={boothData}
                  layout="vertical"
                  margin={{ left: 8, right: 16 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis
                    type="number"
                    stroke="#94a3b8"
                    fontSize={11}
                    tickFormatter={formatNumber}
                  />
                  <YAxis
                    type="category"
                    dataKey="name"
                    width={72}
                    stroke="#94a3b8"
                    fontSize={10}
                  />
                  <Tooltip
                    contentStyle={chartTooltipStyle}
                    formatter={(value) => formatNumber(Number(value))}
                    labelFormatter={(_, payload) =>
                      payload?.[0]?.payload?.fullName ?? ""
                    }
                  />
                  <Bar
                    dataKey="count"
                    name="Voters"
                    fill={COLORS.red}
                    radius={[0, 4, 4, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <EmptyState />
            )}
          </ChartCard>
        </FadeIn>

        <FadeIn delay={0.7}>
          <ChartCard
            title="Top Castes"
            description="Caste distribution returned by the API"
          >
            <div className="space-y-3 pt-2">
              {casteData.slice(0, 10).map((item, index) => (
                <div key={`${item.caste}-${index}`}>
                  <div className="mb-1 flex justify-between text-xs">
                    <span className="max-w-[70%] truncate text-slate-600 dark:text-slate-300">
                      {item.caste || "Unknown"}
                    </span>
                    <span className="font-medium text-slate-900 dark:text-white">
                      {formatNumber(item.count)}
                    </span>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                    <div
                      className="h-full rounded-full bg-red-600"
                      style={{
                        width: `${Math.min(100, (item.count / Math.max(casteData[0]?.count ?? 1, 1)) * 100)}%`,
                      }}
                    />
                  </div>
                </div>
              ))}
              {!casteData.length && <EmptyState />}
            </div>
          </ChartCard>
        </FadeIn>

        <FadeIn delay={0.8}>
          <ChartCard
            title="Assembly Constituencies"
            description="Voter distribution by AC"
          >
            <div className="space-y-3 pt-2">
              {acData.map((item, index) => (
                <div
                  key={`${item.ac_no}-${index}`}
                  className="rounded-lg border border-slate-100 p-3 dark:border-slate-800"
                >
                  <div className="flex items-center gap-2">
                    <MapPin className="h-4 w-4 text-red-600" />
                    <span className="text-sm font-medium text-slate-900 dark:text-white">
                      {item.ac_name || item.ac_no || "Unknown AC"}
                    </span>
                  </div>
                  <p className="mt-1 pl-6 text-xs text-slate-500">
                    {formatNumber(item.count)} voters
                  </p>
                </div>
              ))}
              {!acData.length && <EmptyState />}
            </div>
          </ChartCard>
        </FadeIn>
      </div>
    </motion.div>
  );
}

function EmptyState() {
  return (
    <p className="py-8 text-center text-sm text-slate-400">
      No data available.
    </p>
  );
}
