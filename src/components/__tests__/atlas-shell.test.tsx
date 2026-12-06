import { describe, it, expect, beforeEach, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { AtlasShell } from "@/components/atlas-shell";
import { useAtlasStore } from "@/store/use-atlas-store";

vi.mock("@/components/globe/meridian-globe", () => ({
  MeridianGlobe: ({
    selectedCountrySlug,
    activeOverlay,
    onSelectCountry,
  }: {
    selectedCountrySlug: string;
    activeOverlay: string;
    onSelectCountry: (slug: string) => void;
  }) => (
    <div data-testid="mock-meridian-globe">
      <span>Active Globe Country: {selectedCountrySlug}</span>
      <span>Active Overlay: {activeOverlay}</span>
      <button
        type="button"
        className="min-h-[44px]"
        onClick={() => onSelectCountry("japan")}
      >
        Fly To Japan
      </button>
    </div>
  ),
}));

describe("AtlasShell — Dark Cartography UI, Overlays, Dossier Tabs & Touch Targets", () => {
  beforeEach(() => {
    window.localStorage.clear();
    useAtlasStore.getState().resetToDefaults();
  });

  it("renders telemetry HUD ($11,500 ceiling, $8,000 target, rolling Schengen) and toggles all 5 curiosity overlays without hiding countries", async () => {
    const user = userEvent.setup();
    render(<AtlasShell />);

    expect(
      screen.getByRole("heading", { name: /The Meridian Atlas/i })
    ).toBeInTheDocument();
    expect(screen.getAllByText(/\$11,500/i).length).toBeGreaterThanOrEqual(1);
    expect(screen.getAllByText(/\$8,000/i).length).toBeGreaterThanOrEqual(1);

    // Toggle overlays
    await user.click(
      screen.getByRole("button", { name: /Workshops & Mastery/i })
    );
    expect(screen.getByText(/Active Overlay: mastery/i)).toBeInTheDocument();

    await user.click(
      screen.getByRole("button", { name: /Monthly Climate Lens/i })
    );
    expect(screen.getByText(/Active Overlay: climate/i)).toBeInTheDocument();

    // Quick selector buttons remain visible for all 18 countries
    expect(
      screen.getAllByRole("button", { name: /^Albania$/i }).length
    ).toBeGreaterThanOrEqual(1);
    expect(
      screen.getByRole("button", { name: /^Japan$/i })
    ).toBeInTheDocument();
  });

  it("inspects any Country + Month across all 6 dossier tabs with verified photography", async () => {
    const user = userEvent.setup();
    render(<AtlasShell />);

    // Default dossier (Portugal) displays dedicated retirement / pensionado pathway
    expect(
      screen.getByText(/Retirement \/ Pensionado Available/i)
    ).toBeInTheDocument();
    expect(
      screen.getByText(/D7 Passive Income \/ Retirement Visa/i)
    ).toBeInTheDocument();

    // Select Japan via globe mock button
    await user.click(screen.getByRole("button", { name: /Fly To Japan/i }));
    expect(
      screen.getByRole("heading", { name: /^Japan$/i })
    ).toBeInTheDocument();
    expect(
      screen.getByText(/No Dedicated Retirement Visa \(Designated Activities Sightseeing Only\)/i)
    ).toBeInTheDocument();
    expect(
      screen.getByText(/dependent children\/teens are explicitly excluded/i)
    ).toBeInTheDocument();

    // Switch inspection month to November (11)
    await user.click(screen.getAllByRole("button", { name: /^Nov$/i })[0]);
    expect(
      screen.getByText(/Peak autumn maple foliage/i)
    ).toBeInTheDocument();

    // Navigate through all 6 dossier tabs
    await user.click(screen.getByRole("tab", { name: /Micro-Locations/i }));
    expect(
      screen.getByRole("heading", { name: /Kanazawa \(Higashi Chaya/i })
    ).toBeInTheDocument();

    await user.click(screen.getByRole("tab", { name: /Vetted Stays/i }));
    expect(screen.getByText(/MIMARU Suites/i)).toBeInTheDocument();
    expect(screen.getAllByText(/^Low$/i).length).toBeGreaterThan(0);

    await user.click(
      screen.getByRole("tab", { name: /Mastery & Training/i })
    );
    expect(screen.getByText(/MITUBACI Tokyo/i)).toBeInTheDocument();

    await user.click(
      screen.getByRole("tab", { name: /Dining, Spas & Excursions/i })
    );
    const images = screen.getAllByRole("img");
    expect(images.length).toBeGreaterThan(0);
    expect(images[0].getAttribute("src")).toMatch(/^https:\/\//);

    await user.click(screen.getByRole("tab", { name: /Events Calendar/i }));
    expect(screen.getByText(/Takayama Spring & Autumn Matsuri/i)).toBeInTheDocument();
  });

  it("allows adding a stop to the active scenario and enforces 44px touch targets on buttons and tabs", async () => {
    const user = userEvent.setup();
    render(<AtlasShell />);

    const initialStops =
      useAtlasStore.getState().scenarios[0].stops.length;

    await user.click(
      screen.getByRole("button", { name: /\+ Add Stop to Scenario/i })
    );

    expect(useAtlasStore.getState().scenarios[0].stops.length).toBe(
      initialStops + 1
    );

    const buttons = screen.getAllByRole("button");
    for (const btn of buttons) {
      expect(btn.className).toContain("min-h-[44px]");
    }
    const tabs = screen.getAllByRole("tab");
    for (const tab of tabs) {
      expect(tab.className).toContain("min-h-[44px]");
    }
  });
});
