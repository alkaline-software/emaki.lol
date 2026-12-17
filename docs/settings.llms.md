# Settings ⌘,

Eleven sections in a window of their own, from Appearance to About.

## Appearance

Your avatar and name, the window’s theme, and its accent: Periwinkle, Orchid, Rose, Amber, Moss, Jade or Teal. The list at the right of the section’s name picks the window’s language, from eight. Under Power, a switch keeps the display on while a session works.

## Text

Two pages, Fonts and Size, chosen at the right of the section’s name.

### Fonts

Eight faces for the chat, four for CJK text, and four monospace faces for code and the terminals. Custom uses any font on your computer.

### Size

Small, Medium and Large set every place at once. Custom is your own set: each place’s size, stepped a point at a time or typed. The rendered editor’s size is the previews’ too.

## Conversation

How the chat draws the agent’s work: three or more tool calls in a row fold into one row that opens, and the [Outline](../docs/outline.llms.md) can be turned off. Then the composer: the key that sends, auto-capitalization, live markdown, and spelling and grammar checked as you type, in US or UK English, Spanish, French or German. Spanish, French and German are checked on a Mac only.

## Model calls

Everything Emaki asks a small model for, each a call on your account: the plain-word explanations of tool calls, and the Outline’s labels and summaries. Each has a switch, and Claude Code and Codex each have a model to choose for them, from their own lists.

## New sessions

Each agent’s permission mode, model and effort for a new session. Pi has no permission modes. The pills under the composer change them for one session ([Chats](../docs/chats.llms.md#mode-model-and-effort)).

## Panels

Which side each goes on: the [Files Panel](../docs/files.llms.md) and the [Terminal Panel](../docs/terminal.llms.md), one at each side of the chat, and in its margins the [Outline](../docs/outline.llms.md)’s seam and the layout’s, which brings in the [Agent CLI](../docs/agent-cli.llms.md). Each pair is one choice, in the order they stand from left to right.

## Files

Whether a file opens rendered or in the raw editor, whether Open a Project uses Emaki’s panel or, on your own computer, the system’s dialog, and format on save with the languages it covers, each with its own formatter. Reset puts back the folders Open a Project had pinned at first.

## Terminal

The terminal’s theme, its cursor, ligatures and copy on select. Its face is set in Fonts and its size in Size.

## Connected Devices

In this section, you can connect to another computer in your local network, or other networks (which needs online service like [Tailscale](https://tailscale.com)).

### Turn on Remote Login

On the target computer, in System Settings, Sharing (for Linux, start its ssh server).

### Connect

Fill in the address and password of the target computer.

### Sign in

The sign-in credentials don’t work cross-computer, so you need to sign in from your controlling computer. Click Credentials beside the computer’s name, then the mark of an agent or GitHub that isn’t signed in. The Antigravity CLI signs in on that computer’s own screen.

## Shortcuts

The keys of the window’s commands, in two lists: the window’s, Sessions and Panels, and the raw editor’s Sublime Text commands, Lines and Text. Click a command’s keys and press new ones; a key already taken is refused, and a button puts a changed key back. The [Keys](../docs/keys.llms.md) page lists them as they begin.

## About

Who makes Emaki, the version, and updates: Emaki checks once a day, and installs nothing without you.

Back to top
