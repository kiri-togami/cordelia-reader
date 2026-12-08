import AsyncStorage from "@react-native-async-storage/async-storage";

export type ThemeMode = "light" | "dark" | "amoled";

export interface BookItem {
  id: string;
  title: string;
  uri: string;
  currentPage: number;
  totalPages: number;
  progress: number;
  updatedAt: number;
}

export interface CordeliaSettings {
  theme: ThemeMode;
  fontSize: number;
  textColor: string;
  backgroundImageUri: string | null;
}

const BOOKS_KEY = "@cordelia_books_v1";
const SETTINGS_KEY = "@cordelia_settings_v1";

export const DEFAULT_SETTINGS: CordeliaSettings = {
  theme: "amoled",
  fontSize: 15,
  textColor: "#F3F4F6",
  backgroundImageUri: null,
};

export function getThemePalette(settings: CordeliaSettings) {
  switch (settings.theme) {
    case "light":
      return {
        bg: "#F8F7F4",
        readerBg: "#000000",
        surface: "rgba(255, 255, 255, 0.88)",
        card: "rgba(255, 255, 255, 0.92)",
        border: "rgba(0, 0, 0, 0.12)",
        homeOverlay: "rgba(248, 247, 244, 0.45)",
        settingsDim: "rgba(0, 0, 0, 0.42)",
        muted: "#52525B",
        accent: "#B45309",
      };
    case "amoled":
      return {
        bg: "#000000",
        readerBg: "#000000",
        surface: "rgba(14, 14, 16, 0.90)",
        card: "rgba(18, 18, 20, 0.94)",
        border: "rgba(255, 255, 255, 0.14)",
        homeOverlay: "rgba(0, 0, 0, 0.50)",
        settingsDim: "rgba(0, 0, 0, 0.45)",
        muted: "#A1A1AA",
        accent: "#FBBF24",
      };
    case "dark":
    default:
      return {
        bg: "#141418",
        readerBg: "#000000",
        surface: "rgba(28, 28, 34, 0.90)",
        card: "rgba(34, 34, 41, 0.94)",
        border: "rgba(255, 255, 255, 0.12)",
        homeOverlay: "rgba(20, 20, 24, 0.50)",
        settingsDim: "rgba(0, 0, 0, 0.42)",
        muted: "#9CA3AF",
        accent: "#F59E0B",
      };
  }
}

export async function getBooks(): Promise<BookItem[]> {
  const raw = await AsyncStorage.getItem(BOOKS_KEY);
  if (!raw) return [];
  const parsed: BookItem[] = JSON.parse(raw);
  return parsed.sort((a, b) => b.updatedAt - a.updatedAt);
}

export async function saveBooks(books: BookItem[]): Promise<void> {
  await AsyncStorage.setItem(BOOKS_KEY, JSON.stringify(books));
}

export async function getSettings(): Promise<CordeliaSettings> {
  const raw = await AsyncStorage.getItem(SETTINGS_KEY);
  if (!raw) return DEFAULT_SETTINGS;
  return { ...DEFAULT_SETTINGS, ...JSON.parse(raw) };
}

export async function saveSettings(settings: CordeliaSettings): Promise<void> {
  await AsyncStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  }
        
