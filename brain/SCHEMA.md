---
id: schema
status: stub
owner: lukebest
asserted_by: nobody
---

# SCHEMA

Public, versioned memory for the digital twin in this repository.
These files are data. They are not a biography, and they are not permission to invent one.

## Format

Each memory file is Markdown with YAML frontmatter.

Required keys:

- `id` — stable name of the file
- `status` — `stub`, `draft`, or `active`
- `owner` — `lukebest`
- `asserted_by` — who wrote the claims. `nobody` while the file is still a stub. `workflow:sync-public-activity` when that workflow wrote factual public activity. `luke-request:2026-12-05` on `views.md` when that file is the one-time sourced draft Luke asked for on that date. The sync workflow must not use that value, and it must not write `views.md`.

## Files

| file | what belongs here | state |
| --- | --- | --- |
| `tech_stack.md` | public technical stack, written by Luke | stub |
| `projects.md` | public projects, written by Luke | stub |
| `voice.md` | speaking style, written by Luke | stub |
| `views.md` | sourced public views from posts already in `public/x-status.json`, after Luke asks | stub until that ask; `draft` after the one-time fill |
| `recent_memory.md` | factual public GitHub activity, plus the public X snapshot when one is stored | draft, workflow-owned until Luke edits it |
| `public_x_memory.md` | sourced summary of public X posts already stored in `public/x-status.json` | draft, workflow-owned public-signal memory; later syncs may append |

## Rules

1. A `stub` has no personality, opinions, catchphrases, email address, or names beyond the GitHub username `lukebest`.
2. Do not fill a stub by inferring from chat, commits, the old wiki, or a model’s guesses. The one exception is rule 8.
3. Only sentences written into the file count as memory.
4. `recent_memory.md` may also hold factual public GitHub activity copied from the official API by `.github/workflows/sync-public-activity.yml`, and a public X section copied from `public/x-status.json`. That is not a biography. `asserted_by` must be `workflow:sync-public-activity`. `status` stays `draft`. The workflow must not set it to `active`.
5. Move a file to `active` only when Luke replaces the body himself.
6. The workflow must not edit `views.md`, `voice.md`, `projects.md`, or `tech_stack.md`. A later sync must not rewrite `views.md`, even if that file is already a sourced draft.
7. `public_x_memory.md` is routine public-signal memory for chat. `asserted_by` must be `workflow:sync-public-activity`. `status` stays `draft`. It is not an active personal-views file. Later syncs may append a dated section when `public/x-status.json` has a new `fetched_at`. They must not rewrite earlier sections. Each claim in an appended section must cite a post `url` and `created_at` already stored in that snapshot. The confirmed public X handle is only the handle already stored there. The file must not copy an X bio, location, or display name in as a confirmed identity fact. Nothing in this file is permission to edit `views.md`, `voice.md`, `projects.md`, or `tech_stack.md`. Rule 8 is a separate ask. It does not let this file, or a later sync, fill or refresh `views.md`.
8. `views.md` may contain sourced public-X summaries when Luke has asked to fill it from posts already stored in `public/x-status.json`. Each claim cites a post `url` and `created_at` from that snapshot. `status` stays `draft`. `asserted_by` is `luke-request:2026-12-05` for the ask on that date, and it must not be `workflow:sync-public-activity`. The file is draft public-signal memory, not a complete or authorized autobiography, and it is not `active` until Luke replaces the body himself. Later syncs must not rewrite it. `voice.md`, `projects.md`, and `tech_stack.md` stay stubs until Luke writes them or asks.

## Machine writes

The sync workflow may refresh `recent_memory.md` from public GitHub events, public repositories, public star counts, and public stars the account has given. Each entry needs a date and a source URL when the API provided them. A missing count stays unavailable. It must not write personality, views, catchphrases, email addresses, legal names, or location.

The same workflow may copy `public/x-status.json` into that memory file and into the status card. The snapshot schema is:

- `status`: `not_synced` or `synced`
- `handle`: a public X handle already written in the file, or `null`
- `posts`: public posts already written in the file, each with `url`, `created_at`, and `text`
- `outbound.mode`: `draft_only`
- `outbound.publishes`: `false`
- `outbound.drafts`: text kept in the file, not sent anywhere

If `handle` is null, the workflow leaves `not_synced` and writes no posts. It does not read an X token, call the X API, or publish. It does not copy `twitter_username` from the GitHub user API. A draft is not a post.

The same workflow may append to `public_x_memory.md` from that stored snapshot. Appending does not call the X API. A section whose `fetched_at` is already in the file is left as written. It still does not edit `views.md`, `voice.md`, `projects.md`, or `tech_stack.md`. A sourced draft already in `views.md` stays as written.

## WAITING FOR LUKE

`tech_stack.md`, `projects.md`, and `voice.md` stay empty on purpose. The chat uplink treats a stub as “not known”, and must not improvise.

`views.md` may hold the one-time sourced draft in rule 8. That draft is public-signal memory from the named snapshot. It is not a complete autobiography. The workflow does not refresh it.
