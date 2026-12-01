import { describe, expect, it } from "vitest";
import {
  buildThemeVariables,
  contrastRatio,
  mixRgb,
  readableTextColor,
  relativeLuminance,
  rgbArrayToCss,
} from "@/utils/color";

describe("color utilities", () => {
  it("converts rgb array to css", () => {
    expect(rgbArrayToCss([20, 40, 60])).toBe("rgb(20, 40, 60)");
  });

  it("calculates relative luminance", () => {
    expect(relativeLuminance([255, 255, 255])).toBeGreaterThan(
      relativeLuminance([0, 0, 0]),
    );
  });

  it("calculates contrast ratio", () => {
    const ratio = contrastRatio([255, 255, 255], [0, 0, 0]);
    expect(ratio).toBeCloseTo(21, 0);
  });

  it("picks readable text for light background", () => {
    expect(readableTextColor([255, 255, 255])).toEqual([24, 24, 27]);
  });

  it("picks readable text for dark background", () => {
    expect(readableTextColor([20, 24, 28])).toEqual([255, 255, 255]);
  });

  it("mixes rgb colors", () => {
    expect(mixRgb([0, 0, 0], [255, 255, 255], 0.5)).toEqual([128, 128, 128]);
  });

  it("builds accessible theme variables", () => {
    const theme = buildThemeVariables([0, 0, 0], [255, 255, 255]);
    expect(theme["--color-accent"]).toBe("rgb(0, 0, 0)");
    expect(theme["--color-background"]).toBe("rgb(255, 255, 255)");
    expect(theme["--color-text"]).toMatch(/^rgb\(/);
    expect(theme["--radius-card"]).toBe("16px");
  });
});
