import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useQueryClient } from "@tanstack/react-query";
import { AlertCircle, Loader2, Lock, Phone, Users } from "lucide-react";
import { motion } from "motion/react";
import type React from "react";
import { useState } from "react";
import { toast } from "sonner";
import { useAuth } from "../context/AuthContext";
import { useActor } from "../hooks/useActor";
import { useInternetIdentity } from "../hooks/useInternetIdentity";

type Mode = "login" | "register";

const ADMIN_MOBILE = "8128111699";
const ADMIN_PASSWORD = "5234";

export default function LoginPage() {
  const [mode, setMode] = useState<Mode>("login");
  const [mobile, setMobile] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const { login, clear, loginStatus, identity } = useInternetIdentity();
  const { actor } = useActor();
  const { setUserMobile, setIsAdmin } = useAuth();
  const qc = useQueryClient();

  const isLoggingIn = loginStatus === "logging-in";
  const isAuthenticated = !!identity;

  const handleIIConnect = async () => {
    setError("");
    if (isAuthenticated) {
      await clear();
      qc.clear();
    } else {
      try {
        await login();
      } catch (e: unknown) {
        const msg = e instanceof Error ? e.message : String(e);
        if (msg.includes("already authenticated")) {
          await clear();
          setTimeout(() => login(), 300);
        } else {
          setError("Failed to connect. Please try again.");
        }
      }
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!mobile.trim() || !password.trim()) {
      setError("Please fill in all fields.");
      return;
    }

    const trimmedMobile = mobile.trim();
    const isAdminLogin =
      trimmedMobile === ADMIN_MOBILE && password === ADMIN_PASSWORD;

    // Admin login: only check mobile + password, no Internet Identity required
    if (isAdminLogin) {
      setIsAdmin(true);
      setUserMobile(trimmedMobile);
      toast.success("Welcome, Admin!");
      return;
    }

    // Wrong password for admin mobile
    if (trimmedMobile === ADMIN_MOBILE) {
      setError("Invalid mobile number or password.");
      return;
    }

    // Regular users need Internet Identity
    if (!actor) {
      setError("Please connect your identity first.");
      return;
    }

    setError("");
    setLoading(true);
    try {
      if (mode === "register") {
        await actor.registerUser(trimmedMobile, password);
        await actor.saveCallerUserProfile({
          mobileNumber: trimmedMobile,
          password,
        });
        setIsAdmin(false);
        setUserMobile(trimmedMobile);
        toast.success("Account created! Welcome.");
      } else {
        const profile = await actor.getCallerUserProfile();
        if (!profile) {
          setError("No account found for this identity. Please register.");
          setLoading(false);
          return;
        }
        if (
          profile.mobileNumber !== trimmedMobile ||
          profile.password !== password
        ) {
          setError("Invalid mobile number or password.");
          setLoading(false);
          return;
        }
        setIsAdmin(false);
        setUserMobile(profile.mobileNumber);
        toast.success("Welcome back!");
      }
    } catch (e: unknown) {
      const msg = e instanceof Error ? e.message : "An error occurred.";
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  // Determine if we need to show the Internet Identity connect button
  // Admin login does NOT need it; regular users do
  const isAdminMobile = mobile.trim() === ADMIN_MOBILE;
  const showIIButton = mode === "register" || !isAdminMobile;

  // Submit button disabled logic
  const submitDisabled =
    loading ||
    (mode === "register" && !isAuthenticated) ||
    (mode === "login" && !isAdminMobile && !isAuthenticated);

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="w-full max-w-md"
      >
        {/* Logo / Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-primary mb-4">
            <Users className="w-8 h-8 text-primary-foreground" />
          </div>
          <h1 className="text-3xl font-heading text-foreground">
            Customer Manager
          </h1>
          <p className="text-muted-foreground mt-1 text-sm">
            Manage your customer data securely
          </p>
        </div>

        <Card className="shadow-card">
          <CardHeader className="pb-4">
            <CardTitle className="text-xl">
              {mode === "login" ? "Sign In" : "Create Account"}
            </CardTitle>
            <CardDescription>
              {mode === "login"
                ? "Enter your credentials to access your account."
                : "Register a new account with your mobile number."}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-5">
            {/* Internet Identity connect button (hidden for admin login) */}
            {showIIButton && (
              <div className="space-y-2">
                <Label className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                  Step 1: Connect Identity
                </Label>
                <Button
                  type="button"
                  variant={isAuthenticated ? "secondary" : "default"}
                  className="w-full"
                  onClick={handleIIConnect}
                  disabled={isLoggingIn}
                  data-ocid="login.toggle"
                >
                  {isLoggingIn ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />{" "}
                      Connecting...
                    </>
                  ) : isAuthenticated ? (
                    "\u2713 Identity Connected \u2014 Click to Disconnect"
                  ) : (
                    "Connect with Internet Identity"
                  )}
                </Button>
              </div>
            )}

            {/* Credentials form */}
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                  {showIIButton
                    ? "Step 2: Enter Credentials"
                    : "Enter Credentials"}
                </Label>
                <div className="relative">
                  <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <Input
                    type="tel"
                    placeholder="Mobile Number"
                    value={mobile}
                    onChange={(e) => setMobile(e.target.value)}
                    className="pl-9"
                    autoComplete="tel"
                    data-ocid="login.input"
                  />
                </div>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <Input
                    type="password"
                    placeholder="Password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="pl-9"
                    autoComplete={
                      mode === "register" ? "new-password" : "current-password"
                    }
                    data-ocid="login.input"
                  />
                </div>
              </div>

              {error && (
                <div
                  className="flex items-start gap-2 p-3 rounded-md bg-destructive/10 text-destructive text-sm"
                  data-ocid="login.error_state"
                >
                  <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              <Button
                type="submit"
                className="w-full"
                disabled={submitDisabled}
                data-ocid="login.submit_button"
              >
                {loading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    {mode === "login" ? "Signing in..." : "Registering..."}
                  </>
                ) : mode === "login" ? (
                  "Sign In"
                ) : (
                  "Create Account"
                )}
              </Button>
            </form>

            <div className="text-center text-sm">
              {mode === "login" ? (
                <span className="text-muted-foreground">
                  Don&apos;t have an account?{" "}
                  <button
                    type="button"
                    onClick={() => {
                      setMode("register");
                      setError("");
                    }}
                    className="text-primary font-medium hover:underline"
                    data-ocid="login.link"
                  >
                    Register
                  </button>
                </span>
              ) : (
                <span className="text-muted-foreground">
                  Already have an account?{" "}
                  <button
                    type="button"
                    onClick={() => {
                      setMode("login");
                      setError("");
                    }}
                    className="text-primary font-medium hover:underline"
                    data-ocid="login.link"
                  >
                    Sign In
                  </button>
                </span>
              )}
            </div>
          </CardContent>
        </Card>

        <p className="text-center text-xs text-muted-foreground mt-6">
          &copy; {new Date().getFullYear()}. Built with love using{" "}
          <a
            href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(window.location.hostname)}`}
            target="_blank"
            rel="noopener noreferrer"
            className="hover:underline"
          >
            caffeine.ai
          </a>
        </p>
      </motion.div>
    </div>
  );
}
