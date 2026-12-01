import type { RgbColor } from "@/schema/menuTypes";

export const fonts = {
  phenomena: "Phénoména",
  acari: "Acari Sans",
  inter: "Inter",
  montserrat: "Montserrat",
  manrope: "Manrope",
  lora: "Lora",
  playfair: "Playfair Display",
  pt: "PT Serif",
  slab: "Roboto Slab",
  cormorant: "Cormorant Garamond",
};

type ColorOption = { name: string; rgb: RgbColor };

export const accents: Record<string, ColorOption> = {
  ink: { name: "Графит", rgb: [48, 47, 45] },
  wine: { name: "Винный", rgb: [120, 45, 54] },
  clay: { name: "Терракота", rgb: [169, 79, 53] },
  honey: { name: "Медовый", rgb: [201, 140, 62] },
  olive: { name: "Олива", rgb: [105, 113, 55] },
  forest: { name: "Хвойный", rgb: [45, 100, 76] },
  sea: { name: "Морской", rgb: [40, 109, 119] },
  cobalt: { name: "Кобальт", rgb: [56, 90, 163] },
  plum: { name: "Слива", rgb: [119, 68, 128] },
  rose: { name: "Пыльная роза", rgb: [182, 107, 120] },
};

export const backgrounds: Record<string, ColorOption> = {
  linen: { name: "Лён", rgb: [245, 243, 237] },
  white: { name: "Белый", rgb: [255, 255, 255] },
  milk: { name: "Молочный", rgb: [255, 248, 231] },
  sand: { name: "Песок", rgb: [233, 221, 202] },
  stone: { name: "Камень", rgb: [220, 220, 212] },
  mint: { name: "Мята", rgb: [232, 241, 232] },
  mist: { name: "Дымка", rgb: [231, 236, 244] },
  pink: { name: "Пудра", rgb: [248, 234, 237] },
  coffee: { name: "Кофе", rgb: [53, 38, 35] },
  night: { name: "Ночь", rgb: [25, 28, 33] },
};

export const shapes = {
  square: { name: "Прямая", radius: "0" },
  subtle: { name: "Угол 4", radius: "4px" },
  clean: { name: "Угол 8", radius: "8px" },
  soft: { name: "Угол 12", radius: "12px" },
  round: { name: "Угол 16", radius: "16px" },
  full: { name: "Капсула", radius: "999px" },
  leaf: { name: "Лист", radius: "18px 2px" },
  reverse: { name: "Диагональ", radius: "2px 18px" },
  arch: { name: "Арка", radius: "18px 18px 3px 3px" },
  scoop: { name: "Чаша", radius: "3px 3px 18px 18px" },
};

type Choice = {
  font: keyof typeof fonts;
  accent: string;
  background: string;
  shape: keyof typeof shapes;
};

export const defaultDesign: Choice = {
  font: "phenomena",
  accent: "ink",
  background: "linen",
  shape: "soft",
};
export type DesignChoice = Choice;

export function readSharedDesign(params: URLSearchParams): DesignChoice | null {
  const font = params.get("font");
  const accent = params.get("accent");
  const background = params.get("background");
  const shape = params.get("shape");
  if (
    params.get("view") !== "design" ||
    !font ||
    !Object.hasOwn(fonts, font) ||
    !accent ||
    !Object.hasOwn(accents, accent) ||
    !background ||
    !Object.hasOwn(backgrounds, background) ||
    !shape ||
    !Object.hasOwn(shapes, shape)
  )
    return null;

  return {
    font: font as Choice["font"],
    accent,
    background,
    shape: shape as Choice["shape"],
  };
}

export function designUrl(pageUrl: string, choice: DesignChoice) {
  const url = new URL(pageUrl);
  url.search = new URLSearchParams({ view: "design", ...choice }).toString();
  url.hash = "";
  return url.href;
}

export function designFont(font: string) {
  return `"${font}", Arial, sans-serif`;
}
