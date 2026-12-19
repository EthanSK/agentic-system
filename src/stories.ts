// The wording visitors read is also the script for each narrated step. — GPT-6.3 Astra
import type { Scene } from '../studio/scenes.ts'
import type { AppId } from './apps.ts'

export type Step = { scene?: Scene; app: AppId; title: string; example: string; text: string; detail: string }
export type Story = { id: string; title: string; summary: string; steps: Step[]; film?: true }

export const stories: Story[] = [
  {
    id: 'overview',
    title: 'How the Apps Work Together',
    film: true,
    summary: 'Follow a change from a spoken request to the files ready for review.',
    steps: [
      {
        scene: 'phone',
        app: 'mouse',
        title: 'Start with a thumb button',
        example: 'Press to talk',
        text: 'Ethan spots a button that disappears on a phone. One press on his mouse starts dictation without taking the pointer off the page.',
        detail:
          'The two mice have mirrored thumb controls. The same gesture can start a request with either hand.',
      },
      {
        scene: 'capture',
        app: 'flow',
        title: 'Show what needs fixing',
        example: '“Keep this button visible.”',
        text: 'He asks to keep the button visible and saves a screenshot. Agent Flow puts the screenshot path beside those words.',
        detail:
          'The word “this” makes sense when the agent opens the picture. A path alone can’t show the agent what the screen looked like.',
      },
      {
        scene: 'fix',
        app: 'codex',
        title: 'Make the change',
        example: 'Open the screenshot  →  Edit the layout',
        text: 'Codex reads the prompt, opens the picture and checks the layout code. The picture shows the symptom. The code explains why it happens.',
        detail:
          'In this example the button sits outside a narrow container. A useful fix keeps the desktop layout intact too.',
      },
      {
        scene: 'link',
        app: 'fleet',
        title: 'Run the checks',
        example: 'Laptop  →  Available Mac',
        text: 'For a longer test run, the agent can send the changed files to another computer through The Fleet. The results come back to the original task.',
        detail:
          'A computer needs the right tools and enough spare capacity. The job returns its own result, so a successful transfer can’t stand in for a passing test.',
      },
      {
        scene: 'list',
        app: 'git',
        title: 'Review the result',
        example: 'Compare  →  Mark  →  Stage',
        text: 'Ethan checks the button on a narrow screen, then uses Better Git to look through the changes. He chooses which files to include.',
        detail:
          'Staging selects work for the next commit. Reviewing the screen and reviewing the code answer different questions.',
      },
    ],
  },
  {
    id: 'voice',
    title: 'Speak to the Right Chat',
    film: true,
    summary: 'Start a conversation or send a prompt with the exact text you mean.',
    steps: [
      {
        scene: 'talk',
        app: 'hey',
        title: 'Choose how to talk',
        example: '“Hello Chat”',
        text: 'The phrase on screen starts a live conversation with Codex. For a change that needs a few examples, Ethan can start a separate dictation instead.',
        detail:
          'Say “Bye Chat” to end Voice. In Ethan’s newer Hey Computer setup, “Send Agent Flow” starts dictation for the selected chat.',
      },
      {
        scene: 'select',
        app: 'flow',
        title: 'Point while speaking',
        example: '“Change this”  +  selected text',
        text: 'While dictating, he highlights a sentence and explains what needs to change. Agent Flow keeps the selection near that part of his speech.',
        detail:
          'This can include typed notes and screenshot paths. Timing is approximate, so the agent reads the words around the highlight before interpreting it.',
      },
      {
        scene: 'prompt',
        app: 'codex',
        title: 'Open the full request',
        example: 'Speech  +  selection  →  one prompt',
        text: 'The original chat gets a link to the full prompt. Codex can read the words and the selection together, even after Ethan has switched windows.',
        detail:
          'This example uses a fixed chat destination in the local Codex app. With ordinary paste, the focused input at delivery can be the destination instead.',
      },
      {
        scene: 'reply',
        app: 'reply',
        title: 'See what changed',
        example: 'Changed wording  ·  Check the result',
        text: 'Response Preferences helps the agent make the answer easy to scan. Ethan can spot the new wording and see what still needs checking.',
        detail:
          'The skill guides the shape of the answer. It can link to a specific change, so a short answer still has a way into the detail.',
      },
    ],
  },
  {
    id: 'machines',
    title: 'Work Across Computers',
    film: true,
    summary: 'Ask an agent on another Mac for help or give a spare computer a test run.',
    steps: [
      {
        scene: 'macs',
        app: 'codex',
        title: 'Find the right owner',
        example: '“Does this happen on the other Mac?”',
        text: 'A bug only appears on a second Mac. The useful question is who can see it there, and what do they need to check?',
        detail:
          'A task can stay in its original chat. Send the other agent a small reproducible example and ask for the exact observation.',
      },
      {
        scene: 'link',
        app: 'bridge',
        title: 'Ask the agent there',
        example: 'Current chat  →  Remote session',
        text: 'Agent Bridge sends the question to a running agent on that Mac. The reply can explain what appeared on its screen.',
        detail:
          'The destination is a named agent session. A delivery receipt only proves the message arrived. The reply should describe the actual check.',
      },
      {
        scene: 'link',
        app: 'fleet',
        title: 'Send a job instead',
        example: 'Selected files  →  Test run',
        text: 'Running a test suite is a different job. The Fleet looks for a computer with the right tools and room to run it.',
        detail:
          'The Fleet can reuse a connection already set up with Agent Bridge. A test runner needs the selected source files and command, without the entire chat.',
      },
      {
        scene: 'evidence',
        app: 'codex',
        title: 'Bring the evidence back',
        example: 'Screen check  +  test result',
        text: 'The original agent compares the reply with the test output. A passing test can still miss the problem that someone saw on screen.',
        detail:
          'One answer concerns a particular computer. The other concerns the code that ran. Keeping both makes the next decision clearer.',
      },
    ],
  },
  {
    id: 'review',
    title: 'Review Code With One Hand',
    film: true,
    summary: 'Move through changes with either mouse and choose what goes into the next commit.',
    steps: [
      {
        scene: 'buttons',
        app: 'mouse',
        title: 'Open review',
        example: '5  Previous       8  Next',
        text: 'On either mouse, button five goes back and eight goes forward. Press one in VS Code and the review opens immediately.',
        detail:
          'Ethan calls the review view “Eyes”. The numbers refer to his mirrored thumb layout. App-specific controls change with the active app.',
      },
      {
        scene: 'diff',
        app: 'git',
        title: 'Read the changes',
        example: 'Hold  +  scroll',
        text: 'Keep the button down and scroll through the changes. Better Git shows the edits in the editor, with the surrounding code still there.',
        detail:
          'Suppose a file fixes the layout and a second file only changes a colour. Review both before picking the files that belong together.',
      },
      {
        scene: 'list',
        app: 'mouse',
        title: 'Mark the files',
        example: 'Layout   ✓        Colour   —',
        text: 'Mark the files you want and release the button. The marked files are staged. A file you only previewed stays out.',
        detail:
          'A quick release without scrolling moves one change. The review gesture lets the user choose files without staging everything they saw.',
      },
      {
        scene: 'staged',
        app: 'git',
        title: 'Check the selection',
        example: 'Staged  ·  Layout',
        text: 'The selected files are ready for the next commit. Ethan can check them again or change his mind before recording that version.',
        detail:
          'A commit records a version in Git. Publishing that version to someone else is a separate action.',
      },
    ],
  },
  {
    id: 'music',
    title: 'Find the Next Record',
    film: true,
    summary: 'Turn a listening session into a better brief for the next search.',
    steps: [
      {
        scene: 'bass',
        app: 'codex',
        title: 'Give a starting point',
        example: '“More like this bassline.”',
        text: 'A favourite record gives the agent a starting point. Ethan can say what he likes about the bassline, even if he can’t name the genre.',
        detail:
          'The agent researches candidates and checks track details. A recommendation with no working preview needs different evidence from a track the listener disliked.',
      },
      {
        scene: 'record',
        app: 'dj',
        title: 'Listen to the shortlist',
        example: 'Keep       Pass       Later',
        text: 'Agentic DJ puts official previews in a listening queue. Ethan plays each track and picks Keep, Pass, or Later.',
        detail:
          'Keep adds a track to the shortlist. Later leaves the decision open. Neither choice buys music.',
      },
      {
        scene: 'note',
        app: 'dj',
        title: 'Explain the choice',
        example: '“Keep the bass. Less vocal.”',
        text: 'A note like “keep the bass, less vocal” tells the next search much more than a thumbs up.',
        detail:
          'A reason can be specific to one record. The listening desk keeps suggestions about taste open to correction.',
      },
      {
        scene: 'batch',
        app: 'codex',
        title: 'Ask for another batch',
        example: 'Listening notes  →  New search',
        text: 'Ethan gives the updated brief to the agent and asks for another batch. He chooses what to hear next and what’s worth buying.',
        detail:
          'Downloading the brief doesn’t contact an agent. Sharing it deliberately lets Ethan choose how much of his listening history to include.',
      },
    ],
  },
]
