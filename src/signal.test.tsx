import { render, screen } from "@testing-library/react";
import { describe, expect, test, vi } from "vitest";
import { App } from "./App";
import { SignalCore } from "./components/SignalCore";
import type { XStatus } from "./data/x-status";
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
  test("the committed snapshot is not yet synced and has no posts", () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => {
        throw new Error("offline");
      }),
    );
    render(<App />);
    const core = screen.getByTestId("signal-core");
    expect(core).toHaveAttribute("data-x-status", "not_synced");
    expect(core).toHaveTextContent("尚未同步");
    expect(core).toHaveTextContent("没有帖子");
    expect(screen.queryByTestId("x-post")).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /publish|发布/i })).not.toBeInTheDocument();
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
    expect(screen.getByRole("link", { name: "公开帖" })).toHaveAttribute(
      "href",
      "https://x.com/snapshot_handle/status/99",
    );
    expect(screen.getAllByTestId("x-post")).toHaveLength(1);
    expect(screen.getByTestId("x-draft")).toHaveTextContent("草稿 · 未发布");
    expect(screen.getByTestId("x-draft")).toHaveTextContent("local draft only");
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
  });
});
