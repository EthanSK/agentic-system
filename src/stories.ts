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
    title: 'Rename a download button',
    film: true,
    summary: 'Select a vague label, dictate a better one and check the change before you commit it.',
    steps: [
      {
        scene: 'press',
        app: 'mouse',
        title: 'Press to talk',
        example: 'Press the top mouse button',
        text: 'Which Mac is this download for? Press the top button on your mouse and start talking.',
        detail:
          'Either mouse works. You can start the recording with the pointer still resting on the download button.',
      },
      {
        scene: 'dictate',
        app: 'flow',
        title: 'Highlight and say it',
        example: '“Download” → “Download for Apple Silicon”',
        text: 'Highlight the label and say “Change this to Download for Apple Silicon.” Agent Flow puts both in one prompt.',
        detail:
          'Select the old label as you say the new one. That gives the agent both the words to find and the words to put in their place.',
      },
      {
        scene: 'edit',
        app: 'codex',
        title: 'Codex makes the edit',
        example: 'One label changed',
        text: 'Codex finds the label in your code and changes it.',
        detail: 'Check the link as well as the text. The same download should open after the change.',
      },
      {
        scene: 'check',
        app: 'fleet',
        title: 'Test it and look at it',
        example: 'Browser tests · Phone preview',
        text: 'The Fleet runs your tests on a spare Mac while you check the button on your phone.',
        detail:
          'The test run can check the destination. A look at the phone tells you if the longer label still fits.',
      },
      {
        scene: 'stage',
        app: 'git',
        title: 'Stage the change',
        example: 'Review the file → Stage it',
        text: 'Read the edit in Better Git, then stage the file.',
        detail:
          'Staging selects the file for your next commit. You still have a chance to check the selection.',
      },
    ],
  },
  {
    id: 'voice',
    title: 'Turn a call into an edit',
    film: true,
    summary:
      'Talk through an idea in Voice. When the wording matters, send the exact sentence to the project chat.',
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
