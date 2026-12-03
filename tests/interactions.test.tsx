// @vitest-environment jsdom
import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
} from "@testing-library/react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { AnimatedCounter } from "@/components/animated-counter";
import { FlashMessage } from "@/components/flash-message";
import { MobileMenu } from "@/components/mobile-menu";
import { PageTransition } from "@/components/page-transition";
import { ThemeToggle } from "@/components/theme-toggle";

vi.mock("next/navigation", () => ({ usePathname: () => "/products" }));

beforeEach(() => {
  const values = new Map<string, string>();
  vi.stubGlobal("localStorage", {
    getItem: (key: string) => values.get(key) ?? null,
    setItem: (key: string, value: string) => values.set(key, value),
  });
});

afterEach(() => {
  cleanup();
  vi.useRealTimers();
  document.documentElement.removeAttribute("data-theme");
});

it("expands mobile menu groups and closes on navigation", () => {
  render(
    <MobileMenu
      groups={[
        {
          title: "Products",
          href: "/products",
          items: [
            { label: "Risk Analytics", href: "/products/risk-analytics" },
          ],
        },
        {
          title: "Solutions",
          href: "/solutions",
          items: [{ label: "Payers", href: "/solutions/payers" }],
        },
      ]}
    />,
  );
  const toggle = screen.getByRole("button", { name: "Toggle navigation menu" });
  fireEvent.click(toggle);
  expect(
    screen.getByRole("link", { name: "Risk Analytics" }).getAttribute("href"),
  ).toBe("/products/risk-analytics");
  const solutions = screen.getByRole("button", { name: /Solutions/ });
  fireEvent.click(solutions);
  expect(
    screen.getByRole("link", { name: "Payers" }).getAttribute("href"),
  ).toBe("/solutions/payers");
  fireEvent.click(solutions);
  expect(screen.queryByRole("link", { name: "Payers" })).toBeNull();
  fireEvent.click(solutions);
  const link = screen.getByRole("link", { name: "Payers" });
  link.addEventListener("click", (event) => event.preventDefault(), {
    once: true,
  });
  fireEvent.click(link);
  expect(toggle.getAttribute("aria-expanded")).toBe("false");
});

it.each([
  ["light", null, false, "dark"],
  ["dark", null, false, "light"],
  [null, "light", false, "dark"],
  [null, "dark", false, "light"],
  [null, null, true, "light"],
  [null, null, false, "dark"],
] as const)(
  "toggles and persists the active theme",
  (theme, saved, darkMode, nextTheme) => {
    if (theme) document.documentElement.setAttribute("data-theme", theme);
    if (saved) localStorage.setItem("radeion-theme", saved);
    vi.stubGlobal("matchMedia", () => ({ matches: darkMode }));
    render(<ThemeToggle />);
    fireEvent.click(screen.getByRole("button", { name: "Switch theme" }));
    expect(document.documentElement.getAttribute("data-theme")).toBe(nextTheme);
    expect(localStorage.getItem("radeion-theme")).toBe(nextTheme);
  },
);

it("closes an expired notification and invokes the dismiss handler", () => {
  vi.useFakeTimers();
  const onDismiss = vi.fn();
  render(
    <FlashMessage
      type="success"
      title="Sent"
      message="Done"
      duration={100}
      onDismiss={onDismiss}
    />,
  );
  act(() => vi.advanceTimersByTime(100));
  expect(screen.getByRole("status").getAttribute("data-state")).toBe("closed");
  act(() => vi.advanceTimersByTime(220));
  expect(onDismiss).toHaveBeenCalledOnce();
});

it("can close a notification without a dismiss handler", () => {
  vi.useFakeTimers();
  render(<FlashMessage type="error" title="Failed" message="Try again" />);
  fireEvent.click(screen.getByRole("button", { name: "Close message" }));
  act(() => vi.advanceTimersByTime(220));
  expect(screen.getByRole("status").getAttribute("data-state")).toBe("closed");
});

it("scrolls after a page transition", () => {
  vi.useFakeTimers();
  const scrollTo = vi.fn();
  vi.stubGlobal("scrollTo", scrollTo);
  render(<PageTransition>New page</PageTransition>);
  expect(screen.getByText("New page")).toBeDefined();
  act(() => vi.advanceTimersByTime(40));
  expect(scrollTo).toHaveBeenCalledWith({ top: 0, behavior: "smooth" });
});

it("starts counting only when visible and preserves the suffix", () => {
  const frames: FrameRequestCallback[] = [];
  let visibility!: (entries: { isIntersecting: boolean }[]) => void;
  const disconnect = vi.fn();
  vi.stubGlobal(
    "IntersectionObserver",
    class {
      constructor(callback: typeof visibility) {
        visibility = callback;
      }
      observe() {}
      disconnect = disconnect;
    },
  );
  vi.stubGlobal("requestAnimationFrame", (frame: FrameRequestCallback) =>
    frames.push(frame),
  );
  vi.spyOn(performance, "now").mockReturnValue(100);
  const { rerender } = render(<AnimatedCounter value="12+" />);
  visibility([{ isIntersecting: false }]);
  expect(frames).toHaveLength(0);
  visibility([{ isIntersecting: true }]);
  act(() => frames.shift()!(500));
  act(() => frames.shift()!(1900));
  expect(screen.getByText("12+").className).toBe("counter-settled");
  expect(disconnect).toHaveBeenCalled();
  rerender(<AnimatedCounter value="N/A" />);
  act(() => {
    visibility([{ isIntersecting: true }]);
    frames.shift()!(1900);
  });
  expect(screen.getByText("0N/A")).toBeDefined();
});
