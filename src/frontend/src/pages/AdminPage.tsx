import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Check, Palette, Shield, Users } from "lucide-react";
import { motion } from "motion/react";
import React, { useState } from "react";
import { THEMES, THEME_STORAGE_KEY, applyTheme } from "../config/themes";
import { useUserCount } from "../hooks/useQueries";

function getActiveName(): string {
  return localStorage.getItem(THEME_STORAGE_KEY) ?? "Indigo";
}

export default function AdminPage() {
  const { data: userCount, isLoading: countLoading } = useUserCount();
  const [activeName, setActiveName] = useState<string>(getActiveName);

  function handleThemeSelect(name: string) {
    const theme = THEMES.find((t) => t.name === name);
    if (!theme) return;
    applyTheme(theme);
    localStorage.setItem(THEME_STORAGE_KEY, name);
    setActiveName(name);
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease: "easeOut" }}
      className="space-y-6"
    >
      {/* Page Header */}
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-destructive/10 flex items-center justify-center">
          <Shield className="w-5 h-5 text-destructive" />
        </div>
        <div>
          <h2 className="text-xl font-heading font-semibold text-foreground">
            Admin Panel
          </h2>
          <p className="text-sm text-muted-foreground">
            System settings and statistics
          </p>
        </div>
      </div>

      {/* Section A — User Stats */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, delay: 0.08 }}
      >
        <Card className="border-border shadow-sm" data-ocid="admin.card">
          <CardHeader className="pb-3">
            <CardTitle className="text-base font-semibold flex items-center gap-2">
              <Users className="w-4 h-4 text-primary" />
              User Statistics
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-2xl bg-primary/10 flex items-center justify-center flex-shrink-0">
                <Users className="w-7 h-7 text-primary" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground mb-0.5">
                  Total Registered Users
                </p>
                {countLoading ? (
                  <div data-ocid="admin.loading_state">
                    <Skeleton className="h-9 w-16" />
                  </div>
                ) : (
                  <div className="flex items-baseline gap-2">
                    <span
                      className="text-4xl font-heading font-bold text-foreground"
                      data-ocid="admin.success_state"
                    >
                      {userCount ?? 0}
                    </span>
                    <Badge variant="secondary" className="text-xs">
                      users
                    </Badge>
                  </div>
                )}
              </div>
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Section B — Theme Colour Picker */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, delay: 0.16 }}
      >
        <Card className="border-border shadow-sm">
          <CardHeader className="pb-3">
            <CardTitle className="text-base font-semibold flex items-center gap-2">
              <Palette className="w-4 h-4 text-primary" />
              App Theme Colour
            </CardTitle>
            <p className="text-sm text-muted-foreground">
              Choose a colour to apply across the entire app
            </p>
          </CardHeader>
          <CardContent>
            <div
              className="grid grid-cols-6 sm:grid-cols-12 gap-3"
              data-ocid="admin.panel"
            >
              {THEMES.map((theme, idx) => {
                const isActive = activeName === theme.name;
                return (
                  <motion.button
                    key={theme.name}
                    initial={{ opacity: 0, scale: 0.7 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{
                      duration: 0.25,
                      delay: 0.18 + idx * 0.03,
                      type: "spring",
                      stiffness: 220,
                      damping: 18,
                    }}
                    whileHover={{ scale: 1.12 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => handleThemeSelect(theme.name)}
                    title={theme.name}
                    aria-label={`Apply ${theme.name} theme`}
                    data-ocid={`admin.toggle.${idx + 1}` as string}
                    className="relative flex items-center justify-center focus:outline-none"
                    style={{ width: 44, height: 44 }}
                  >
                    {/* Outer ring when active */}
                    <span
                      className="absolute inset-0 rounded-full transition-all duration-200"
                      style={{
                        boxShadow: isActive
                          ? `0 0 0 3px oklch(${theme.primary})`
                          : "none",
                      }}
                    />
                    {/* Colour swatch circle */}
                    <span
                      className="rounded-full transition-transform duration-150"
                      style={{
                        width: isActive ? 34 : 38,
                        height: isActive ? 34 : 38,
                        background: `oklch(${theme.primary})`,
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                      }}
                    >
                      {isActive && (
                        <Check
                          className="text-white drop-shadow"
                          style={{ width: 16, height: 16 }}
                          strokeWidth={3}
                        />
                      )}
                    </span>
                  </motion.button>
                );
              })}
            </div>

            {/* Active label */}
            <div className="mt-4 flex items-center gap-2">
              <span
                className="inline-block w-3 h-3 rounded-full"
                style={{
                  background: `oklch(${
                    THEMES.find((t) => t.name === activeName)?.primary ?? ""
                  })`,
                }}
              />
              <span className="text-sm text-muted-foreground">
                Active:{" "}
                <span className="font-medium text-foreground">
                  {activeName}
                </span>
              </span>
            </div>
          </CardContent>
        </Card>
      </motion.div>
    </motion.div>
  );
}
