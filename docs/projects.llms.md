# Projects

The sidebar lists your sessions grouped under their projects.

## Projects

All sessions in Emaki are project-based, all listed in the sidebar. **Open a Project** at its top (⌘O) opens a folder in Emaki’s own panel and starts a session there; the folder moves to the top of your projects. The panel shows a folder as a list, in columns or as icons, and keeps your home, Documents and, on a Mac, iCloud Drive pinned at its left, and you can pin any folder you like. On your own computer, [Settings](../docs/settings.llms.md#files) can open the system’s dialog instead. To start another session in a project, click the + on its row, or press ⌘T in the project you are in. Pinned projects stand first, and you can show or hide sessions. Two buttons stand at the right of the computer’s name. The first folds every open project at once, and what is open or shut stays so after a relaunch. The second, Pull All Repos, pulls every project that is a git repository and has new commits to pull; it is pale while none has. A project’s right-click menu has Pull too.

Beside Open a Project, a small card holds All Sessions (⌘L) and [Agents](../docs/agents.llms.md) (⌘E); a second click on the lit one closes its page. The name at the very top goes to the home page and back (⌘⇧H), where your recent projects on each computer stand two to a row.

What you put away is a line of buttons at the foot of your projects: Archived, Old (projects whose folder is gone), Temporary, Hidden, and the Trash. Each opens its list over the line. If you rename or move a project’s folder, its sessions follow it.

The projects belong to one computer, named at the top of their card: This computer, or a device you saved in [Connected Devices](../docs/settings.llms.md#connected-devices). The switcher at the foot of the sidebar lists your computers and opens one; Connect a Device… under them adds another. The network icon beside a computer’s name is green while it is connected. One that isn’t shows why (Asleep, Out of reach, Disconnected) and a button for each of its addresses to connect by.

A session on another computer runs there, with that computer’s files, terminal and git. Its Antigravity and Pi sessions are not listed yet.

Put away (⌘⇧B), the sidebar folds to a rail of icons: search, Open a Project, All Sessions, Agents, and Projects, which opens your projects beside the rail until you choose one.

## Sessions

### In the sidebar

Sessions are managed under their projects. A session’s leading logo tells you which agent it belongs to and lights up while the agent runs. A dot shows where the session stands: orange while a question waits for you, blue while the agent works or something it started still runs, green for half an hour after it finishes. A project’s folder shows the most urgent of these colors. A bar at the left marks a session that is open in a tab. Claude Code, Codex, Antigravity and Pi sessions sit side by side, each read from the agent’s own files.

### All Sessions

All Sessions (⌘L) lists every project and session with the day it was last used. This page provides plenty of ways of easily managing your existing sessions.

## Archiving

Claude Code deletes its transcripts after 30 days. Emaki copies each one into `~/.alkaline/emaki/archive`, and each Antigravity and Pi transcript too. Codex never deletes sessions by age, so Emaki reads them in place.

An archived session is kept but not continued until you unarchive it. You can archive and unarchive Claude Code, Codex and Pi sessions yourself; the Antigravity CLI keeps its conversations itself. An unarchived Claude Code session goes back to Claude Code dated now, so its thirty days start again.

## Tabs

Each open session is a tab, grouped by project. ⌘1 to ⌘9 switch tabs, ⌘W closes one, ⌘⇧T reopens the last one closed, and you can drag tabs to reorder them.

Back to top
