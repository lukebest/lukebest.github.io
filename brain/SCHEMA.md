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
- `asserted_by` — who wrote the claims. `nobody` while the file is still a stub. `workflow:sync-public-activity` when that workflow wrote factual public activity.

## Files

| file | what belongs here | state |
| --- | --- | --- |
| `tech_stack.md` | public technical stack, written by Luke | stub |
| `projects.md` | public projects, written by Luke | stub |
| `voice.md` | speaking style, written by Luke | stub |
| `views.md` | public views, written by Luke | stub |
| `recent_memory.md` | factual public GitHub activity | draft, workflow-owned until Luke edits it |

## Rules

1. A `stub` has no personality, opinions, catchphrases, email address, or names beyond the GitHub username `lukebest`.
2. Do not fill a stub by inferring from chat, commits, the old wiki, or a model’s guesses.
3. Only sentences written into the file count as memory.
4. `recent_memory.md` may also hold factual public GitHub activity copied from the official API by `.github/workflows/sync-public-activity.yml`. That is not a biography. `asserted_by` must be `workflow:sync-public-activity`. `status` stays `draft`. The workflow must not set it to `active`.
5. Move a file to `active` only when Luke replaces the body himself.
6. The workflow must not edit `views.md`, `voice.md`, `projects.md`, or `tech_stack.md`.

## Machine writes

The sync workflow may refresh `recent_memory.md` from public GitHub events, public repositories, public star counts, and public stars the account has given. Each entry needs a date and a source URL when the API provided them. A missing count stays unavailable. It must not write personality, views, catchphrases, email addresses, legal names, or location.

## WAITING FOR LUKE

`tech_stack.md`, `projects.md`, `voice.md`, and `views.md` stay empty on purpose. A future chat uplink must treat a stub as “not known”, not as a prompt to improvise.
