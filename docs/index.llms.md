# Get Started

Download the app and install an agent to get started.

## Install

### Download Emaki

For macOS, Windows and Linux.

[Download](https://github.com/alkaline-software/emaki/releases/latest)

[**macOS** Apple silicon](https://github.com/alkaline-software/emaki/releases/latest/download/Emaki-mac-arm64.dmg) [**macOS** Intel](https://github.com/alkaline-software/emaki/releases/latest/download/Emaki-mac-x64.dmg) [**Windows** x64](https://github.com/alkaline-software/emaki/releases/latest/download/Emaki-windows-x64-setup.exe) [**Windows** ARM](https://github.com/alkaline-software/emaki/releases/latest/download/Emaki-windows-arm64-setup.exe) [**Linux** x64 .deb](https://github.com/alkaline-software/emaki/releases/latest/download/Emaki-linux-x64.deb) [**Linux** ARM .deb](https://github.com/alkaline-software/emaki/releases/latest/download/Emaki-linux-arm64.deb) [**Linux** x64 AppImage](https://github.com/alkaline-software/emaki/releases/latest/download/Emaki-linux-x64.AppImage) [**Linux** ARM AppImage](https://github.com/alkaline-software/emaki/releases/latest/download/Emaki-linux-arm64.AppImage) [**Other systems**](https://github.com/alkaline-software/emaki/releases/latest)

### Install the agents

Emaki works with Claude Code, Codex, the Antigravity CLI and Pi.

[Claude Code](https://docs.claude.com/en/docs/claude-code) [Codex](https://developers.openai.com/codex/cli) [Antigravity](https://antigravity.google/docs/cli) [Pi](https://pi.dev/docs/latest)

### Git (optional)

Install Git and the GitHub CLI to commit, branch and push from Emaki.

[Git](https://git-scm.com/downloads) [GitHub](https://cli.github.com)

The [Agents](../docs/agents.llms.md) page (⌘E) checks whether your agents and Git are installed and walks you through installing them.

## Open a project

Click **Open a Project** at the top of the sidebar, or press ⌘O, and choose a folder in Emaki’s own panel, on this computer or a [connected one](../docs/settings.llms.md#devices). You can also drop a folder on Emaki’s Dock icon, or open it with Emaki from the Finder. That starts a session in the folder, with a tab and a row in the sidebar. Pick an agent beside the composer and type your first prompt. To pick up an older session, find it in the sidebar: every session on this computer is listed under its project, whichever agent it is from.

Emaki opens on its home page, with your recent projects on each of your computers. The name at the top of the sidebar, or ⌘⇧H, goes home and back.

Emaki copies every Claude Code, Antigravity and Pi session into `~/.alkaline/emaki/archive`, and keeps catching up, so a session the agent has deleted is still here. See [Projects](../docs/projects.llms.md).

## Layout

The sidebar and the chat are always there. Two panels are hidden until you need them: the Files Panel opens at the chat’s left and the Terminal Panel at its right, each from a button at an end of the strip over the chat. Two more things wait in the chat’s margins. The Outline is a drawer that slides out into the left margin, and the Agent CLI, your agent’s own screen, takes the chat’s place from the right margin and gives it back. Each has a handle in its margin, a line with a knob halfway, which shows when the pointer comes near. [Settings](../docs/settings.llms.md#conversation) puts each on the side you choose, and can open the two by buttons in place of the handles.

[Projects](../docs/projects.llms.md)

[Chats](../docs/chats.llms.md)

[Files](../docs/files.llms.md) ⌘⇧F

[Outline](../docs/outline.llms.md) ⌘⇧O

[Terminal](../docs/terminal.llms.md) ⌘⇧S

[Agent CLI](../docs/agent-cli.llms.md) ⌘⇧L

## What Emaki keeps

Everything Emaki keeps is in `~/.alkaline/emaki`, beside the other apps of [Alkaline Software](https://github.com/alkaline-software). An older `~/.emaki` moves there by itself.

|  |  |
|----|----|
| `archive/` | every Claude Code, Antigravity and Pi session, copied byte for byte |
| `logs/` | each session rendered as markdown |
| `search.db` | the full-text index, and the [tokens](../docs/usage.llms.md) each session used |
| `agents/` | the [agents you built](../docs/agents.llms.md#your-own-agents), a folder each |
| `config.json` | your settings |
| `state/` | what the window remembers, with the messages you haven’t sent |
| `remote/` | sessions copied from your [connected computers](../docs/settings.llms.md#devices) |
| `remote-files/` | files you opened on them |

Codex never deletes sessions by age, so Emaki reads them where Codex keeps them.

Emaki changes one setting in Claude Code: its status line, which feeds Emaki’s own [status line](../docs/chats.llms.md#status-line) under the composer. To put yours back, run `emaki-core statusline restore`.

Back to top
