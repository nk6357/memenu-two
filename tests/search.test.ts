import { describe, expect, it } from "vitest";
import type { FlatMenuItem } from "@/schema/menuTypes";
import { searchMenuItems } from "@/services/menuService";

const items: FlatMenuItem[] = [
  {
    id: 1001,
    name: "Тестовое блюдо",
    description: "Первое описание",
    price: 500,
    oldPrice: null,
    weight: "300 г",
    labels: ["Популярное"],
    allergens: ["Аллерген А"],
    spiceLevel: 0,
    available: true,
    hasImage: true,
    categoryId: "category-one",
    categoryName: "Категория один",
  },
  {
    id: 1005,
    name: "Другое блюдо",
    description: "Второе описание",
    price: 700,
    oldPrice: null,
    weight: "350 г",
    labels: ["Острое"],
    allergens: ["Аллерген Б"],
    spiceLevel: 2,
    available: true,
    hasImage: true,
    categoryId: "category-two",
    categoryName: "Категория два",
  },
];

describe("searchMenuItems", () => {
  it("finds items by cyrillic name case-insensitively", () => {
    expect(searchMenuItems(items, "тестовое")).toHaveLength(1);
    expect(searchMenuItems(items, "ТЕСТ")).toHaveLength(1);
  });

  it("searches in labels and allergens", () => {
    expect(searchMenuItems(items, "аллерген а")).toHaveLength(1);
    expect(searchMenuItems(items, "острое")).toHaveLength(1);
  });

  it("returns all items for empty query", () => {
    expect(searchMenuItems(items, "")).toHaveLength(2);
    expect(searchMenuItems(items, "   ")).toHaveLength(2);
  });

  it("returns empty array when nothing matches", () => {
    expect(searchMenuItems(items, "пицца")).toHaveLength(0);
  });
});
