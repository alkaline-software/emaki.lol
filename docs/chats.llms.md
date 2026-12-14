# Chats

Main panel of Emaki, with high-quality rendering and smooth UX.

## Transcript

Chat transcripts are well-rendered with high-quality interface. Agent tool calls are stacked to release reading pressure. You can expand them and, for Claude Code and Codex, get summaries of each tool call to understand what happened. When the agent asks questions, the card over the composer has a tab for each. Artifacts, background jobs, subagents and important notifications are shown at the bottom right of the composer, and you can toggle them as you need. They work the same way for every agent.

In a Claude Code session, each of your messages has a rewind button beside its copy button, and a rewind done in the Agent CLI is followed in the chat too. Code blocks have a copy button, and a right click on a link copies it.

## Margins

The chat’s two margins each hold a seam, a line down the margin with a knob halfway, shown while the pointer is near. The left one slides out the [Outline](../docs/outline.llms.md), a drawer of every round. The right one switches the chat for the [Agent CLI](../docs/agent-cli.llms.md), your agent’s own screen, and back. [Settings](../docs/settings.llms.md#panels) puts each on the side you choose.

## Composer

Attach files by pasting, dropping, or the + button. **`@`** picks a file or folder from the project, and **`/`** lists the agent’s slash commands and skills. A message that starts with **`!`** runs as a shell command in the project’s folder, whichever agent you use, and the chat shows it with its output. Spelling and grammar are checked as you type, and so are English words among Chinese, Japanese or Korean. The composer supports real-time markdown rendering and common keyboard shortcuts. What you’ve typed and attached moves to the [Agent CLI](../docs/agent-cli.llms.md)’s input when you switch to it, and back. Press Esc right after sending to take a message back into the composer.

We proudly recommend using [Kotoba](https://github.com/alkaline-software/kotoba) as your dictation app on Emaki or any other composer on your machine. It supports light-weighted models for voice-to-text dictation and post-processing.

## Mode, model and effort

By providing three pills under the composer, Emaki made it easy to toggle among different modes, models, and efforts without needing to trigger keyboard commands or **`/`** commands (though they are also supported). Each agent has its own lists. Pi has no modes, so its sessions have two pills.

## Status line

The row under the composer shows how much of the context window is used and where the agent’s usage limits stand, such as the 5-hour and 7-day windows. Its colors change according to the thresholds. The status line logic is from the [Waza](https://github.com/tw93/waza) plugin by [tw93](https://github.com/tw93).

Back to top
