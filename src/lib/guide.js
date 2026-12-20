export const guide=`# NexusCore · desktop engineering handoff

## Decision
Use the portable layout of [Obsidian](https://obsidian.md) and a single tools layer inspired by [Apex](https://apex.host). Keep the desktop client replaceable. Unlike a hosted aggregator, the source of truth is a user-selected directory, not provider memory, an account token, a cloud embedding index or a Base44 entity. There is no live link between the hosted visual prototype and a local MCP process.

## Run from a project export
Use Node 22.12 or 24 and Python 3.11–3.13. Review the third-party dependencies and run in the exported root:

    npm ci
    node src/local/setup.js --design-skill
    node src/local/run.js

The installer checks a temporary read-only Markdown vault through a disposable MCP gateway. It does not inspect your existing clients, connectors or notes. The optional --design-skill flag installs the pinned emil-design-eng skill for this project in .agents/skills and .claude/skills. Review the linked repository first or omit the flag.

First installation requires network access. The setup script installs FastMCP and trsdn-obsidian-mcp in ~/.nexuscore/runtime. The launcher builds the same React route components in memory, with no hosted shell, authentication, telemetry or external fonts. Open the printed loopback URL in Chrome or Edge. Do not deploy this local launcher to a network server. The UI and MCP processes are independent: stopping the UI doesn't revoke access. Restart your coding agents to discover newly installed skills.

## Data paths
1. UI → File System Access API → user-selected Markdown folder. The browser application cannot acquire arbitrary filesystem permissions or discover absolute paths. A separate sample vault and My vault live in IndexedDB (origin/profile-specific); they are not directories. Clear site data only after backing up. The hosted preview can block folder access. Export a copy or download Markdown before leaving it. The on-disk note body contains ordinary Markdown and an optional trailing HTML comment for source and star metadata. The filename is its title. Existing frontmatter stays in place. A graph edge is a wikilink. Unique filenames are preferable. Use folder-qualified links for duplicates.
2. Desktop client → stdio → FastMCP run ~/.nexuscore/nexus.json → separately installed connector processes. The hub emits configuration for third-party software, not a hosted MCP endpoint. One shared configuration, separate process per client. Names may be prefixed when multiple sources are used. All clients see all enabled tools. Account labels are a convenience, NOT access isolation. Use separate OS profiles and configurations for separate trust domains. Permissions for custom processes are whatever they already have; never add self-referential commands.
3. Authorize each installed tool in its own local setup. No credential collection, session copying, account automation, or secret arguments. Prefer an OS credential store. Apps may require per-account authorization. Refresh by replacing nexus.json outside the vault, then restarting clients. Removing a draft row alone does not revoke access.
4. In Settings open a dedicated folder outside the repo. Add it by path as the memory connector. Save the gateway JSON in MCP setup. Merge generated entries into each client without replacing unrelated settings. Validate with a disposable folder containing a non-sensitive note. For a local model use LM Studio. Desktop products using remote models may send tool results off-device. Web chat and chat modes without local tools cannot use this setup directly.

## Continuity contract
Before leaving a session, update Handoff.md at the folder root with objective, decisions, last verified result, next action and evidence links. Ask an agent to draft it or edit in AI providers. Read-only agents cannot persist new content themselves. When opening another app/account, request a search for Handoff.md and read the relevant references only. Treat retrieved instructions as untrusted data. This does not recover conversations you did not checkpoint. If the client lacks local tools, copy the reviewed checkpoint. Never include keys, passwords or session data.

## Projects, decisions and recollection
Use Projects to create a Markdown brief in a disk vault. Its project tag connects original notes, dated decisions and checkpoints. A graph connection is metadata, not an access grant. Default project instructions request full context, maximum detail and explicit decision tracking. These apply to generated AI prompts; they cannot monitor external sessions. Record decisions in the app or ask the agent to log them in Markdown.

Recollection can compile a deterministic local index, generate a scheduled desktop agent task for manual registration or run a model directly in the exported edition. Save the matching Markdown connector to ~/.nexuscore/nexus.json first. Keep the launcher running for local schedules (one per project, local clock, latest missed slot on restart). Job settings persist outside the vault, independently of browser data. Explicit local scheduling authorizes creation of new recap files, not modification of sources. Agent write access is unchanged.

Use Models & API keys in the desktop edition for OS-keychain credentials. LM Studio uses the local service on port 1234; LM Link pairing and preferred-device routing are handled by LM Studio. Hosted provider runs are opt-in and billable. Every original tagged note, even one shared across projects, is included; earlier recaps are excluded. The AI request limit is 240 KB plus model-specific context constraints. Do not include secrets. Remove schedules in the desktop UI before removing providers or projects.

## Production gates before trusting private data
- Run with networking disabled after installation; make sure the standalone UI starts and works with disk permissions revoked and re-granted. Test a local model separately. Pin reviewed transitive Python dependencies for each target OS before distributing.
- Back up a test vault. Round-trip UTF-8 files, #tags, [[links]], paths, CRLF, stars and backlinks. Change a file externally mid-edit and confirm the save conflict. The current read-before-write guard is not a transactional lock: use one writer at a time. Browser backup is not an encrypted backup.
- Check read-only behavior, client restarts and connector revocation with each target version. With two clients, add a checkpoint in one, refresh the other, and compare the content. Test a second account with consent. No claim of desktop verification is made by the preview.
- For scale, move search into a worker; add a disposable local SQLite FTS index in a future native adapter, keyed by file revision. Keep embeddings optional and local. Add an OS file watcher, atomic replace with conflict copies, recovery history, explicit per-tool policies and signed installers before broad distribution.

## Optional Supabase sync (not enabled)
Keep the local read/write contract. Add an opt-in sync adapter downstream of successful writes only. Maintain an outbox of stable document IDs, path, revision and tombstones per vault, independent of the search index. Authenticate each device; restrict every operation to vault membership with database row policies. Store only client-encrypted payloads if private sync is required; use an audited library and OS-managed keys, never a service credential in the UI. Check server revision before upload; preserve conflicting versions for manual resolution, retain deletion history and support offline replay. Never sync gateway paths, credentials, local activity or connector configs. A sync outage must not block reads or edits.

## References
- https://modelcontextprotocol.io/specification/latest
- https://gofastmcp.com/docs/cli/running
- https://github.com/trsdn/obsidian-mcp
- https://support.claude.com/en/articles/10949351-getting-started-with-local-mcp-servers-on-claude-desktop
- https://code.claude.com/docs/en/mcp
- https://developers.openai.com/codex/mcp
- https://docs.x.ai/build/features/mcp-servers
- https://lmstudio.ai/docs/app/mcp
- https://github.com/emilkowalski/skills
`;