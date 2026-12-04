import rawSnapshot from "../../public/x-status.json";

export type XPost = {
  id: string;
  url: string;
  created_at: string | null;
  text: string;
};

export type XDraft = {
  id: string;
  text: string;
  created_at: string | null;
};

export type XStatus = {
  schema: 1;
  kind: "x-public-posts";
  status: "not_synced" | "synced";
  handle: string | null;
  profile_url: string | null;
  fetched_at: string | null;
  source: string | null;
  reason: string | null;
  posts: XPost[];
  outbound: {
    mode: "draft_only";
    publishes: false;
    drafts: XDraft[];
  };
};

export const xStatus = rawSnapshot as XStatus;

export function visiblePosts(snapshot: XStatus): XPost[] {
  if (snapshot.status !== "synced" || !snapshot.handle) return [];
  return snapshot.posts;
}
