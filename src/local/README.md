# NexusCore — exported desktop edition

Use an exported working tree, not a public deployment. Use Node 22.12+ or 24, Python 3.11–3.13 and Chrome/Edge on your computer. From the repository root:

    npm ci
    node src/local/setup.js --design-skill
    node src/local/run.js

The installer starts a temporary local MCP gateway, checks discovery and reads a disposable Handoff.md before cleaning up. It never loads your own vault during the check. Register each desktop client separately after setup.

The local preview is not a hosted MCP server. `setup.js` installs the external FastMCP and trsdn-obsidian-mcp distribution in a per-user virtual environment. Pass the full Python interpreter path as an argument if necessary. Review all dependencies before installing. The first two steps require the internet. The third command starts an in-memory local build of just the UI. Open the printed address in a top-level browser window, use Settings to choose your dedicated Markdown folder, add the same folder in Connectors, then follow MCP setup. Do not put your private notes or connector configuration in the code repository. To use a model on-device add an LM Studio profile. To read the architecture, migration notes, access risks, limitations, and production-readiness checklist, see Help & Docs or src/lib/guide.js.

The browser sample vault and My vault are local to the same browser and origin, not copied by a Git clone. Export copies before moving. Never give an agent access to a vault you have not reviewed.

The `--design-skill` option adds [Emil Kowalski’s main design engineering skill](https://github.com/emilkowalski/skills/tree/82d613b20ae1ef6e8c1951232d8f8edabf784f95/skills/emil-design-eng) and its license to this exported project for Claude Code and Codex. It skips existing skill directories. Review the source first, omit this flag to skip, then restart your agents.

## Icon license — Lobe Icons
MIT License

Copyright (c) 2023 LobeHub

Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.
