// The wording visitors read is also the script for each narrated step. Each `text` names a
// voice take by its hash, so record a new take after any edit to one.
import type { Scene } from '../studio/scenes.ts'
import type { AppId } from './apps.ts'

export type Step = { scene?: Scene; app: AppId; title: string; example: string; text: string; detail: string }
export type Story = {
  id: string
  title: string
  summary: string
  steps: Step[]
  film?: true
  setupGuide?: { anchor: string; label: string }
}

export const stories: Story[] = [
  {
    id: 'overview',
    title: 'Show your AI what you mean',
    film: true,
    summary: 'Start with Agentic Mouse and Agent Flow. Talk things through with Hey Mac or point from across the room with the Magic Wand prototype.',
    steps: [
      {
        scene: 'press',
        app: 'mouse',
        title: 'Press to talk',
        example: 'One button starts Agent Flow',
        text: 'Point at your screen and tell your AI what you want. With Agentic Mouse, one button starts Agent Flow.',
        detail: 'Press the top button on your mouse. Your pointer stays where it is, so you can keep looking at the part you want to change.',
      },
      {
        scene: 'dictate',
        app: 'flow',
        title: 'Point as you speak',
        example: 'Your words and what you selected',
        text: 'Select text or take a screenshot as you speak. Agent Flow keeps each one with the words you said at the time.',
        detail: 'Point out two different things in one request. Each selection stays with the part of the sentence where you made it.',
      },
      {
        scene: 'edit',
        app: 'codex',
        title: 'See the result',
        example: '“Make this bigger”',
        text: 'Say “make this bigger” and Codex can see which heading you mean. Other tools help you test the change and decide what to keep.',
        detail: 'The Fleet can run tests on another Mac. Better Git lets you review each change in VS Code before you commit it.',
      },
      {
        scene: 'talk',
        app: 'hey',
        title: 'Talk it through',
        example: 'Start a voice call hands-free',
        text: 'Want to talk through an idea first? Ask Hey Mac to start a voice call with Codex.',
        detail: 'A call lets you think out loud. When you want the agent to see something specific, use Agent Flow to include it in your request.',
      },
      {
        scene: 'point',
        app: 'wand',
        title: 'Step away from the desk',
        example: 'Point, scroll and dictate',
        text: 'With the Magic Wand prototype, you can point, scroll and dictate through Agent Flow from across the room.',
        detail: 'The wand controls the pointer on your Mac. Tap the speech button to start dictating and tap again to finish. It uses the same Agent Flow and Agentic Mouse apps.',
      },
    ],
  },
  {
    id: 'voice',
    title: 'Talk to your agent hands-free',
    film: true,
    summary:
      'Start a Codex Voice call with Hey Mac. When you’re ready to act, use Agent Flow to show the agent exactly what you mean.',
    steps: [
      {
        scene: 'call',
        app: 'hey',
        title: 'Start a call',
        example: 'Start Voice · Talk · End the call',
        text: 'Say the first phrase on screen to call Codex. Talk it through hands-free, then use the second phrase to hang up.',
        detail:
          'Use the call to decide what the reader needs to know. Then open the project chat for the edit.',
      },
      {
        scene: 'highlight',
        app: 'flow',
        title: 'Highlight while you talk',
        example: '“Name the setting I need to turn on.”',
        text: 'For an exact edit, start Agent Flow. Highlight the sentence while you talk and say what should change.',
        detail:
          'Select the sentence in the app while Agent Flow is recording. If two settings look alike, include a screenshot.',
      },
      {
        scene: 'prompt',
        app: 'codex',
        title: 'Open the full prompt',
        example: 'The sentence beside your request',
        text: 'The full prompt arrives in your chat. Your words and the highlight sit side by side, so “this” points at one sentence.',
        detail:
          'Open the full prompt to check that the selected text belongs with the right part of the recording.',
      },
      {
        scene: 'reply',
        app: 'reply',
        title: 'Skim the reply',
        example: 'New wording · Test result',
        text: 'Response Preferences puts the new wording first and underlines it, with the checks below. You can skim it and keep going.',
        detail: 'Read the proposed line in the reply, then open the page and check it beside the control.',
      },
    ],
  },
  {
    id: 'machines',
    title: 'Check another Mac',
    film: true,
    summary: 'Ask an agent to inspect a clipped menu on one screen while a spare computer runs the tests.',
    steps: [
      {
        scene: 'clipped',
        app: 'codex',
        title: 'Start where the code is',
        example: '“Which menu item is cut off?”',
        text: 'The menu is cut off on your other Mac. Start in the chat that already has the code.',
        detail: 'Keep the request in the chat that has the code. Name the screen where you saw the problem.',
      },
      {
        scene: 'ask',
        app: 'bridge',
        title: 'Ask the agent there',
        example: 'Ask the Mac with the smaller screen',
        text: 'Agent Bridge sends your question to the agent running there. It checks that screen and replies with what it sees.',
        detail: 'The agent on that Mac can check the actual window. Ask it for the last item it can read.',
      },
      {
        scene: 'job',
        app: 'fleet',
        title: 'Send the tests out',
        example: 'Run tests on a free Mac',
        text: 'When the fix is ready, The Fleet sends the changed files to a free Mac, runs the tests and brings back the result.',
        detail:
          'For the test suite, a different machine with the right tools will do. Send the same files you just changed.',
      },
      {
        scene: 'compare',
        app: 'codex',
        title: 'Look at both answers',
        example: 'Menu fits · All tests passed',
        text: 'The screen check and the test run come back to the same chat. Look at both, then decide whether to keep the fix.',
        detail: 'Check the screen again after the fix. Passing tests alone won’t show you where the menu ends.',
      },
    ],
  },
  {
    id: 'review',
    title: 'Review edits with your thumb',
    film: true,
    summary: 'Move between changes in VS Code and choose which files go into the next commit.',
    steps: [
      {
        scene: 'step',
        app: 'mouse',
        title: 'Step through changes',
        example: '5 goes back · 8 goes forward',
        text: 'In VS Code, thumb button eight takes you to the next change and five takes you back. Both mice use the same numbers.',
        detail: 'Both mice use the same numbers. Find the two thumb buttons before opening the review.',
      },
      {
        scene: 'scroll',
        app: 'git',
        title: 'Hold and scroll',
        example: 'Hold 8 and scroll',
        text: 'Hold the button and scroll to move through every edit. Better Git shows each one in its file, with the code around it.',
        detail:
          'Read a few lines above and below the change. Mark the file if all its edits belong in this commit.',
      },
      {
        scene: 'mark',
        app: 'mouse',
        title: 'Let go to stage',
        example: 'Release to stage marked files',
        text: 'Mark the files that belong together, then let go. Marked files are staged. Anything you only looked at stays out.',
        detail:
          'Looking at a file leaves it untouched. Mark it explicitly if you want the release to stage it.',
      },
      {
        scene: 'staged',
        app: 'git',
        title: 'Check the list',
        example: 'Two staged · One left out',
        text: 'Check the staged list one last time. The label change goes in this commit and the colour tweak waits for another day.',
        detail:
          'Read the staged changes once more. Check that the separate colour edit is still outside the commit.',
      },
    ],
  },
]
