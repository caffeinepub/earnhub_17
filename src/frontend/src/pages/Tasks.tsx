import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import { Clock, DollarSign, Loader2, Search } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import type { Task } from "../backend";
import { useCompleteTask, useTasks } from "../hooks/useQueries";

const SAMPLE_TASKS: Task[] = [
  {
    id: BigInt(1),
    title: "Complete Market Survey",
    description:
      "Share your opinions on consumer products and upcoming trends in a 15-minute survey.",
    category: "survey",
    reward: BigInt(250),
    estimatedTime: BigInt(15),
  },
  {
    id: BigInt(2),
    title: "Follow & Engage on Twitter",
    description:
      "Follow 3 sponsor accounts and engage with their latest posts to boost their reach.",
    category: "social",
    reward: BigInt(150),
    estimatedTime: BigInt(5),
  },
  {
    id: BigInt(3),
    title: "Watch Sponsored Video",
    description:
      "Watch a 90-second product demo and answer a few short comprehension questions.",
    category: "video",
    reward: BigInt(100),
    estimatedTime: BigInt(10),
  },
  {
    id: BigInt(4),
    title: "App Store Review",
    description:
      "Download, use for 10 minutes, and leave an honest review on the App Store.",
    category: "review",
    reward: BigInt(350),
    estimatedTime: BigInt(20),
  },
  {
    id: BigInt(5),
    title: "Data Entry Task",
    description:
      "Transcribe 20 receipts into a structured format. Accuracy bonus available.",
    category: "data",
    reward: BigInt(500),
    estimatedTime: BigInt(30),
  },
  {
    id: BigInt(6),
    title: "Referral Challenge",
    description:
      "Invite 2 friends who complete their first task — earn bonus rewards for each.",
    category: "referral",
    reward: BigInt(800),
    estimatedTime: BigInt(0),
  },
  {
    id: BigInt(7),
    title: "Social Media Caption Contest",
    description:
      "Write the best caption for a brand image. Top 3 entries win bonus rewards.",
    category: "social",
    reward: BigInt(400),
    estimatedTime: BigInt(10),
  },
  {
    id: BigInt(8),
    title: "Website Usability Feedback",
    description:
      "Test a new app interface and provide structured usability feedback via form.",
    category: "review",
    reward: BigInt(600),
    estimatedTime: BigInt(25),
  },
  {
    id: BigInt(9),
    title: "Product Photo Tag Survey",
    description: "Identify and tag objects in 30 product images accurately.",
    category: "data",
    reward: BigInt(300),
    estimatedTime: BigInt(20),
  },
];

const CATEGORIES = [
  "all",
  "survey",
  "social",
  "video",
  "review",
  "data",
  "referral",
];

const TASK_ICONS: Record<string, string> = {
  survey: "📊",
  social: "📱",
  video: "🎬",
  review: "⭐",
  data: "🗂️",
  referral: "👥",
  default: "✅",
};

const SKELETON_IDS = ["sk1", "sk2", "sk3", "sk4", "sk5", "sk6"];

export default function Tasks() {
  const { data: tasks, isLoading } = useTasks();
  const completeTask = useCompleteTask();
  const [activeCategory, setActiveCategory] = useState("all");
  const [search, setSearch] = useState("");
  const [completedIds, setCompletedIds] = useState<Set<string>>(new Set());
  const [loadingId, setLoadingId] = useState<string | null>(null);

  const usingBackendTasks = tasks && tasks.length > 0;
  const allTasks = usingBackendTasks ? tasks : SAMPLE_TASKS;
  const filtered = allTasks.filter((t) => {
    const matchCat =
      activeCategory === "all" || t.category.toLowerCase() === activeCategory;
    const matchSearch =
      !search || t.title.toLowerCase().includes(search.toLowerCase());
    return matchCat && matchSearch;
  });

  const handleStart = async (taskId: bigint) => {
    const key = String(taskId);
    if (completedIds.has(key) || loadingId === key) return;
    setLoadingId(key);
    try {
      if (usingBackendTasks) {
        await completeTask.mutateAsync(taskId);
      } else {
        await new Promise((resolve) => setTimeout(resolve, 600));
      }
      setCompletedIds((prev) => new Set(prev).add(key));
      toast.success("Task completed! Reward credited.");
    } catch {
      toast.error("Failed to complete task.");
    } finally {
      setLoadingId(null);
    }
  };

  return (
    <div className="p-6 max-w-[1400px] mx-auto">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-foreground">Tasks</h1>
        <p className="text-sm text-muted-foreground">
          Browse and complete tasks to earn rewards.
        </p>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3 mb-6">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="Search tasks..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9 bg-secondary border-border"
            data-ocid="tasks.search_input"
          />
        </div>
        <div className="flex flex-wrap gap-2" data-ocid="tasks.filter.tab">
          {CATEGORIES.map((cat) => (
            <button
              type="button"
              key={cat}
              onClick={() => setActiveCategory(cat)}
              className={cn(
                "px-3 py-1.5 rounded-lg text-xs font-medium capitalize transition-colors",
                activeCategory === cat
                  ? "bg-primary/15 text-primary border border-primary/30"
                  : "bg-secondary text-muted-foreground border border-border hover:text-foreground",
              )}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {isLoading ? (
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
      ) : filtered.length === 0 ? (
        <div className="py-16 text-center" data-ocid="tasks.empty_state">
          <p className="text-muted-foreground">
            No tasks found. Try a different filter.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((task, idx) => {
            const key = String(task.id);
            const isCompleted = completedIds.has(key);
            const isThisLoading = loadingId === key;
            return (
              <Card
                key={key}
                className={cn(
                  "bg-card border-border hover:border-primary/30 transition-colors",
                  isCompleted && "opacity-60",
                )}
                data-ocid={`task.item.${idx + 1}`}
              >
                <CardContent className="p-5">
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-center gap-2">
                      <span className="text-xl">
                        {TASK_ICONS[task.category.toLowerCase()] ?? "✅"}
                      </span>
                      <span className="text-xs text-muted-foreground capitalize">
                        {task.category}
                      </span>
                    </div>
                    <Badge className="bg-accent/15 text-accent border-accent/30 text-xs font-bold">
                      +${(Number(task.reward) / 100).toFixed(2)}
                    </Badge>
                  </div>
                  <h3 className="text-sm font-semibold text-foreground mb-1.5">
                    {task.title}
                  </h3>
                  <p className="text-xs text-muted-foreground mb-4 line-clamp-2">
                    {task.description}
                  </p>
                  <div className="flex items-center justify-between text-xs text-muted-foreground mb-4">
                    <div className="flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      {Number(task.estimatedTime) > 0
                        ? `${Number(task.estimatedTime)} min`
                        : "Varies"}
                    </div>
                    <div className="flex items-center gap-1 text-accent">
                      <DollarSign className="w-3 h-3" />$
                      {(Number(task.reward) / 100).toFixed(2)}
                    </div>
                  </div>
                  <Button
                    className={cn(
                      "w-full h-8 text-xs font-semibold border",
                      isCompleted
                        ? "bg-green-500/15 text-green-400 border-green-500/30 cursor-default"
                        : "bg-primary/15 text-primary hover:bg-primary/25 border-primary/20",
                    )}
                    variant="ghost"
                    onClick={() => handleStart(task.id)}
                    disabled={isCompleted || isThisLoading}
                    data-ocid={`task.${idx + 1}.button`}
                  >
                    {isThisLoading ? (
                      <Loader2 className="w-3 h-3 animate-spin" />
                    ) : isCompleted ? (
                      "Completed ✓"
                    ) : (
                      "Start Task"
                    )}
                  </Button>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
