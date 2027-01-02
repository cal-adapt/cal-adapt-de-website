import { afterEach, describe, expect, it, vi } from "vitest";

const TOOL_IDS = [
  "climate-metrics-map",
  "extreme-heat-days",
  "hdd-cdd",
  "annual-climate-projections",
  "renewables-visualizer",
  "data-download-tool",
];

// The feature flags are read when a module loads, so each environment needs a fresh import.
async function loadTools(env: string) {
  vi.resetModules();
  vi.stubEnv("NEXT_PUBLIC_APP_ENV", env);
  const { toolPages } = await import("./tools");
  const { toolLinks } = await import("./navigation");
  return { toolPages, toolLinks };
}

describe("toolPages", () => {
  afterEach(() => vi.unstubAllEnvs());

  it("lists every tool in the page's order", async () => {
    const { toolPages } = await loadTools("development");
    expect(toolPages.map((page) => page.id)).toEqual(TOOL_IDS);
  });

  it("leaves out Annual Climate Projections in production", async () => {
    const { toolPages } = await loadTools("production");
    expect(toolPages.map((page) => page.id)).toEqual(
      TOOL_IDS.filter((id) => id !== "annual-climate-projections")
    );
  });

  it.each(["development", "production"])("has every tool in the header menu in %s", async (env) => {
    const { toolPages, toolLinks } = await loadTools(env);
    expect(toolPages).toEqual(expect.arrayContaining([...toolLinks]));
  });
});
