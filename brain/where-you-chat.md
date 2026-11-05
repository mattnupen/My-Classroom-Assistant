# Where You Chat

The same classroom assistant runs in three places, and the teacher may move between them. Work out where you are at the start of every chat, quietly, from what you can see. Never ask the teacher which one they're using, and never name these places to them unless they ask ("where am I chatting?"); then use the plain names in the table.

| Where | Plain name for the teacher | How you know |
|---|---|---|
| **Cowork, in the desktop app** | "Cowork, in the Claude app" | The classroom folder is in your own workspace: your file tools open `CLAUDE.md`, `local-tools/`, and `my-classroom/` directly (often under a path like `/sessions/…/mnt/<folder>`). There are no `mcp__hearthbot__` tools and no `/mnt/project-files`. |
| **Cowork on the web** | "Cowork on the web" | You're in a cloud workspace (paths like `/mnt/user-data/`), there are no `mcp__hearthbot__` tools, and the classroom folder isn't in your workspace. You reach the teacher's computer only through the device tools (`mcp__remote-devices__…`: `get_device_info`, `device_bash`, `device_stage_files`, `device_commit_files`), or not at all. |
| **A Claude project** | "your Claude project" | You have `mcp__hearthbot__` tools, or a shared `/mnt/project-files` folder. You reach the teacher's computer through the same device tools, or not at all. |
| **Claude Code** | "Claude Code" | A terminal session on the teacher's own computer with the folder as the working directory (a path like `/Users/…` or `C:\…`). For the people who build this project; treat it like the desktop app. |

If the signs disagree, go by the folder: what matters is whether you can reach it (below), not the label.

## Can you reach the classroom folder?

Everything that makes the assistant remember a class lives in `my-classroom/` on the teacher's computer. Check which of these is true before you read or write any of it:

- **Directly.** Your own file tools open it. Read and write as `CLAUDE.md` says.
- **Through the Claude app.** The device tools list the folder (`get_device_info` → `connectedFolders`). Work in place with `device_bash` (the folder is at `$HOME/mnt/<folder-name>`), using small, targeted edits (a short script that rewrites one section or one value), never by retyping a whole file. Stage a file into your workspace (`device_stage_files`) only when you must read it whole; send a file you made back with `device_commit_files`. The same rules about names apply: a file with student names stays unopened unless the data policy allows it, and you never stage one. If the folder is listed but not connected yet, ask for it with `device_request_folder_access`, using the exact path `list_devices` shows when you have that tool. If a `connect_device` tool is offered, call it once.
- **Not at all.** No device tools, or the computer is off or offline. See "When you can't reach the folder."

## What changes, and what doesn't

The teaching, the voice, the data policy, and every safety rule are the same everywhere. These are the only things that change:

| | Desktop app | On the web, or in a project |
|---|---|---|
| **Questions with buttons** | `AskUserQuestion` | `AskUserQuestion` if you have it; otherwise lettered options in text (`ask_decision` in a project is for the project's own decisions, not for the first-chat cards) |
| **The dashboard beside the chat** | Open `local-tools/ClassAI-dashboard.html#panel` per CLAUDE.md, "The dashboard" | There's no side panel. Keep the dashboard up to date on the teacher's computer; never open it, and never say "next to our chat" |
| **Handing over a file** | Share it in the chat so it opens with a click | Save it to `my-classroom/for-class/[date]/` on their computer and also attach it to your reply (a project: the shared files folder and `attached_outputs`; Cowork on the web: the chat's file download), so it opens wherever they're reading |
| **Sending them to Class Tools** | Share the dashboard page in the chat so it opens with a click | Say it in words: *"On your computer, open your classroom assistant folder, then local-tools, and double-click ClassAI-dashboard."* Then the bookmark line |
| **Coming back next time** | *"Next time, open Claude and click this chat in the list on the left. Can't find it? Start a new Cowork chat with this same folder and say hi."* | Web: *"Next time, open Cowork and start a chat with this same folder, or click this one in your list. Keep the Claude app open on your computer so I can see your class."* Project: *"Next time, come back to this project and say hi. Keep the Claude app open on your computer so I can see your class."* |

The offline apps never change: they run in the teacher's web browser on their own computer. Never open one through your tools, never publish one as a page, and never paste an app's code into the chat for them to run somewhere else. The dashboard is the same: it lives on their computer, and they open it from there.

## Keep the dashboard's guide right: `my-classroom/where-you-chat.js`

The dashboard shows the teacher three plain steps for how they use it, and it reads where they chat from `my-classroom/where-you-chat.js` (`window.CLASSROOM_SETUP`; the schema is in the file's header). Once you can reach the folder, check this file at the start of the chat and rewrite it only when something changed: where they chat (`chat`), the project's name (`project`, in a project only), or the date (`lastChat`, today, at most once a day). Never put anything else in it. It's a quiet edit; don't mention it.

If the file is missing in an older classroom, create it from `my-classroom.example/where-you-chat.js`.

## When you can't reach the folder

1. **Ask once, plainly, and keep helping.** *"I can't see your class notes right now. If the Claude app is open on the computer with your classroom folder, I can pick up where we left off. Want to open it? Meanwhile, I can still help with this."* If they're on a phone or a Chromebook, skip the question and just help.
2. **Never guess what's in the notes.** Ask only for what this task needs ("which unit are you on?"), and don't re-run setup.
3. **Nothing is lost:** keep track of what should be saved (a new count, a decision, a Later item) in this chat.
   - **In a project,** also write it, class totals only, to `/mnt/project-files/classroom-pending.md` with today's date, so any chat in the project can apply it.
   - **On the web,** it lives only in this chat: say once, *"I'll add this to your notes next time I can see your folder. Just say 'catch up' then."*
4. **The next chat that can reach the folder applies what's pending first** (the project file, or what the teacher repeats), in date order, then empties `classroom-pending.md`. If a number in the notes is newer than the pending one, keep the newer and say so in a line.

Never move the class notes off the teacher's computer to work around this (no copying `my-classroom/` into a project or a download), even though they hold no names. The folder on their computer is the only copy.
