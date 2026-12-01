import { describe, expect, it } from "vitest";
import {
  accents,
  backgrounds,
  defaultDesign,
  designUrl,
  fonts,
  readSharedDesign,
  shapes,
} from "@/utils/design";

describe("design gallery", () => {
  it("offers ten options for every design property", () => {
    for (const group of [fonts, accents, backgrounds, shapes]) {
      expect(Object.keys(group)).toHaveLength(10);
    }
  });

  it("opens a confirmed selection under the same Pages path", () => {
    const choice = {
      ...defaultDesign,
      font: "lora",
      accent: "wine",
      background: "night",
      shape: "arch",
    } as const;
    const url = new URL(
      designUrl("https://example.com/memenu-two/#menu-section", choice),
    );
    expect(url.pathname).toBe("/memenu-two/");
    expect(url.hash).toBe("");
    expect(readSharedDesign(url.searchParams)).toEqual(choice);
  });

  it("does not display a partial or invalid shared configuration", () => {
    expect(readSharedDesign(new URLSearchParams("view=design&font=lora"))).toBeNull();
    const url = new URL(designUrl("https://example.com/memenu-two/", defaultDesign));
    url.searchParams.set("background", "constructor");
    expect(readSharedDesign(url.searchParams)).toBeNull();
  });
});
