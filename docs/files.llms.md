# Files Panel ⌘⇧F

The file tree, file view and editing, and git.

## File tree

The Files Panel opens from the button at the left end of the strip over the chat, and stays open or closed across launches. The file tree is shown with its root folder expanded. If the project is a git repository, its changes are shown on the folders and files. The file tree supports mouse dragging and common keyboard shortcuts. Folders stick to the top as you scroll, and a folder under the pointer offers New File and New Folder.

**Navigation**, at the panel’s foot (⌘⌥N), lists the headings, pages or slides of the file you have open.

## File view & editing

Click a file to open it in a pane between the tree and the chat; click it again to close it. Its tools stand over it, and the words, the language and the zoom under it. The enlarge button gives the pane the chat’s room. A file stays where you left it while you work in another project’s tab.

- Markdown
- Quarto
- LaTeX
- Typst
- Word
- Excel
- PowerPoint
- PDF
- CSV and TSV
- Parquet
- Notebooks
- Code
- HTML
- Pictures

If another program changes a file while you edit it, Emaki asks which version to save. If the file is deleted, it stays open with your words.

### Documents

Markdown, Quarto, LaTeX and Typst documents open in the rendered editor, where you edit them as they read. ⌘⌥S switches a file to the raw editor and back.

### Office files

Word, Excel and PowerPoint files are laid out as Office does and edited with the tools you know from it. A deck can be presented. You don’t need Office installed.

### PDFs

Highlight, draw, write, sign and fill in forms. You can also reorder the pages, take some out, and black out what others shouldn’t see.

### Notebooks

A Jupyter notebook opens as it reads. ⌘↩︎ runs a cell in your own Jupyter kernel, and what it prints shows under it.

### Code

Code is colored in hundreds of languages. ⌥ and a click adds a caret, so you can type in several places at once. Emaki supports format on save for common languages. It is off by default and can be turned on in [Settings](../docs/settings.llms.md#files).

## Suggestions

As you write in a file, the next words can show in gray after the caret: ⇥ takes them, and Esc puts them away. They come from an agent you already use, Claude Code, Codex or the Antigravity CLI. Turn them on in [Settings](../docs/settings.llms.md#writing).

The agent’s maker is sent the file’s name and the words around the caret. A file that may hold a secret, such as `.env` or a key, is never sent.

## Export and print

**Export…** (⌘⇧E) makes the file into another kind: Markdown into a PDF, a Word document or a web page, a Word document into Markdown, slides into pictures. You see the pages before you save. ⌘P prints.

## Git

If the project is a git repository, the git buttons appear in the Files Panel’s header. Click the branch name to switch branches or create a new one (⌘⇧N). You can also fetch, pull, and push from there, and the branch button shows a dot while there are commits to pull. A pull blocked by your local changes offers to stash them and continue.

The **Changes** pill (⌘⇧G) opens the Changes sheet. There you can review your changes, write a commit message, commit (⌘↩︎), and push (⌘P). The sheet’s **History** side lists your past commits.

Back to top
