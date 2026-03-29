import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import { ArrowUpRight, Clock, DollarSign, Loader2, Wallet } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { Variant_pending_approved_rejected } from "../backend";
import { useActivity, useProfile, useRequestPayout } from "../hooks/useQueries";

const MIN_PAYOUT = 5;

const STATUS_STYLES: Record<Variant_pending_approved_rejected, string> = {
  [Variant_pending_approved_rejected.pending]:
    "bg-yellow-500/15 text-yellow-400 border-yellow-500/30",
  [Variant_pending_approved_rejected.approved]:
    "bg-accent/15 text-accent border-accent/30",
  [Variant_pending_approved_rejected.rejected]:
    "bg-destructive/15 text-destructive border-destructive/30",
};

export default function Payouts() {
  const { data: profile, isLoading: profileLoading } = useProfile();
  const { data: activity, isLoading: activityLoading } = useActivity();
  const requestPayout = useRequestPayout();
  const [amount, setAmount] = useState("");

  const pendingBalance = profile ? Number(profile.pendingBalance) / 100 : 0;
  const totalEarned = profile ? Number(profile.earnings) / 100 : 0;

  const payoutActivities =
    activity?.filter((a) => a.details.__kind__ === "payout") ?? [];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const val = Number.parseFloat(amount);
    if (!val || val < MIN_PAYOUT) {
      toast.error(`Minimum payout is $${MIN_PAYOUT}.`);
      return;
    }
    if (val > pendingBalance) {
      toast.error("Amount exceeds available balance.");
      return;
    }
    try {
      await requestPayout.mutateAsync(BigInt(Math.round(val * 100)));
      toast.success("Payout request submitted successfully!");
      setAmount("");
    } catch {
      toast.error("Payout request failed. Please try again.");
    }
  };

  return (
    <div className="p-6 max-w-[900px] mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Payouts</h1>
        <p className="text-sm text-muted-foreground">
          Withdraw your earnings to your wallet.
        </p>
      </div>

      {/* Balance cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Card className="bg-card border-border">
          <CardContent className="p-5">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-accent/10 flex items-center justify-center">
                <Wallet className="w-5 h-5 text-accent" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground">
                  Available Balance
                </p>
                {profileLoading ? (
                  <Skeleton className="h-7 w-24" />
                ) : (
                  <p className="text-2xl font-bold text-accent">
                    ${pendingBalance.toFixed(2)}
                  </p>
                )}
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="bg-card border-border">
          <CardContent className="p-5">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
                <DollarSign className="w-5 h-5 text-primary" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Total Earned</p>
                {profileLoading ? (
                  <Skeleton className="h-7 w-24" />
                ) : (
                  <p className="text-2xl font-bold text-primary">
                    ${totalEarned.toFixed(2)}
                  </p>
                )}
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Withdrawal form */}
      <Card className="bg-card border-border" data-ocid="payout.form.panel">
        <CardHeader>
          <CardTitle className="text-base font-semibold">
            Request Withdrawal
          </CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label
                htmlFor="payout-amount"
                className="text-sm text-muted-foreground"
              >
                Amount (USD) — Minimum ${MIN_PAYOUT}
              </Label>
              <Input
                id="payout-amount"
                type="number"
                step="0.01"
                min={MIN_PAYOUT}
                max={pendingBalance}
                placeholder={`e.g. ${Math.min(25, Math.max(MIN_PAYOUT, pendingBalance)).toFixed(2)}`}
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className="bg-secondary border-border text-foreground"
                data-ocid="payout.amount.input"
              />
            </div>
            <div className="flex items-center justify-between text-xs text-muted-foreground">
              <span>Processing time: 1-3 business days</span>
              <button
                type="button"
                onClick={() => setAmount(pendingBalance.toFixed(2))}
                className="text-primary hover:underline"
              >
                Use Max
              </button>
            </div>
            <Button
              type="submit"
              className="w-full bg-primary text-primary-foreground hover:bg-primary/90 font-semibold"
              disabled={requestPayout.isPending || pendingBalance <= 0}
              data-ocid="payout.submit.button"
            >
              {requestPayout.isPending ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />{" "}
                  Processing...
                </>
              ) : (
                <>
                  <ArrowUpRight className="w-4 h-4 mr-2" /> Request Payout
                </>
              )}
            </Button>
            {requestPayout.isError && (
              <p
                className="text-xs text-destructive"
                data-ocid="payout.error_state"
              >
                Request failed. Please try again.
              </p>
            )}
            {requestPayout.isSuccess && (
              <p
                className="text-xs text-accent"
                data-ocid="payout.success_state"
              >
                Payout request submitted successfully!
              </p>
            )}
          </form>
        </CardContent>
      </Card>

      {/* Payout history */}
      <Card
        className="bg-card border-border"
        data-ocid="payout.history.section"
      >
        <CardHeader>
          <CardTitle className="text-base font-semibold">
            Payout History
          </CardTitle>
        </CardHeader>
        <CardContent>
          {activityLoading ? (
            <div data-ocid="payout.history.loading_state" className="space-y-3">
              {["ph1", "ph2", "ph3"].map((id) => (
                <Skeleton key={id} className="h-14 w-full" />
              ))}
            </div>
          ) : payoutActivities.length === 0 ? (
            <div
              data-ocid="payout.history.empty_state"
              className="py-8 text-center"
            >
              <p className="text-muted-foreground text-sm">
                No payout history yet.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {payoutActivities.map((a, i) => {
                const payout = (a.details as any).payout;
                const amt = (Number(payout.amount) / 100).toFixed(2);
                const date = new Date(Number(a.timestamp / BigInt(1_000_000)));
                return (
                  <div
                    key={String(a.timestamp)}
                    data-ocid={`payout.history.item.${i + 1}`}
                    className="flex items-center justify-between p-3 rounded-lg bg-secondary border border-border"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center">
                        <Clock className="w-4 h-4 text-primary" />
                      </div>
                      <div>
                        <p className="text-sm font-medium text-foreground">
                          Withdrawal Request
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {date.toLocaleDateString(undefined, {
                            month: "short",
                            day: "numeric",
                            year: "numeric",
                          })}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="text-sm font-semibold text-foreground">
                        ${amt}
                      </span>
                      <Badge
                        className={cn(
                          "text-xs capitalize",
                          STATUS_STYLES[
                            payout.status as Variant_pending_approved_rejected
                          ],
                        )}
                      >
                        {payout.status}
                      </Badge>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
