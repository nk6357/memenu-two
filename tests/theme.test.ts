import { describe, expect, it } from "vitest";
import { menuSchema } from "@/schema/menuSchema";
import { resolveMenuLayout, resolveTheme } from "@/utils/theme";

const menu = {
  schemaVersion: 1,
  restaurant: { name: "Тестовое заведение", timeZone: "Europe/Moscow" },
  features: {},
  categories: [
    { id: "food", name: "Блюда", items: [{ id: 1, name: "Суп", price: 250 }] },
    {
      id: "drinks",
      name: "Напитки",
      items: [{ id: 2, name: "Чай", price: 150, hasImage: false }],
    },
  ],
};

describe("restaurant themes", () => {
  it("keeps the existing grid and placeholder defaults for legacy files", () => {
    const data = menuSchema.parse({ ...menu, theme: { accent: [5, 6, 7] } });

    expect(resolveTheme(data.theme)).toMatchObject({
      preset: "classic",
      accent: [5, 6, 7],
      menuLayout: "grid",
      mobileColumns: 3,
      dishPhotos: "placeholder",
    });
  });

  it("accepts a preset with independent overrides and chooses the layout per section", () => {
    const data = menuSchema.parse({
      ...menu,
      theme: { preset: "night", accent: [240, 160, 90], mobileColumns: 2 },
    });
    const theme = resolveTheme(data.theme);

    expect(theme).toMatchObject({
      accent: [240, 160, 90],
      background: [23, 24, 28],
      typography: "serif",
      mobileColumns: 2,
    });
    expect(
      data.categories.map((category) => resolveMenuLayout(category, theme)),
    ).toEqual(["grid", "list"]);
    expect(
      resolveMenuLayout({ ...data.categories[0]!, menuLayout: "list" }, theme),
    ).toBe("list");
  });
});
