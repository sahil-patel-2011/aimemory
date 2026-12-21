# NexusCore — exported desktop edition

Use an exported working tree, not a public deployment. Use Node 22.12+ or 24, Python 3.11–3.13 and Chrome/Edge on your computer. From the repository root:

    npm ci
    node src/local/setup.js --design-skill
    node src/local/run.js

The installer starts a temporary local MCP gateway, checks discovery and reads a disposable Handoff.md before cleaning up. It never loads your own vault during the check. Register each desktop client separately after setup.

The local preview is not a hosted MCP server. `setup.js` installs the external FastMCP and trsdn-obsidian-mcp distribution in a per-user virtual environment. Pass the full Python interpreter path as an argument if necessary. Review all dependencies before installing. The first two steps require the internet. The third command starts an in-memory local build of just the UI. Open the printed address in a top-level browser window, use Settings to choose your dedicated Markdown folder, add the same folder in Connectors, then follow MCP setup. Do not put your private notes or connector configuration in the code repository. To use a model on-device add an LM Studio profile. To read the architecture, migration notes, access risks, limitations, and production-readiness checklist, see Help & Docs or src/lib/guide.js.

The browser sample vault and My vault are local to the same browser and origin, not copied by a Git clone. Export copies before moving. Never give an agent access to a vault you have not reviewed.

The `--design-skill` option adds [Emil Kowalski’s main design engineering skill](https://github.com/emilkowalski/skills/tree/82d613b20ae1ef6e8c1951232d8f8edabf784f95/skills/emil-design-eng) and its license to this exported project for Claude Code and Codex. It skips existing skill directories. Review the source first, omit this flag to skip, then restart your agents.

## Account-free desktop and backups

The local launcher requires no NexusCore account and does not sync vaults. Open a dedicated Markdown folder from Settings to keep your working files on disk, outside browser storage. Use **Settings → Vault backups** to download a ZIP and keep a separate copy. If you want an off-device copy, manually upload the ZIP to a private Storage bucket in your own Supabase project. NexusCore never connects to Supabase. To restore, download and extract the ZIP into a new empty folder, then open it as your vault. The ZIP is not encrypted; review it before uploading.

## Coding agents and vault backups

In a project, open Coding agents & first-time import. Paste the export prompt into the current chat, review the Markdown it returns, and save it as a project memory. NexusCore cannot pull hidden provider history. After registering the vault with MCP, install the memory instructions and skill into your coding repository and restart your agent. Review the changed files, and trust supported lifecycle hooks only after review. Claude Code and Codex hooks remind the agent about project memory around compaction; they never read transcripts or force writes. Agent-created checkpoints depend on approved writes and the agent following the instructions.

Project files are copied into the disk vault under NexusCore Attachments. Settings → Download vault ZIP backs up the active vault. For a disk vault this includes hidden files, binary attachments and empty folders, up to 1 GB and 15,000 entries; close applications editing the vault before creating backups. The ZIP is not encrypted. Restore by extracting into a dedicated empty folder and opening that folder. Launcher configuration and keychain credentials are separate.

## Project recollection

Provider keys are saved in macOS Keychain, Windows Credential Manager (local machine persistence), or the persistent default collection of Linux Secret Service, never in browser storage, the vault or its backups. Use your own unlocked OS account. On Linux, run inside your desktop session with Secret Service running and a persistent default keyring configured. There is no plaintext or session-only key store fallback.

The normal local setup checks the keyring. To install and check just the keyring helper, run `node src/local/setup.js --keyring-only` from the exported repository. Then launch NexusCore and use Models & API keys to save credentials. Check keyring in that screen writes a temporary non-provider entry, reads it in a new process and deletes it. It never verifies keys with providers. Real keys remain available after a launcher restart or clearing browser storage; use the remove button or your OS credential manager to delete them.

Create a project in a disk vault, link its notes, then save the matching Markdown connector into ~/.nexuscore/nexus.json. The worker requires a dedicated real folder path, not a symlink. A separate local schedule authorizes a new dated Markdown recap in that folder without giving MCP agents write access. The worker matches the project identifier and reads all tagged originals including decisions. It skips hidden files, links and past recaps. Local indexing is deterministic; no remote AI is required. AI processing requires opt-in for each schedule and sends full tagged source files, including new or shared notes. The AI request limit is 240 KB; smaller models may have lower limits. No credentials or secrets belong in notes.

Original Markdown versions are archived before desktop recollection calls a model. NexusCore also archives project notes when saved, edited, or deleted in the app (My vault or a disk vault). Disk copies are in the vault’s hidden `.nexuscore-history` folder and vault ZIP. Browser versions are included in the My vault ZIP; browser storage is not a permanent backup. Extract and review a copy of an archived Markdown file before restoring it to an active path. Avoid storing secrets in project notes. Keep separate backups: local copies can be deleted or lost, and scheduled scans cannot recover external versions changed or removed between scans.

For LM Studio start its local server on port 1234. Pair devices in LM Link and choose the preferred device in LM Studio first. For cloud processing, add a provider key and confirm the project scope. For keyless scheduling in an agent instead, paste the generated task into the desktop provider and confirm there. It is not created automatically.

Schedules live outside the vault in ~/.nexuscore/recollection.json. One per project. Keep the local launcher running, not necessarily the browser tab. Times use the laptop clock. On wake, the latest missed run executes once, not once per missed interval. A claimed run that fails or is interrupted is not automatically retried. Open Recollection and refresh to see status. Removing the schedule stops future runs; clearing browser storage does not. To revoke access, remove schedules first, remove provider keys and update the saved gateway configuration.

## Icon license — Lobe Icons
MIT License

Copyright (c) 2023 LobeHub

Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.
