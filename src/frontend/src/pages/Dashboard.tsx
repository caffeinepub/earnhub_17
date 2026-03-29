import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import {
  ArrowUpRight,
  CheckCircle2,
  ChevronDown,
  Clock,
  Copy,
  DollarSign,
  Loader2,
  TrendingUp,
  Users,
  Zap,
} from "lucide-react";
import { useState } from "react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { toast } from "sonner";
import type { Activity, Task } from "../backend";
import {
  useActivity,
  useCompleteTask,
  useProfile,
  useReferralCode,
  useRequestPayout,
  useTasks,
} from "../hooks/useQueries";

const EARNINGS_DATA = [
  { month: "Sep", earnings: 120 },
  { month: "Oct", earnings: 210 },
  { month: "Nov", earnings: 165 },
  { month: "Dec", earnings: 290 },
  { month: "Jan", earnings: 340 },
  { month: "Feb", earnings: 280 },
  { month: "Mar", earnings: 420 },
];

const TASK_ICONS: Record<string, string> = {
  survey: "📊",
  social: "📱",
  video: "🎬",
  review: "⭐",
  referral: "👥",
  data: "🗂️",
  default: "✅",
};

function getTaskIcon(category: string) {
  return TASK_ICONS[category.toLowerCase()] ?? TASK_ICONS.default;
}

const SAMPLE_TASKS: Task[] = [
  {
    id: BigInt(1),
    title: "Complete Market Survey",
    description: "Share your opinions on consumer products and trends.",
    category: "survey",
    reward: BigInt(250),
    estimatedTime: BigInt(15),
  },
  {
    id: BigInt(2),
    title: "Follow & Engage on Twitter",
    description: "Follow 3 accounts and like/retweet their latest posts.",
    category: "social",
    reward: BigInt(150),
    estimatedTime: BigInt(5),
  },
  {
    id: BigInt(3),
    title: "Watch Sponsored Video",
    description: "Watch a 90-second product demo and answer questions.",
    category: "video",
    reward: BigInt(100),
    estimatedTime: BigInt(10),
  },
  {
    id: BigInt(4),
    title: "App Store Review",
    description: "Download, try, and write an honest app review.",
    category: "review",
    reward: BigInt(350),
    estimatedTime: BigInt(20),
  },
  {
    id: BigInt(5),
    title: "Data Entry Task",
    description: "Transcribe receipts into a structured spreadsheet.",
    category: "data",
    reward: BigInt(500),
    estimatedTime: BigInt(30),
  },
  {
    id: BigInt(6),
    title: "Referral Challenge",
    description:
      "Invite 2 friends and earn when they complete their first task.",
    category: "referral",
    reward: BigInt(800),
    estimatedTime: BigInt(0),
  },
];

const SKELETON_IDS = ["sk1", "sk2", "sk3", "sk4", "sk5", "sk6"];

function StatCard({
  label,
  value,
  icon: Icon,
  loading,
  color = "primary",
}: {
  label: string;
  value: string;
  icon: React.ElementType;
  loading: boolean;
  color?: "primary" | "accent";
}) {
  return (
    <Card className="bg-card border-border">
      <CardContent className="p-5">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-xs text-muted-foreground mb-1">{label}</p>
            {loading ? (
              <Skeleton className="h-7 w-24" />
            ) : (
              <p
                className={cn(
                  "text-xl font-bold",
                  color === "accent" ? "text-accent" : "text-primary",
                )}
              >
                {value}
              </p>
            )}
          </div>
          <div
            className={cn(
              "w-9 h-9 rounded-lg flex items-center justify-center",
              color === "accent" ? "bg-accent/10" : "bg-primary/10",
            )}
          >
            <Icon
              className={cn(
                "w-4 h-4",
                color === "accent" ? "text-accent" : "text-primary",
              )}
            />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

function TaskCard({
  task,
  onStart,
  loading,
}: { task: Task; onStart: () => void; loading: boolean }) {
  const dollars = (Number(task.reward) / 100).toFixed(2);
  const mins = Number(task.estimatedTime);
  return (
    <Card className="bg-card border-border hover:border-primary/30 transition-colors">
      <CardContent className="p-5">
        <div className="flex items-start justify-between mb-3">
          <div className="flex items-center gap-2">
            <span className="text-xl">{getTaskIcon(task.category)}</span>
            <span className="text-xs text-muted-foreground capitalize">
              {task.category}
            </span>
          </div>
          <Badge className="bg-accent/15 text-accent border-accent/30 text-xs font-bold">
            +${dollars}
          </Badge>
        </div>
        <h3 className="text-sm font-semibold text-foreground mb-1.5 leading-snug">
          {task.title}
        </h3>
        <p className="text-xs text-muted-foreground mb-4 line-clamp-2">
          {task.description}
        </p>
        <div className="flex items-center justify-between text-xs text-muted-foreground mb-4">
          <div className="flex items-center gap-1">
            <Clock className="w-3 h-3" />
            {mins > 0 ? `${mins} min` : "Varies"}
          </div>
          <div className="flex items-center gap-1 text-accent">
            <DollarSign className="w-3 h-3" />${dollars}
          </div>
        </div>
        <Button
          className="w-full h-8 text-xs font-semibold bg-primary/15 text-primary hover:bg-primary/25 border border-primary/20"
          variant="ghost"
          onClick={onStart}
          disabled={loading}
          data-ocid={`task.${task.id}.button`}
        >
          {loading ? (
            <Loader2 className="w-3 h-3 animate-spin" />
          ) : (
            "Start Task"
          )}
        </Button>
      </CardContent>
    </Card>
  );
}

function ActivityRow({
  activity,
  index,
}: { activity: Activity; index: number }) {
  const isTask = activity.details.__kind__ === "taskCompletion";
  const amount = isTask
    ? Number((activity.details as any).taskCompletion.reward)
    : Number((activity.details as any).payout.amount);
  const dollars = (amount / 100).toFixed(2);
  const date = new Date(Number(activity.timestamp / BigInt(1_000_000)));
  return (
    <div
      data-ocid={`activity.item.${index}`}
      className="flex items-center justify-between py-3 border-b border-border last:border-0"
    >
      <div className="flex items-center gap-3">
        <div
          className={cn(
            "w-8 h-8 rounded-lg flex items-center justify-center text-sm",
            isTask ? "bg-primary/10" : "bg-accent/10",
          )}
        >
          {isTask ? "✅" : "💸"}
        </div>
        <div>
          <p className="text-sm font-medium text-foreground">
            {isTask ? "Task Completed" : "Payout Requested"}
          </p>
          <p className="text-xs text-muted-foreground">
            {date.toLocaleDateString(undefined, {
              month: "short",
              day: "numeric",
            })}
          </p>
        </div>
      </div>
      <span
        className={cn(
          "text-sm font-semibold",
          isTask ? "text-accent" : "text-primary",
        )}
      >
        {isTask ? "+" : "-"}${dollars}
      </span>
    </div>
  );
}

export default function Dashboard() {
  const { data: profile, isLoading: profileLoading } = useProfile();
  const { data: tasks, isLoading: tasksLoading } = useTasks();
  const { data: activity, isLoading: activityLoading } = useActivity();
  const { data: referralCode } = useReferralCode();
  const completeTask = useCompleteTask();
  const requestPayout = useRequestPayout();
  const [showAllTasks, setShowAllTasks] = useState(false);
  const [payoutAmount, setPayoutAmount] = useState("");

  const allTasks = tasks && tasks.length > 0 ? tasks : SAMPLE_TASKS;
  const displayedTasks = showAllTasks ? allTasks : allTasks.slice(0, 6);

  const totalEarned = profile
    ? (Number(profile.earnings) / 100).toFixed(2)
    : "0.00";
  const pendingBalance = profile
    ? (Number(profile.pendingBalance) / 100).toFixed(2)
    : "0.00";
  const completedTasks = profile ? Number(profile.completedTasks) : 0;
  const activeReferrals = profile ? Number(profile.activeReferrals) : 0;

  const handleStartTask = async (taskId: bigint) => {
    try {
      await completeTask.mutateAsync(taskId);
      toast.success("Task completed! Reward credited.");
    } catch {
      toast.error("Failed to complete task. Please try again.");
    }
  };

  const handlePayout = async () => {
    const cents = Math.round(Number.parseFloat(payoutAmount) * 100);
    if (!cents || cents <= 0) {
      toast.error("Enter a valid amount.");
      return;
    }
    try {
      await requestPayout.mutateAsync(BigInt(cents));
      toast.success("Payout request submitted!");
      setPayoutAmount("");
    } catch {
      toast.error("Payout request failed.");
    }
  };

  const handleCopyReferral = () => {
    const code = referralCode || "EARN-XXXX";
    navigator.clipboard.writeText(code);
    toast.success("Referral code copied!");
  };

  return (
    <div className="p-6 space-y-6 max-w-[1400px] mx-auto">
      {/* Page title */}
      <div>
        <h1 className="text-2xl font-bold text-foreground">Dashboard</h1>
        <p className="text-sm text-muted-foreground">
          Welcome back! Here's your earning overview.
        </p>
      </div>

      {/* Hero welcome banner */}
      <div className="relative overflow-hidden rounded-xl border border-primary/20 bg-gradient-to-r from-primary/15 via-primary/5 to-transparent p-6 glow-teal">
        <div className="absolute inset-0 bg-gradient-to-r from-primary/10 to-transparent pointer-events-none" />
        <div className="relative flex items-center justify-between">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <Zap className="w-4 h-4 text-primary" />
              <span className="text-xs font-medium text-primary">
                Active &amp; Earning
              </span>
            </div>
            <h2 className="text-xl font-bold text-foreground mb-1">
              Ready to earn more today?
            </h2>
            <p className="text-sm text-muted-foreground">
              Complete tasks and grow your balance. {allTasks.length} tasks
              available right now.
            </p>
          </div>
          <Button
            className="bg-primary text-primary-foreground hover:bg-primary/90 font-semibold"
            data-ocid="dashboard.view_earnings.button"
          >
            <TrendingUp className="w-4 h-4 mr-2" />
            View Earnings
          </Button>
        </div>
      </div>

      {/* Stats row */}
      <div
        className="grid grid-cols-2 lg:grid-cols-4 gap-4"
        data-ocid="dashboard.stats.section"
      >
        <StatCard
          label="Total Earned"
          value={`$${totalEarned}`}
          icon={DollarSign}
          loading={profileLoading}
          color="primary"
        />
        <StatCard
          label="Pending Balance"
          value={`$${pendingBalance}`}
          icon={Clock}
          loading={profileLoading}
          color="accent"
        />
        <StatCard
          label="Completed Tasks"
          value={completedTasks.toString()}
          icon={CheckCircle2}
          loading={profileLoading}
          color="primary"
        />
        <StatCard
          label="Active Referrals"
          value={activeReferrals.toString()}
          icon={Users}
          loading={profileLoading}
          color="accent"
        />
      </div>

      {/* Tasks grid */}
      <section>
        <div className="flex items-start justify-between mb-4">
          <div>
            <h2 className="text-lg font-semibold text-foreground">
              Tasks &amp; Opportunities
            </h2>
            <p className="text-sm text-muted-foreground">
              Pick a task, complete it, and earn instantly.
            </p>
          </div>
        </div>
        {tasksLoading ? (
          <div
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4"
            data-ocid="tasks.loading_state"
          >
            {SKELETON_IDS.map((id) => (
              <Card key={id} className="bg-card border-border">
                <CardContent className="p-5">
                  <Skeleton className="h-4 w-3/4 mb-3" />
                  <Skeleton className="h-3 w-full mb-2" />
                  <Skeleton className="h-3 w-2/3" />
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {displayedTasks.map((task) => (
                <TaskCard
                  key={String(task.id)}
                  task={task}
                  onStart={() => handleStartTask(task.id)}
                  loading={completeTask.isPending}
                />
              ))}
            </div>
            {allTasks.length > 6 && (
              <div className="flex justify-center mt-4">
                <Button
                  variant="outline"
                  className="border-border text-muted-foreground hover:text-foreground"
                  onClick={() => setShowAllTasks(!showAllTasks)}
                  data-ocid="tasks.show_more.button"
                >
                  <ChevronDown
                    className={cn(
                      "w-4 h-4 mr-2 transition-transform",
                      showAllTasks && "rotate-180",
                    )}
                  />
                  {showAllTasks
                    ? "Show Less"
                    : `Show ${allTasks.length - 6} More`}
                </Button>
              </div>
            )}
          </>
        )}
      </section>

      {/* Bottom split: chart + referral/withdrawal */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Earnings chart */}
        <Card className="bg-card border-border">
          <CardHeader className="pb-2">
            <CardTitle className="text-base font-semibold text-foreground">
              Earnings Breakdown
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={200}>
              <AreaChart
                data={EARNINGS_DATA}
                margin={{ top: 4, right: 4, left: -20, bottom: 0 }}
              >
                <defs>
                  <linearGradient id="tealGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop
                      offset="5%"
                      stopColor="oklch(0.79 0.10 189)"
                      stopOpacity={0.3}
                    />
                    <stop
                      offset="95%"
                      stopColor="oklch(0.79 0.10 189)"
                      stopOpacity={0}
                    />
                  </linearGradient>
                </defs>
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="oklch(0.22 0.025 218)"
                />
                <XAxis
                  dataKey="month"
                  tick={{ fill: "oklch(0.61 0.022 215)", fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  tick={{ fill: "oklch(0.61 0.022 215)", fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                  tickFormatter={(v) => `$${v}`}
                />
                <Tooltip
                  contentStyle={{
                    background: "oklch(0.17 0.032 218)",
                    border: "1px solid oklch(0.22 0.025 218)",
                    borderRadius: "8px",
                    color: "oklch(0.95 0.015 213)",
                  }}
                  formatter={(v: number) => [`$${v}`, "Earned"]}
                />
                <Area
                  type="monotone"
                  dataKey="earnings"
                  stroke="oklch(0.79 0.10 189)"
                  strokeWidth={2}
                  fill="url(#tealGrad)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Referral + Withdrawal stacked */}
        <div className="flex flex-col gap-4">
          {/* Referral Program */}
          <Card className="bg-card border-border">
            <CardHeader className="pb-2">
              <CardTitle className="text-base font-semibold text-foreground">
                Referral Program
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground mb-3">
                Invite friends and earn 10% of their rewards forever.
              </p>
              <div className="flex gap-2">
                <Input
                  readOnly
                  value={referralCode || "Loading..."}
                  className="bg-secondary border-border text-foreground text-sm font-mono"
                  data-ocid="referral.code.input"
                />
                <Button
                  variant="outline"
                  size="icon"
                  onClick={handleCopyReferral}
                  className="border-border flex-shrink-0"
                  data-ocid="referral.copy.button"
                >
                  <Copy className="w-4 h-4" />
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Withdrawal */}
          <Card className="bg-card border-border">
            <CardHeader className="pb-2">
              <CardTitle className="text-base font-semibold text-foreground">
                Withdrawal System
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-between mb-3">
                <span className="text-sm text-muted-foreground">
                  Available Balance
                </span>
                <span className="text-lg font-bold text-accent">
                  ${pendingBalance}
                </span>
              </div>
              <div className="flex gap-2">
                <Input
                  type="number"
                  placeholder="Amount in USD"
                  value={payoutAmount}
                  onChange={(e) => setPayoutAmount(e.target.value)}
                  className="bg-secondary border-border text-foreground"
                  data-ocid="payout.amount.input"
                />
                <Button
                  className="bg-primary text-primary-foreground hover:bg-primary/90 flex-shrink-0"
                  onClick={handlePayout}
                  disabled={requestPayout.isPending}
                  data-ocid="payout.request.button"
                >
                  {requestPayout.isPending ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <ArrowUpRight className="w-4 h-4" />
                  )}
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Recent Activity */}
      <Card className="bg-card border-border" data-ocid="activity.section">
        <CardHeader className="pb-2">
          <CardTitle className="text-base font-semibold text-foreground">
            Recent Activity
          </CardTitle>
        </CardHeader>
        <CardContent>
          {activityLoading ? (
            <div data-ocid="activity.loading_state" className="space-y-3">
              {["a1", "a2", "a3", "a4"].map((id) => (
                <Skeleton key={id} className="h-12 w-full" />
              ))}
            </div>
          ) : activity && activity.length > 0 ? (
            <div>
              {activity.slice(0, 8).map((a, i) => (
                <ActivityRow
                  key={String(a.timestamp)}
                  activity={a}
                  index={i + 1}
                />
              ))}
            </div>
          ) : (
            <div data-ocid="activity.empty_state" className="py-8 text-center">
              <p className="text-muted-foreground text-sm">
                No activity yet. Complete a task to get started!
              </p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Footer */}
      <footer className="pt-4 border-t border-border text-center">
        <p className="text-xs text-muted-foreground">
          © {new Date().getFullYear()} EarnHub. Built with ❤️ using{" "}
          <a
            href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(window.location.hostname)}`}
            target="_blank"
            rel="noopener noreferrer"
            className="text-primary hover:underline"
          >
            caffeine.ai
          </a>
        </p>
      </footer>
    </div>
  );
}
