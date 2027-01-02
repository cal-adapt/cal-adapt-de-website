import { afterEach, describe, expect, it, vi } from "vitest";

// The feature flags are read when a module loads, so each environment needs a fresh import.
async function loadTools(env: string) {
  vi.resetModules();
  vi.stubEnv("NEXT_PUBLIC_APP_ENV", env);
  const { TOOLS_HAZARD, TOOLS_STANDALONE } = await import("./tools");
  const { toolLinks } = await import("./navigation");
  return { standalone: TOOLS_STANDALONE.tools, hazard: TOOLS_HAZARD.tools, toolLinks };
}

describe("tool groups", () => {
  afterEach(() => vi.unstubAllEnvs());

  it("list their tools in the page's order", async () => {
    const { standalone, hazard } = await loadTools("development");

    expect(standalone.map((tool) => tool.id)).toEqual([
      "climate-metrics-map",
      "annual-climate-projections",
      "renewables-visualizer",
      "data-download-tool",
    ]);
    expect(hazard.map((tool) => tool.id)).toEqual(["extreme-heat-days", "hdd-cdd"]);
  });

  it("leave out Annual Climate Projections in production", async () => {
    const { standalone } = await loadTools("production");
    expect(standalone.map((tool) => tool.id)).toEqual([
      "climate-metrics-map",
      "renewables-visualizer",
      "data-download-tool",
    ]);
  });

  it.each(["development", "production"])(
    "have every tool in the header menu, once, in %s",
    async (env) => {
      const { standalone, hazard, toolLinks } = await loadTools(env);
      const tools = [...standalone, ...hazard];

      expect(tools).toEqual(expect.arrayContaining([...toolLinks]));
      expect(new Set(tools).size).toBe(tools.length);
    }
  );
});
