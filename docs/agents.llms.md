# Agents ⌘E

The agents Emaki works with, and the ones you build yourself.

Emaki works with Claude Code, Codex, the Antigravity CLI and Pi. The Agents page shows which of them are installed and signed in on your computer, and Git with them. Click a card to see its steps, with a terminal beside them to run the commands in.

## Updates

Claude Code and the Antigravity CLI update themselves. On macOS and Linux, Emaki updates Codex and Pi for you when nothing running would be interrupted. If an update needs you, the Agents button shows a dot and the agent’s card has an Update button. On Windows, update Codex with the command on its page.

## Pi

[Pi](https://pi.dev) is a minimal agent for the terminal, made for building your own on. It works with a ChatGPT plan, an API key from most providers, or a model on your computer. Emaki keeps, searches and continues its sessions like the others’. Pi has no permission modes: it edits files and runs commands without asking you first.

## Your own agents

You can build an agent for one job, such as reviewing a paper against its journal’s rules. It runs on Pi, and a coding agent builds it with you.

### Describe it

Click **Add Agent** in the Pi family. Say what the agent should do, and how you can tell it is done.

### Build it

Pick who builds it and click **Start Building**. It asks what it needs to know, writes your agent, and tests it with you.

### Use it

Your agent is now in the list for a new session, with its own color. To change it, click **Keep Building** on its page.

Your agent gets a check that runs each time it is about to finish. If something is wrong, the check sends it back to work.

You can also ask for an agent in any session. Pi’s page has the words to paste, and a switch that teaches your agents how to build one, so that asking is enough.

If you already have an agent built on Pi, **Add by Command** takes the command that starts it, such as `pi --extension ~/my-agent`.

Back to top
