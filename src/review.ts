// Ethan’s “profiles” tailor the review advice. Neither choice changes the visitor’s editor or wand.
import type { Step, Story } from './stories.ts'

export const reviewProfiles = [
  {
    id: 'engineer',
    name: 'Agentic engineer',
    tip: 'Check the implementation and test coverage',
  },
  {
    id: 'vibe',
    name: 'Vibe coder',
    tip: 'Try the result and skim the changed files',
  },
] as const

export const reviewGesture = 'Draw a quarter circle in the air with no button held. Go clockwise for the next edit or anticlockwise to go back.'

// The mouse review film uses a different trigger. The wand sends a separate instruction to stage.
type ReviewStep = Step & { check: Record<typeof reviewProfiles[number]['id'], string> }
export const wandReview: Omit<Story, 'steps'> & { steps: ReviewStep[] } = {
  id: 'wand-review',
  title: 'Review with Magic Wand',
  summary: 'Open your agent’s changes in VS Code. Even a quick skim can catch an unexpected edit.',
  steps: [
    {
      app: 'git',
      title: 'Open your project in VS Code',
      example: 'Better Git VS Code + Magic Wand',
      check: {
        engineer: 'Compare the diff with your request. Read the tests and try a case the agent missed.',
        vibe: 'Try the change yourself. Skim the code and ask the agent about any files you didn’t expect it to touch.',
      },
      text: 'Install Better Git VS Code and open Source Control. On your Mac, connect the Magic Wand prototype to Wand Receiver and run a version of Agentic Mouse with wand support.',
      detail: 'Use Better Git 1.10.5 or later for a continuous connection. Without a wand, you can still review edits on a Mac. Press Option and full stop for the next edit, or Option and comma to go back.',
    },
    {
      app: 'mouse',
      title: 'Choose Review changes',
      example: 'VS Code mode → Review changes',
      check: {
        engineer: 'Scan the file list for unrelated changes, especially to dependencies or configuration.',
        vibe: 'Ask the agent which files make the feature work. Compare its answer with the list in VS Code.',
      },
      text: 'Keep VS Code in front. Use the top-right button on the wand to open the app controls. Move just past VS Code mode to Review changes, then tap to start.',
      detail: 'Agentic Mouse supplies the on-screen controls. If you reach Stage files, move back one position. Review changes lets you read each edit before including the file.',
    },
    {
      app: 'wand',
      title: 'Read each change',
      example: 'Circle through the edits',
      check: {
        engineer: 'Follow the changed code into its callers. What happens if the input is empty or a request fails?',
        vibe: 'Stop at a line you don’t recognise. Ask the agent what would happen if you took it out.',
      },
      text: reviewGesture + ' Moving into the next file marks the one you just reviewed. Go forward once more after the last edit to include the final file.',
      detail: 'Rest your thumb on the pad to pause while you select text. Lift it and start a fresh circle to continue. In Source Control, the eyes show which file you’re still reading.',
    },
    {
      app: 'git',
      title: 'Check the marked files',
      example: 'Tap to cancel · Hold to stage',
      check: {
        engineer: 'Check the staged diff before committing. Make sure the tests pass with just those changes.',
        vibe: 'Before you commit, open Staged Changes in VS Code and check that you meant to keep every file there.',
      },
      text: 'Tap the top-right button once to exit without staging. To stage the marked files instead, hold it for half a second. This prepares them for your next commit and keeps review open.',
      detail: 'Staging includes the whole file. If a warning appears, the file changed after you marked it. Cancel and read it again before staging the latest version.',
    },
  ],
}
