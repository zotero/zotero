# Zotero MCP Server

Model Context Protocol (MCP) support allowing AI apps to read and modify Zotero libraries via the bundled [`zotero-mcp-stdio`](https://github.com/zotero/mcp-stdio) bridge.

## Architecture & Layout

- `mcp.js` — Lifecycle, installing `zotero-mcp-stdio` to a stable per-user bin dir, writing per-profile `tools.json` and `zotero-mcp.json`, argument validation, library preloading, and tool dispatch.
- `server.js` — Local `/mcp` HTTP endpoint (JSON-RPC, returns 404 while `extensions.zotero.mcp.enabled` is off).
- `permissions.js` — Per-app, per-library grants, prompt dialogs, and temporary grants.
- `apps.js`, `appConfig.js`, `jsonc.js` — Known AI app registry, install detection, and surgical MCP config file editing (JSON/JSONC and Codex TOML).
- `tools.js` — Tool handlers, grouped into ten domain sections matching `resource/mcp/tools.json` and `test/tests/mcpToolsTest.js`.
- `resource/mcp/tools.json` — Single source of truth for server instructions, tool definitions, input/output schemas, MCP annotations/hints, and static permission metadata.

## Guiding Principles

Keep these invariants when adding or changing tools, schemas, or permissions.

### Tool API & Schemas

1. **One operation per tool.** Do not multiplex distinct actions behind an `action` parameter (e.g. separate `zotero_add_collection` / `zotero_update_collection`, `zotero_trash` / `zotero_restore_from_trash`). Each tool must be able to declare exact `required` arguments, MCP hints (`readOnlyHint`, `destructiveHint`, `idempotentHint`, `openWorldHint`), and a static permission where possible.
2. **Web API JSON names for object data; type-prefixed names for selectors.**
   - Object data in inputs and outputs follows Zotero's web API names (`parentItem`, `parentCollection`, `creatorSummary`, `annotationType`/`Text`/`Comment`/`Color`, `tag`, tag objects with `type`, top-level item fields in `zotero_update_items`).
   - Selector arguments name the kind of object they take (`itemKey`/`itemKeys`, `collectionKey`/`collectionKeys`, `savedSearchKey`/`savedSearchKeys`, never bare `key`/`keys`).
3. **Never depend on user UI settings.** Behavior and defaults must be predictable and locale-independent—not driven by quick-search mode, recursive-collections preference, Quick Copy citation style, or auto-attach PDFs. Use fixed, documented defaults (e.g. APA + Zotero locale, `findFiles: true`, `includeSubcollectionItems: false`) and stored English field/type/condition names rather than localized search-box syntax.
4. **Canonical, round-trippable representations.** Each concept should have one canonical representation across every tool, and when a read tool returns a given shape, the corresponding write tool should accept that same shape:
   - Pages are 1-based indices only—never page labels (PDF labels, stored annotation labels, and reader estimates can disagree).
   - Tag colors use Zotero's named palette (`Zotero.Tags.COLORS`).
   - Saved search conditions round-trip as the same structured condition tree across `zotero_list_saved_searches`, `zotero_search`, `zotero_add_saved_search`, and `zotero_update_saved_search` (`fileType` by name, `fulltextContent` text mode as a `mode` property), preserving hidden Zotero search options (such as `recursive`) across updates.
   - Reuse shared summary helpers (`describeAttachment()`, `describeItem()`, annotation summaries) so every tool describes items, attachments, and annotations identically.
5. **Minimal, strict outputs.**
   - Omit empty optional arrays, objects, strings, and `0` counts (`nonEmpty()`); keep a tool's primary result list even when empty.
   - Write tools return minimal confirmations (keys, links, diffs) rather than echoing unchanged summaries.
   - Output schemas must declare every returned field (enforced strictly in `callMCPTool()` with `additionalProperties: false`, except dynamic item fields in `zotero_get_items`) and mark always-present fields `required`.
   - Cap large inline text payloads (50,000 characters for `zotero_get_notes` with `nextItemKeys` pagination and for inline `zotero_export`).
6. **Consistent missing-key and error semantics.**
   - Multi-key read tools return unknown or trashed keys in `missing` (via `getItemsByKey()`), except `zotero_get_items`, which returns trashed items with `deleted: true`; write tools throw `Zotero.MCP.ToolError`.
   - Reject nonsensical argument combinations, empty strings (`minLength: 1`), and empty optional arrays (`minItems: 1`) in `inputSchema` or before mutating anything.
   - Throw `Zotero.MCP.ToolError` for expected user- or model-facing errors (bad arguments, missing keys, permission denials); unexpected exceptions are logged via `Zotero.logError()` before their message is returned.
7. **Token-lean, unambiguous `tools.json`.**
   - Cross-cutting rules (e.g. tools default to My Library unless given a `libraryID`, permissions, undo) belong once in `instructions` rather than being repeated on every tool or parameter description.
   - Don't repeat sensible defaults, limits, or advice that a `notice` or error already gives when relevant.
   - Tool `title` values appear in approval prompts and must clearly distinguish reads from writes/downloads.
   - Set `openWorldHint` explicitly on every tool (per the MCP specification's `ToolAnnotations` defaults, omitting `openWorldHint` implies `true`).

### Safety, Permissions & Undo

8. **Least privilege, with expiring path-scoped file and delete grants.**
   - Read and UI tools require no permission.
   - `delete`, `readFiles`, and `writeFiles` expire after 1 hour (`TEMPORARY_GRANT`) rather than allowing permanent grants, preventing apps without direct filesystem access from silently exfiltrating or overwriting arbitrary files.
   - File prompts always display the target path (and distinguish replace/rename), parallel calls for different paths must never share a single prompt, and single-file exports must match the translator's target extension (or `.html`/`.txt` when none is set).
   - Never overwrite a folder or an export-with-files directory.
9. **Atomic transactions and single-step undo.**
   - Every write tool runs in one transaction via `edit()` so the user can undo the entire call in one step (`Edit → Undo Changes by <app>`). This includes tag renames/deletes (editing each item rather than calling direct-SQL `Zotero.Tags` methods) and synced settings such as tag colors.
   - Validate all inputs and check `item.isInTrash()`, `item.isEditable()`, and `library.filesEditable` before mutating. Pass mutated objects to `edit()` so rolled-back transactions reload in-memory state.
   - Guard against clobbering concurrent user edits (`dateModified` check on `zotero_edit_note` replace; refuse to replace notes containing highlights, citations, or images that Markdown cannot represent).

### Time Budgets & Responsiveness

10. **One shared 45 s call budget (`Zotero.MCP.CALL_BUDGET`).**
    - The permission dialog and the tool handler share a single 45 s deadline, shorter than `zotero-mcp-stdio`'s 50 s timeout so late approvals don't time out in the bridge with an unknown outcome.
    - Bound slow waits with `untilDeadline()` and bound concurrency (e.g. `LOOKUP_CONCURRENCY = 3` for identifier lookups; sequential rendering with deadline checks for annotation images). Let unstoppable background work finish cleanly with its own undo step and report partial/unfinished state consistently (`status: "pending"`, `identification: "pending"`, `nextPage`, or `timedOut`).
    - Keep read tools fast and side-effect-free—for example, `zotero_get_notes` and `zotero_get_context` only return `imagePath` for annotation images that are already cached, leaving on-demand PDF rendering to `zotero_render_annotation_images`.
11. **Don't steal focus.** Never raise or focus Zotero windows unless the caller explicitly passes `focus: true`.

### Core Integration & Profiles

12. **Prefer public Zotero core APIs over MCP-side workarounds.** Extract reusable logic into Zotero core rather than polling, duplicating behavior, or touching private state in `tools.js`.
13. **Profile isolation.** Store `tools.json` and `zotero-mcp.json` in the profile directory so multiple Zotero profiles/versions (e.g. release and beta) do not overwrite each other's tools or launch the wrong profile.
