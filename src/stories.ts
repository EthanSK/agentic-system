// The wording visitors read is also the script for each narrated step. Each `text` names a
// voice take by its hash, so record a new take after any edit to one.
import type { Scene } from '../studio/scenes.ts'
import type { AppId } from './apps.ts'

export type Step = { scene?: Scene; app: AppId; title: string; example: string; text: string; detail: string }
export type Story = { id: string; title: string; summary: string; steps: Step[]; film?: true }

export const stories: Story[] = [
  {
    id: 'overview',
    title: 'How the Apps Work Together',
    film: true,
    summary: 'Highlight a vague button, say what it should say and follow the change to your next commit.',
    steps: [
      {
        scene: 'press',
        app: 'mouse',
        title: 'Press to talk',
        example: 'Top button  →  Dictation on',
        text: 'Which Mac is this download for? Press the top button on your mouse and start talking.',
        detail:
          'The left and right mice share one button layout, so the same press works with either hand. Your pointer stays on the page.',
      },
      {
        scene: 'dictate',
        app: 'flow',
        title: 'Highlight and say it',
        example: '“Change this”  +  Download',
        text: 'Highlight the label and say “Change this to Download for Apple Silicon.” Agent Flow puts both in one prompt.',
        detail:
          'Highlights and screenshot paths land next to the words you were saying at that moment. Point out two things in one prompt and Codex can tell them apart.',
      },
      {
        scene: 'edit',
        app: 'codex',
        title: 'Codex makes the edit',
        example: 'index.html  ·  1 line changed',
        text: 'Codex finds the label in your code and changes it.',
        detail:
          'Say the exact words you want on the page. Codex can search the project for the old label, update it and show you the lines it touched.',
      },
      {
        scene: 'check',
        app: 'fleet',
        title: 'Test it and look at it',
        example: 'Spare Mac  +  Your phone',
        text: 'The Fleet runs your tests on a spare Mac while you check the button on your phone.',
        detail:
          'The longer label has to fit a narrow screen. A test can catch a broken link, and your phone shows you how the words wrap.',
      },
      {
        scene: 'stage',
        app: 'git',
        title: 'Stage the change',
        example: 'Read  →  Stage  →  Commit',
        text: 'Read the edit in Better Git, then stage the file.',
        detail:
          'Staging picks what goes in your next commit. If Codex touched another file, read that one too and leave it out until you want it.',
      },
    ],
  },
  {
    id: 'voice',
    title: 'Speak to the Right Chat',
    film: true,
    summary: 'Talk an idea through hands-free, then dictate an exact edit with the sentence highlighted.',
    steps: [
      {
        scene: 'call',
        app: 'hey',
        title: 'Start a call',
        example: '“Hello Chat”  →  “Bye Chat”',
        text: 'Say the first phrase on screen to call Codex. Talk it through hands-free, then use the second phrase to hang up.',
        detail:
          'Hey Mac recognises both phrases on your Mac. Cut in during the call to correct a name or a detail. “Send Agent Flow” starts a dictation for the open chat.',
      },
      {
        scene: 'highlight',
        app: 'flow',
        title: 'Highlight while you talk',
        example: '“Make this say what to turn on.”',
        text: 'For an exact edit, start Agent Flow. Highlight the sentence while you talk and say what should change.',
        detail:
          'Agent Flow keeps the highlight at the point where you made it. You can switch windows, type a note or take a screenshot in the same dictation.',
      },
      {
        scene: 'prompt',
        app: 'codex',
        title: 'Open the full prompt',
        example: 'Your words  +  the highlight',
        text: 'The full prompt arrives in your chat. Your words and the highlight sit side by side, so “this” points at one sentence.',
        detail:
          'Choose a destination chat and the prompt goes there even after you switch windows. With ordinary paste, it goes to the text field you’re in when you finish.',
      },
      {
        scene: 'reply',
        app: 'reply',
        title: 'Skim the reply',
        example: 'New wording  ·  Checks  ·  Your turn',
        text: 'Response Preferences puts the new wording first and underlines it, with the checks below. You can skim it and keep going.',
        detail:
          'The skill underlines the important points. Small symbols mark the answer, the results and anything that needs you.',
      },
    ],
  },
  {
    id: 'machines',
    title: 'Work Across Computers',
    film: true,
    summary: 'Ask the agent on your other Mac what it can see, then run the tests on a free one.',
    steps: [
      {
        scene: 'clipped',
        app: 'codex',
        title: 'Start where the code is',
        example: '“Does the menu fit on the other Mac?”',
        text: 'The menu is cut off on your other Mac. Start in the chat that already has the code.',
        detail:
          'Keep the question small. Name the window and the thing you want checked, so the answer can be one sentence and a screenshot.',
      },
      {
        scene: 'ask',
        app: 'bridge',
        title: 'Ask the agent there',
        example: 'This chat  →  Agent on the other Mac',
        text: 'Agent Bridge sends your question to the agent running there. It checks that screen and replies with what it sees.',
        detail:
          'Each running agent has a name, so your question reaches the session you picked. A delivery receipt means it arrived. The reply tells you what happened there.',
      },
      {
        scene: 'job',
        app: 'fleet',
        title: 'Send the tests out',
        example: 'Changed files  →  Free Mac  →  Result',
        text: 'When the fix is ready, The Fleet sends the changed files to a free Mac, runs the tests and brings back the result.',
        detail:
          'The Fleet looks for a computer with the right tools and enough room. It can reuse a connection you already set up for Agent Bridge, and your laptop stays free while the job runs.',
      },
      {
        scene: 'compare',
        app: 'codex',
        title: 'Look at both answers',
        example: 'Menu fits  +  24 tests passed',
        text: 'The screen check and the test run come back to the same chat. Look at both, then decide whether to keep the fix.',
        detail:
          'The screen check covers one Mac and its display. The tests cover the code. If the two disagree, ask for another look before you commit.',
      },
    ],
  },
  {
    id: 'review',
    title: 'Review Code With One Hand',
    film: true,
    summary: 'Step through every edit with your thumb and stage the files you want.',
    steps: [
      {
        scene: 'step',
        app: 'mouse',
        title: 'Step through changes',
        example: '5  Previous       8  Next',
        text: 'In VS Code, thumb button eight takes you to the next change and five takes you back. Both mice use the same numbers.',
        detail:
          'The buttons follow the app in front. In VS Code they drive Better Git, and the layout is mirrored for your left and right hands.',
      },
      {
        scene: 'scroll',
        app: 'git',
        title: 'Hold and scroll',
        example: 'Hold 8  +  Scroll',
        text: 'Hold the button and scroll to move through every edit. Better Git shows each one in its file, with the code around it.',
        detail:
          'Read the lines above and below each edit. They show you whether a small change makes sense where it landed.',
      },
      {
        scene: 'mark',
        app: 'mouse',
        title: 'Let go to stage',
        example: 'Marked  →  Staged',
        text: 'Mark the files that belong together, then let go. Marked files are staged. Anything you only looked at stays out.',
        detail:
          'A quick press moves one change at a time. Hold when you want to look through several files and pick a few in one pass.',
      },
      {
        scene: 'staged',
        app: 'git',
        title: 'Check the list',
        example: '2 files staged  ·  1 left',
        text: 'Check the staged list one last time. The label change goes in this commit and the colour tweak waits for another day.',
        detail:
          'Unstage a file here if you change your mind. A commit saves the staged files as one version on your Mac, and you choose when to push it.',
      },
    ],
  },
]
