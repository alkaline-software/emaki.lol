# Chats

Main panel of Emaki, with high-quality rendering and smooth UX.

## Transcript

Chat transcripts are well-rendered with high-quality interface. Agent tool calls are stacked to release reading pressure. You can expand them and, for Claude Code and Codex, get summaries of each tool call to understand what happened. When the agent asks questions, the card over the composer has a tab for each. Artifacts, background jobs, subagents and important notifications are shown at the bottom right of the composer, and you can toggle them as you need. They work the same way for every agent.

When you scroll up, a button over the composer takes you back to the end, or to what is new. ⌘+ and ⌘− make the chat’s words larger and smaller, and ⌘0 puts them back.

In a Claude Code session, each of your messages has a rewind button beside its copy button, and a rewind done in the Agent CLI is followed in the chat too. Code blocks have a copy button, and a right click on a link copies it. Click a file in the chat to open it beside the chat.

## Find and export

⌘F finds words in the chat, inside tool calls too. It begins at the match nearest to where you are, and ↩︎ goes to the next. To look through every session, use the [search](../docs/projects.llms.md#search).

**Export…** in a session’s right-click menu saves the chat as a PDF, a picture, a Word document, a web page or Markdown.

## Margins

The chat’s two margins each hold a handle, a line down the margin with a knob halfway, shown while the pointer is near. The left one slides out the [Outline](../docs/outline.llms.md), a drawer of every round. The right one switches the chat for the [Agent CLI](../docs/agent-cli.llms.md), your agent’s own screen, and back. [Settings](../docs/settings.llms.md#conversation) puts each on the side you choose. It can also show buttons in place of the handles, or neither, which leaves the keys.

## Composer

Attach files by pasting, dropping, or the + button. **`@`** picks a file or folder from the project, and **`/`** lists the agent’s slash commands and skills. A message that starts with **`!`** runs as a shell command in the project’s folder, whichever agent you use, and the chat shows it with its output. Spelling and grammar are checked as you type, in the language you write in, and so are English words among Chinese, Japanese or Korean. The composer supports real-time markdown rendering and common keyboard shortcuts. What you’ve typed and attached moves to the [Agent CLI](../docs/agent-cli.llms.md)’s input when you switch to it, and back. Press Esc right after sending to take a message back into the composer.

What you type and don’t send is kept, and is there again after you quit or update. In an empty composer, ↑ brings back the messages you sent.

We proudly recommend using [Kotoba](https://github.com/alkaline-software/kotoba) as your dictation app on Emaki or any other composer on your machine. It supports light-weighted models for voice-to-text dictation and post-processing.

## Mode, model and effort

By providing three pills under the composer, Emaki made it easy to toggle among different modes, models, and efforts without needing to trigger keyboard commands or **`/`** commands (though they are also supported). Each agent has its own lists. Pi has no modes, so its sessions have two pills.

A new session begins in its agent’s automatic mode, or in the one you set in [Settings](../docs/settings.llms.md#agents). A mode you pick is for that session alone.

## Status line

The row under the composer shows how much of the context window is used and where the agent’s usage limits stand, such as the 5-hour and 7-day windows. Its colors change according to the thresholds. At its end are the tokens the session has used; click them to see what they are and what they would cost ([Usage](../docs/usage.llms.md)). The status line logic is from the [Waza](https://github.com/tw93/waza) plugin by [tw93](https://github.com/tw93).

Back to top
