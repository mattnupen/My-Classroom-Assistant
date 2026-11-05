// Where you chat with your AI, so your dashboard can give you the right steps.
// Your AI rewrites this when it notices where it's running; you never edit it.
// No student information, ever: just the place, the project's name, and a date.
//
// SCHEMA — read by local-tools/ClassAI-dashboard.html (the guide at the top).
//   chat     — "cowork-desktop" | "cowork-web" | "projects" | "claude-code" | "unknown"
//   project  — the Claude project's name, when chat is "projects" (else "")
//   lastChat — the date your AI last worked in this folder, "YYYY-MM-DD"
//
window.CLASSROOM_SETUP = {
  "chat": "unknown",
  "project": "",
  "lastChat": ""
};
