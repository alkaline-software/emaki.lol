# Files Panel ⌘⇧F

The file tree, file view and editing, and git.

## File tree

The Files Panel opens from the button at the left end of the strip over the chat, and stays open or closed across launches. The file tree is shown with its root folder expanded. Folders and files are drawn with [Catppuccin’s file icons](https://catppuccin.com). If the project is a git repository, its changes are shown on the folders and files. The file tree supports mouse dragging and common keyboard shortcuts. Folders stick to the top as you scroll, and a folder under the pointer offers New File and New Folder.

## File view & editing

Click a file to open it in a pane between the tree and the chat; click it again to close it. Markdown, Quarto, LaTeX and Typst documents open in the rendered editor, where you edit them as they read. Other documents, such as HTML, PDF and Word, open in a preview. ⌘⇧V switches a file to the raw editor and back. The enlarge button gives the pane the chat’s room. A file stays where you left it while you work in another project’s tab. You can use common keyboard shortcuts to undo, redo, save, close, and find and replace. A spreadsheet’s preview keeps its row numbers and column letters beside the cells as you scroll.

Emaki supports format on save for common languages. It is off by default and can be turned on in [Settings](../docs/settings.llms.md): tick all the languages, or only the ones you want.

Supported file types:

- Code
- Markdown
- LaTeX
- Typst
- CSV and TSV
- Parquet
- Word
- Excel
- PowerPoint
- PDF
- HTML
- Pictures

## Git

If the project is a git repository, the git buttons appear in the Files Panel’s header. Click the branch name to switch branches or create a new one (⌘⇧N). You can also fetch, pull, and push from there, and the branch button shows a dot while there are commits to pull. A pull blocked by your local changes offers to stash them and continue.

The **Changes** pill (⌘⇧G) opens the Changes sheet. There you can review your changes, write a commit message, commit (⌘↩︎), and push (⌘P). The sheet’s **History** side lists your past commits.

Back to top
