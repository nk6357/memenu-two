import type { MenuCategory, ThemeConfig, ThemePreset } from "@/schema/menuTypes";

export type ResolvedTheme = Required<ThemeConfig>;
type ThemeOptions = Omit<ResolvedTheme, "preset">;

const classic: ThemeOptions = {
  accent: [0, 0, 0],
  background: [255, 255, 255],
  cardStyle: "rounded",
  imageStyle: "cover",
  density: "comfortable",
  menuLayout: "grid",
  typography: "sans",
  heroStyle: "banner",
  mobileColumns: 3,
  dishPhotos: "placeholder",
};

const presets: Record<ThemePreset, Partial<ThemeOptions>> = {
  classic: {},
  minimal: {
    cardStyle: "sharp",
    density: "compact",
    heroStyle: "compact",
  },
  editorial: {
    accent: [109, 47, 53],
    background: [250, 247, 241],
    typography: "serif",
    density: "spacious",
    cardStyle: "sharp",
  },
  warm: {
    accent: [123, 66, 42],
    background: [252, 244, 232],
    typography: "serif",
  },
  bold: {
    accent: [235, 174, 66],
    background: [255, 251, 241],
    typography: "bold",
    cardStyle: "sharp",
    density: "compact",
  },
  night: {
    accent: [222, 187, 129],
    background: [23, 24, 28],
    typography: "serif",
    density: "spacious",
  },
  fresh: {
    accent: [41, 101, 75],
    background: [245, 249, 242],
    density: "spacious",
  },
};

export function isThemePreset(value: string | null): value is ThemePreset {
  return value !== null && Object.hasOwn(presets, value);
}

export function resolveTheme(theme: ThemeConfig): ResolvedTheme {
  const preset = theme.preset ?? "classic";
  const presentation: Partial<ThemeOptions> =
    preset === "classic" ? {} : { menuLayout: "auto", dishPhotos: "available" };

  return { ...classic, ...presentation, ...presets[preset], ...theme, preset };
}

export function resolveMenuLayout(category: MenuCategory, theme: ResolvedTheme) {
  const layout = category.menuLayout ?? theme.menuLayout;
  if (layout !== "auto") {
    return layout;
  }

  return theme.dishPhotos !== "hidden" && category.items.some((item) => item.hasImage)
    ? "grid"
    : "list";
}
