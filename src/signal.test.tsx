import { render, screen } from "@testing-library/react";
import { describe, expect, test, vi } from "vitest";
import { App } from "./App";
import { SignalCore } from "./components/SignalCore";
import { xStatus, type XStatus } from "./data/x-status";
import { LocaleProvider } from "./i18n/LocaleProvider";

const synced: XStatus = {
  schema: 1,
  kind: "x-public-posts",
  status: "synced",
  handle: "snapshot_handle",
  profile_url: "https://x.com/snapshot_handle",
  fetched_at: "2026-12-01T00:00:00Z",
  source: "supplied-snapshot",
  reason: null,
  posts: [
    {
      id: "1",
      url: "https://x.com/snapshot_handle/status/99",
      created_at: "2026-12-01T00:00:00Z",
      text: "public snapshot line",
    },
  ],
  outbound: {
    mode: "draft_only",
    publishes: false,
    drafts: [{ id: "d1", text: "local draft only", created_at: null }],
  },
};

describe("signal core", () => {
  test("the committed snapshot is synced and does not publish", () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => {
        throw new Error("offline");
      }),
    );
    render(<App />);
    const core = screen.getByTestId("signal-core");
    expect(core).toHaveAttribute("data-x-status", "synced");
    expect(core).toHaveTextContent("@Luke_Shanks_Liu");
    expect(core).toHaveTextContent("94");
    expect(core).toHaveTextContent("draft only, nothing publishes");
    expect(screen.getAllByTestId("x-post")).toHaveLength(94);
    expect(core).toHaveTextContent("Most people think of AI accelerators in terms of FLOPs");
    expect(core).toHaveTextContent("无所适从");
    expect(core).toHaveTextContent("大概等了多久");
    expect(screen.queryByTestId("x-draft")).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /publish|发布/i })).not.toBeInTheDocument();
    expect(xStatus.handle).toBe("Luke_Shanks_Liu");
    expect(xStatus.profile_url).toBe("https://x.com/Luke_Shanks_Liu");
    expect(xStatus.status).toBe("synced");
    expect(xStatus.reason).toBeNull();
    expect(xStatus.outbound).toEqual({ mode: "draft_only", publishes: false, drafts: [] });
    const note = xStatus.posts.find((post) => post.id === "2126680655266451702");
    expect(note?.text.length).toBeGreaterThan(280);
    expect(note?.text).toContain("无所适从");
    vi.unstubAllGlobals();
  });

  test("a supplied snapshot shows only its posts and keeps drafts unpublished", () => {
    render(
      <LocaleProvider>
        <SignalCore snapshot={synced} />
      </LocaleProvider>,
    );
    const core = screen.getByTestId("signal-core");
    expect(core).toHaveAttribute("data-x-status", "synced");
    expect(screen.getByTestId("x-post")).toHaveTextContent("public snapshot line");
    expect(screen.getByRole("link", { name: "public post" })).toHaveAttribute(
      "href",
      "https://x.com/snapshot_handle/status/99",
    );
    expect(screen.getAllByTestId("x-post")).toHaveLength(1);
    expect(screen.getByTestId("x-draft")).toHaveTextContent("draft · not published");
    expect(screen.getByTestId("x-draft")).toHaveTextContent("local draft only");
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
  });
});
