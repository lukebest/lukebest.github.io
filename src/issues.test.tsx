import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, test, vi } from "vitest";
import { App } from "./App";
import { Transcript } from "./components/Transcript";
import { issueSnapshot, refreshIssueLog, type IssueSnapshot } from "./data/issues";
import { LocaleProvider } from "./i18n/LocaleProvider";

const oneIssue: IssueSnapshot = {
  schema: 1,
  kind: "github-issues",
  source: "https://api.github.com/repos/lukebest/lukebest.github.io/issues?state=all",
  repository: "lukebest/lukebest.github.io",
  fetched_at: "2026-12-03T00:00:00.000Z",
  issues: [
    {
      number: 7,
      title: "How does the host boot?",
      state: "open",
      created_at: "2026-12-02T03:04:05Z",
      html_url: "https://github.com/lukebest/lukebest.github.io/issues/7",
      excerpt: "boot sequence",
      labels: ["ask_tech"],
    },
  ],
};

describe("issue log", () => {
  test("keeps empty slots when the snapshot has no issues and does not invent a chat reply", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => {
        throw new Error("offline");
      }),
    );
    const user = userEvent.setup();
    render(<App />);

    expect(issueSnapshot.issues).toHaveLength(0);
    expect(screen.getAllByText("empty")).toHaveLength(3);
    expect(screen.getAllByText("no GitHub issue in this slot")).toHaveLength(3);
    expect(screen.getByTestId("issue-slot-0").querySelector("a")).toBeNull();
    expect(screen.getByTestId("issue-slot-1").querySelector("a")).toBeNull();
    expect(screen.getByTestId("issue-slot-2").querySelector("a")).toBeNull();

    await user.type(screen.getByTestId("neural-input"), "hello local");
    await user.click(screen.getByTestId("neural-submit"));

    expect(screen.getByTestId("local-line")).toHaveTextContent("hello local");
    expect(await screen.findByTestId("notice")).toHaveTextContent("There is no reply, and none was invented.");
    expect(screen.getByTestId("local-line")).toHaveTextContent("There is no reply, and none was invented.");
    expect(screen.queryByTestId("twin-reply")).not.toBeInTheDocument();
    expect(screen.getAllByText("empty")).toHaveLength(3);
    vi.unstubAllGlobals();
  });

  test("renders one real issue, leaves the other slots empty, and labels the reply as the digital twin", () => {
    render(
      <LocaleProvider>
        <Transcript held={[]} onClear={() => {}} issueLog={oneIssue} refreshIssues={async (current) => current} />
      </LocaleProvider>,
    );

    const link = screen.getByRole("link", { name: "How does the host boot?" });
    expect(link).toHaveAttribute("href", "https://github.com/lukebest/lukebest.github.io/issues/7");
    expect(screen.getByText("2026-12-02")).toBeInTheDocument();
    expect(screen.getByText("open")).toBeInTheDocument();
    expect(screen.getByText("boot sequence")).toBeInTheDocument();
    expect(screen.getByText("ask_tech")).toBeInTheDocument();
    expect(screen.getAllByText("empty")).toHaveLength(2);
    const slot = screen.getByTestId("issue-slot-0");
    expect(slot).toHaveTextContent("digital twin");
    expect(slot).toHaveTextContent("not Luke");
    expect(screen.queryByText(/^Luke$/)).not.toBeInTheDocument();
  });

  test("a failed refresh keeps the snapshot", async () => {
    const fetcher = vi.fn(async () => {
      throw new Error("rate limit");
    });
    await expect(refreshIssueLog(oneIssue, fetcher as unknown as typeof fetch)).resolves.toBe(oneIssue);
  });

  test("a live refresh drops pull requests and does not invent a third issue", async () => {
    const fetcher = vi.fn(async () => ({
      ok: true,
      json: async () => [
        {
          number: 9,
          title: "second",
          state: "closed",
          created_at: "2026-12-02T00:00:00Z",
          html_url: "https://github.com/lukebest/lukebest.github.io/issues/9",
          body: "",
          labels: [],
        },
        {
          number: 3,
          title: "first",
          state: "open",
          created_at: "2026-12-01T00:00:00Z",
          html_url: "https://github.com/lukebest/lukebest.github.io/issues/3",
          body: "hello secret@example.com",
          labels: [{ name: "ping_me" }],
          user: { login: "someone" },
        },
        {
          number: 2,
          title: "pull",
          state: "closed",
          created_at: "2026-12-03T00:00:00Z",
          html_url: "https://github.com/lukebest/lukebest.github.io/pull/2",
          pull_request: {},
        },
      ],
    }));

    const next = await refreshIssueLog(issueSnapshot, fetcher as unknown as typeof fetch);
    expect(next.issues.map((issue) => issue.number)).toEqual([9, 3]);
    expect(next.issues[1]?.excerpt.includes("secret@example.com")).toBe(false);
    expect(JSON.stringify(next).includes("someone")).toBe(false);
  });
});
