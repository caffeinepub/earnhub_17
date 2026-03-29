import { Button } from "@/components/ui/button";
import { DollarSign, Loader2, TrendingUp, Users, Zap } from "lucide-react";
import { motion } from "motion/react";
import { useInternetIdentity } from "../hooks/useInternetIdentity";

const features = [
  {
    icon: TrendingUp,
    title: "Earn Daily",
    desc: "Complete tasks and earn real rewards every day",
  },
  {
    icon: Users,
    title: "Refer & Earn",
    desc: "Invite friends and earn 10% of their rewards",
  },
  {
    icon: DollarSign,
    title: "Fast Payouts",
    desc: "Withdraw your earnings instantly to your wallet",
  },
];

export default function LoginPage() {
  const { login, isLoggingIn } = useInternetIdentity();

  return (
    <div
      className="min-h-screen bg-background flex flex-col"
      data-ocid="login.page"
    >
      {/* Header */}
      <header className="px-8 py-5 flex items-center gap-3 border-b border-border">
        <div className="w-8 h-8 rounded-lg bg-primary/20 flex items-center justify-center">
          <Zap className="w-4 h-4 text-primary" />
        </div>
        <span className="text-lg font-bold text-foreground">EarnHub</span>
      </header>

      <main className="flex-1 flex items-center justify-center px-4 py-16">
        <div className="w-full max-w-5xl grid lg:grid-cols-2 gap-16 items-center">
          {/* Left side */}
          <motion.div
            initial={{ opacity: 0, x: -24 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5 }}
          >
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-primary/10 border border-primary/20 mb-6">
              <span className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse" />
              <span className="text-xs font-medium text-primary">
                Live Earning Platform
              </span>
            </div>
            <h1 className="text-5xl font-bold text-foreground leading-tight mb-4">
              Earn Money
              <span className="block text-primary">Online Today</span>
            </h1>
            <p className="text-muted-foreground text-lg mb-10">
              Complete tasks, refer friends, and earn real rewards on a
              transparent, blockchain-powered platform.
            </p>
            <div className="flex flex-col gap-4">
              {features.map((f, i) => (
                <motion.div
                  key={f.title}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.2 + i * 0.1 }}
                  className="flex items-start gap-3"
                >
                  <div className="w-9 h-9 rounded-lg bg-card border border-border flex items-center justify-center flex-shrink-0">
                    <f.icon className="w-4 h-4 text-primary" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-foreground">
                      {f.title}
                    </p>
                    <p className="text-xs text-muted-foreground">{f.desc}</p>
                  </div>
                </motion.div>
              ))}
            </div>
          </motion.div>

          {/* Right side — login card */}
          <motion.div
            initial={{ opacity: 0, x: 24 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, delay: 0.15 }}
          >
            <div className="bg-card border border-border rounded-2xl p-8 shadow-card">
              <div className="flex flex-col items-center text-center mb-8">
                <div className="w-14 h-14 rounded-2xl bg-primary/15 border border-primary/30 flex items-center justify-center mb-4 glow-teal">
                  <Zap className="w-7 h-7 text-primary" />
                </div>
                <h2 className="text-2xl font-bold text-foreground">
                  Welcome to EarnHub
                </h2>
                <p className="text-muted-foreground text-sm mt-2">
                  Sign in securely with Internet Identity
                </p>
              </div>

              <Button
                className="w-full h-12 text-base font-semibold bg-primary text-primary-foreground hover:bg-primary/90 glow-teal"
                onClick={login}
                disabled={isLoggingIn}
                data-ocid="login.primary_button"
              >
                {isLoggingIn ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />{" "}
                    Connecting...
                  </>
                ) : (
                  "Sign In to Earn"
                )}
              </Button>

              <p className="text-xs text-muted-foreground text-center mt-4">
                Powered by Internet Computer. No passwords. Fully decentralized.
              </p>
            </div>
          </motion.div>
        </div>
      </main>

      <footer className="px-8 py-4 border-t border-border text-center">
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
