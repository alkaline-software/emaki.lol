# Settings ⌘,

Ten sections in a window of their own, from General to About.

## General

Your picture and name, shared by all the apps of [Alkaline Software](https://github.com/alkaline-software), then the window’s theme and its accent: Periwinkle, Leaf, Rose, Gold, Teal, Orchid or Peach. The list at the right of the section’s name picks the window’s language, from eight.

Under App, choose whether folders and files are picked in Emaki’s own panel or the system’s dialog, keep the display on while a session works, and be told when a session is done or needs you.

## Fonts

Two pages, Fonts and Size, chosen at the right of the section’s name.

### Fonts

Eight faces for the chat, four for CJK text, and four monospace faces for code and the terminals. A face with an arrow is downloaded when you pick it. Custom uses any font on your computer. Office fonts brings Aptos, and free faces that stand in for the others, so documents look right without Office.

### Size

Small, Medium and Large set every place at once. Custom is your own set: each place’s size, stepped a point at a time or typed.

## Writing

Spelling and grammar are checked in the composer and in files. Automatic tells the language from the text, American or British English too; you can also pick one: English, Spanish, French or German. Spanish, French and German are checked on a Mac only.

Under Suggestions, an agent you already use writes [what comes next](../docs/files.llms.md#suggestions) as you write in a file. It is off until you turn it on.

## Files

Whether a file opens rendered or raw, and format on save with the languages it covers. A language whose formatter you don’t have shows a button that brings it.

## Conversation

Three or more tool calls in a row fold into one row that opens. Then the key that sends, and what stands around the chat.

Side panels puts the [Files Panel](../docs/files.llms.md) and the [Terminal Panel](../docs/terminal.llms.md) on the sides you choose, and Margins does the same for the [Outline](../docs/outline.llms.md) and the layout, which brings in the [Agent CLI](../docs/agent-cli.llms.md). The last row chooses what opens those two: the handles in the margins, buttons at the ends of the path over the chat, or the keys alone.

## Agents

What a new session of each agent begins with. The mode starts at the agent’s automatic one, and Pi has no modes. The pills under the composer change these for one session ([Chats](../docs/chats.llms.md#mode-model-and-effort)).

Model calls is what Emaki asks a small model for, each a call on your account: explaining tool calls in plain words, and the [Outline](../docs/outline.llms.md)’s labels and summaries. Each has a switch, and each agent has a model to choose.

## Terminal

The terminal’s theme, its cursor, ligatures and copy on select. Its font and size are set in Fonts.

## Devices

In this section, you can connect to another computer in your local network, or other networks (which needs online service like [Tailscale](https://tailscale.com)).

### Turn on Remote Login

On the target computer, in System Settings, Sharing (for Linux, start its ssh server).

### Connect

Fill in the address and password of the target computer.

### Sign in

The sign-in credentials don’t work cross-computer, so you need to sign in from your controlling computer. Click Credentials beside the computer’s name, then the mark of an agent or GitHub that isn’t signed in. The Antigravity CLI signs in on that computer’s own screen.

## Shortcuts

The keys of the commands, in three lists: the window’s, those of a file and a PDF, and the raw editor’s, which are Sublime Text’s. Click a command’s keys and press new ones; a key already taken is refused, and a button puts a changed key back. The [Keys](../docs/keys.llms.md) page lists them as they begin.

## About

Who makes Emaki, the version, the licenses, and updates. Emaki checks for a new version once a day. If sessions are working when you update, it waits for them to finish.

Back to top
