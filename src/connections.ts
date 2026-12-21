// What one app hands to another. The map draws the pairs listed in wiring.ts and explains
// them on hover, tap and focus. Every pair appears in both apps’ panels. Only list a
// handoff that the app records or a project’s own page describes. — Claude Opus 5.6
import type { AppId } from './apps.ts'

export type Handoff = { from: AppId; to: AppId; text: string }
export const handoffs: Handoff[] = [
  {
    from: 'media',
    to: 'flow',
    text: 'While you talk, Agent Flow can pause the YouTube video you’re watching and carry on when you finish. If you paused it yourself, it stays paused.',
  },
  {
    from: 'hey',
    to: 'flow',
    text: 'Say “Send Agent Flow” and start dictating a prompt to the selected chat, hands-free.',
  },
  {
    from: 'mouse',
    to: 'flow',
    text: 'Press the top button on your mouse to start dictation. Your pointer stays where it was.',
  },
  {
    from: 'flow',
    to: 'codex',
    text: 'Your words, highlights and screenshots arrive as one prompt. Each highlight sits beside what you were saying at the time.',
  },
  {
    from: 'model',
    to: 'codex',
    text: 'The bar sits under your open Codex chat and follows you to the next one. Change the model, reasoning or speed there.',
  },
  {
    from: 'reply',
    to: 'codex',
    text: 'This skill sets how Codex writes back. Your question goes above the answer and the highlights carry the result.',
  },
  {
    from: 'codex',
    to: 'bridge',
    text: 'Ask Codex about something on your other computer. Agent Bridge sends the question to the agent running there and brings back its reply.',
  },
  {
    from: 'bridge',
    to: 'fleet',
    text: 'The Fleet can reuse a connection you already set up for Agent Bridge when it sends a job to another computer.',
  },
  {
    from: 'mouse',
    to: 'git',
    text: 'In VS Code, thumb buttons 5 and 8 step through your changes. Hold and scroll, mark the files you want, then let go to stage them.',
  },
  {
    from: 'wand',
    to: 'mouse',
    text: 'The wand’s receiver sends its controls to a compatible build of Agentic Mouse on your Mac.',
  },
  {
    from: 'hey',
    to: 'codex',
    text: 'Say “Hello Chat” to start a Codex Voice call and “Bye Chat” to hang up.',
  },
  {
    from: 'codex',
    to: 'fleet',
    text: 'Ask Codex to run the full test suite on the fleet. The results come back to the chat that asked.',
  },
  {
    from: 'git',
    to: 'flow',
    text: 'Highlight a passage while you review and send it with your question through Agent Flow.',
  },
  {
    from: 'wand',
    to: 'flow',
    text: 'Tap the wand’s speech button, talk, then tap it again. You need a build of Agent Flow with wand support.',
  },
  {
    from: 'voice',
    to: 'codex',
    text: 'Codex Voice gets to the point, repeats an answer when you ask and picks up your corrections.',
  },
  {
    from: 'whats-next',
    to: 'codex',
    text: 'Pin the chats that need something from you. Ask “What’s next?” on a Voice call and you hear about one of them.',
  },
  {
    from: 'items',
    to: 'codex',
    text: 'The plugin remembers each request you make in a chat and ends the answer with one suggested next move.',
  },
  {
    from: 'claude',
    to: 'codex',
    text: 'Pick a Claude model in Codex and that chat runs through your own Claude Code.',
  },
  {
    from: 'gram',
    to: 'stt',
    text: 'Record a question in AgentGram or another Telegram app. The skill turns it into text for Claude Code.',
  },
]
export const handoffsFor = (id: AppId) => handoffs.filter(({ from, to }) => from === id || to === id)
export const otherEnd = ({ from, to }: Handoff, id: AppId) => (from === id ? to : from)
