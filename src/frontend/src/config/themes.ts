export interface AppTheme {
  name: string;
  primary: string;
  sidebar: string;
}

export const THEMES: AppTheme[] = [
  { name: "Indigo", primary: "0.42 0.16 252", sidebar: "0.65 0.18 252" },
  { name: "Blue", primary: "0.45 0.18 230", sidebar: "0.62 0.20 230" },
  { name: "Cyan", primary: "0.50 0.15 200", sidebar: "0.65 0.16 200" },
  { name: "Teal", primary: "0.48 0.14 175", sidebar: "0.62 0.16 175" },
  { name: "Green", primary: "0.50 0.15 145", sidebar: "0.62 0.17 145" },
  { name: "Lime", primary: "0.52 0.16 120", sidebar: "0.64 0.18 120" },
  { name: "Yellow", primary: "0.68 0.17 85", sidebar: "0.75 0.18 85" },
  { name: "Orange", primary: "0.60 0.20 50", sidebar: "0.70 0.22 50" },
  { name: "Red", primary: "0.52 0.22 25", sidebar: "0.65 0.24 25" },
  { name: "Rose", primary: "0.52 0.20 355", sidebar: "0.65 0.22 355" },
  { name: "Pink", primary: "0.50 0.18 330", sidebar: "0.63 0.20 330" },
  { name: "Purple", primary: "0.45 0.18 295", sidebar: "0.62 0.20 295" },
];

export const THEME_STORAGE_KEY = "appTheme";

export function applyTheme(theme: AppTheme): void {
  const root = document.documentElement.style;
  root.setProperty("--primary", theme.primary);
  root.setProperty("--ring", theme.primary);
  root.setProperty("--sidebar-primary", theme.sidebar);
  root.setProperty("--sidebar-ring", theme.sidebar);
}

export function loadSavedTheme(): void {
  const saved = localStorage.getItem(THEME_STORAGE_KEY);
  if (!saved) return;
  const match = THEMES.find((t) => t.name === saved);
  if (match) applyTheme(match);
}
