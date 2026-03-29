import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Copy, DollarSign, Gift, Share2, Users } from "lucide-react";
import { toast } from "sonner";
import { useProfile, useReferralCode } from "../hooks/useQueries";

const HOW_IT_WORKS = [
  {
    step: "1",
    title: "Share Your Code",
    desc: "Send your unique referral link to friends, family, or followers.",
  },
  {
    step: "2",
    title: "They Sign Up",
    desc: "Your friend creates an account using your referral code.",
  },
  {
    step: "3",
    title: "Both Earn",
    desc: "They get a $5 signup bonus; you earn 10% of all their future rewards.",
  },
];

export default function Referrals() {
  const { data: profile, isLoading: profileLoading } = useProfile();
  const { data: referralCode, isLoading: codeLoading } = useReferralCode();

  const activeReferrals = profile ? Number(profile.activeReferrals) : 0;
  const referralEarnings = activeReferrals * 12.5;
  const referralLink = `${window.location.origin}?ref=${referralCode || ""}`;

  const handleCopy = () => {
    if (referralCode) {
      navigator.clipboard.writeText(referralCode);
      toast.success("Referral code copied to clipboard!");
    }
  };

  const handleCopyLink = () => {
    navigator.clipboard.writeText(referralLink);
    toast.success("Referral link copied!");
  };

  return (
    <div className="p-6 max-w-[900px] mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Referral Program</h1>
        <p className="text-sm text-muted-foreground">
          Invite friends and earn passive income from their activity.
        </p>
      </div>

      <div
        className="grid grid-cols-1 sm:grid-cols-3 gap-4"
        data-ocid="referrals.stats.section"
      >
        <Card className="bg-card border-border">
          <CardContent className="p-5">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-primary/10 flex items-center justify-center">
                <Users className="w-4 h-4 text-primary" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground">
                  Active Referrals
                </p>
                {profileLoading ? (
                  <Skeleton className="h-6 w-12" />
                ) : (
                  <p className="text-xl font-bold text-primary">
                    {activeReferrals}
                  </p>
                )}
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="bg-card border-border">
          <CardContent className="p-5">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-accent/10 flex items-center justify-center">
                <DollarSign className="w-4 h-4 text-accent" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground">
                  Referral Earnings
                </p>
                {profileLoading ? (
                  <Skeleton className="h-6 w-16" />
                ) : (
                  <p className="text-xl font-bold text-accent">
                    ${referralEarnings.toFixed(2)}
                  </p>
                )}
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="bg-card border-border">
          <CardContent className="p-5">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-primary/10 flex items-center justify-center">
                <Gift className="w-4 h-4 text-primary" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Bonus Rate</p>
                <p className="text-xl font-bold text-primary">10%</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card className="bg-card border-border">
        <CardHeader>
          <CardTitle className="text-base font-semibold">
            Your Referral Code
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-sm text-muted-foreground">
            Share this code with friends. When they sign up and complete their
            first task, you both earn rewards.
          </p>
          <div className="flex gap-2">
            {codeLoading ? (
              <Skeleton className="h-10 flex-1" />
            ) : (
              <Input
                readOnly
                value={referralCode || ""}
                className="bg-secondary border-border font-mono text-foreground flex-1"
                data-ocid="referral.code.input"
              />
            )}
            <Button
              variant="outline"
              size="icon"
              onClick={handleCopy}
              className="border-border"
              data-ocid="referral.copy.button"
            >
              <Copy className="w-4 h-4" />
            </Button>
          </div>
          <div className="space-y-2">
            <p className="text-xs text-muted-foreground font-medium">
              Your Referral Link
            </p>
            <div className="flex gap-2">
              {codeLoading ? (
                <Skeleton className="h-10 flex-1" />
              ) : (
                <Input
                  readOnly
                  value={referralLink}
                  className="bg-secondary border-border font-mono text-foreground flex-1 text-xs"
                  data-ocid="referral.link.input"
                />
              )}
              <Button
                variant="outline"
                size="icon"
                onClick={handleCopyLink}
                className="border-border"
                data-ocid="referral.copy_link_icon.button"
              >
                <Copy className="w-4 h-4" />
              </Button>
            </div>
          </div>
          <Button
            className="w-full bg-primary text-primary-foreground hover:bg-primary/90"
            onClick={handleCopyLink}
            data-ocid="referral.copy_link.button"
          >
            <Share2 className="w-4 h-4 mr-2" />
            Copy Referral Link
          </Button>
        </CardContent>
      </Card>

      <Card className="bg-card border-border">
        <CardHeader>
          <CardTitle className="text-base font-semibold">
            How It Works
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
            {HOW_IT_WORKS.map((item) => (
              <div
                key={item.step}
                className="flex flex-col items-start gap-3"
                data-ocid={`referrals.step.item.${item.step}`}
              >
                <div className="w-8 h-8 rounded-full bg-primary/15 border border-primary/30 flex items-center justify-center text-sm font-bold text-primary">
                  {item.step}
                </div>
                <div>
                  <p className="text-sm font-semibold text-foreground">
                    {item.title}
                  </p>
                  <p className="text-xs text-muted-foreground mt-1">
                    {item.desc}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
