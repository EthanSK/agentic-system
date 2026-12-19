// More paths through the same apps. These are worked examples, not recordings or automatic integrations. — GPT-6.3 Astra
import type { Story } from './stories.ts'
export const examples: Story[] = [
  {
    id: 'live',
    title: 'Talk Without Reaching for the Keyboard',
    summary: 'Open Voice, get a short answer and see the room respond.',
    steps: [
      {
        app: 'hey',
        title: 'Start the conversation',
        example: '“Hello Chat”',
        text: 'Ethan says the wake phrase. Hey Computer recognises it on the Mac and opens Voice in Codex.',
        detail:
          'A wake phrase is a command. The conversation takes place inside Codex. Saying “Bye Chat” ends it.',
      },
      {
        app: 'voice',
        title: 'Interrupt with a correction',
        example: '“The smaller screen, actually.”',
        text: 'The voice skill tells the agent to pick up the correction and keep its spoken answer brief.',
        detail:
          'If Ethan asks to hear a particular part again, it can repeat that part. The instructions depend on the voice controls available in the current setup.',
      },
      {
        app: 'lights',
        title: 'See who’s talking',
        example: 'Input  →  Reply',
        text: 'Lights Action can follow the microphone and the assistant’s reply separately. The room gives a visible cue while Ethan looks somewhere else.',
        detail:
          'The lamps respond to an audio source. A light changing alone doesn’t prove the words were recognised correctly.',
      },
      {
        app: 'hue',
        title: 'Choose a quieter scene',
        example: '“Dim the lamps behind the desk.”',
        text: 'For a deliberate change, Ethan can describe the light he wants to a Hue-connected agent.',
        detail:
          'HueBot takes a request and a rating. Lights Action responds to audio. These are two ways to use the same lights.',
      },
    ],
  },
  {
    id: 'controls',
    title: 'Dictate While Watching a Video',
    summary: 'Use the wand, the mouse or a hand gesture without losing your place.',
    steps: [
      {
        app: 'hand',
        title: 'Set the player volume',
        example: 'Left hand  →  YouTube',
        text: 'Turn an open hand to adjust one player. The left hand controls YouTube and the right hand controls Spotify.',
        detail: 'This avoids turning down all audio, including the agent’s voice, to quiet one video.',
      },
      {
        app: 'media',
        title: 'Check the current video',
        example: 'Playing  ·  Paused',
        text: 'The browser companion lets the Mac tools check the player. A video that’s already paused needs no interruption.',
        detail: 'Remembering which player was active lets the setup avoid starting an unrelated video.',
      },
      {
        app: 'wand',
        title: 'Tap to dictate',
        example: 'Speech button  →  Record',
        text: 'On the prototype, Ethan taps the speech button, describes the part worth noting and taps again to finish.',
        detail:
          'Putting the wand down doesn’t stop the recording. Its receiver talks to a compatible build of Agent Flow.',
      },
      {
        app: 'flow',
        title: 'Keep the reference',
        example: 'Timestamp  +  spoken note',
        text: 'Ethan can include the timestamp or highlight a line of the transcript. Agent Flow puts it near the relevant words.',
        detail:
          'Once dictation finishes, the setup can resume a video it paused. The written prompt is separate from playback.',
      },
    ],
  },
  {
    id: 'parallel',
    title: 'Keep Track of Parallel Work',
    summary: 'Give tasks an owner and keep the evidence with the result.',
    steps: [
      {
        app: 'items',
        title: 'Separate the requests',
        example: 'Layout  ·  Tests  ·  Guide',
        text: 'One message can contain several jobs. Outstanding Items keeps them individually visible even when only one has the next action.',
        detail: 'A follow-up about the guide needn’t replace the unfinished layout check.',
      },
      {
        app: 'swarm',
        title: 'Give each job an owner',
        example: 'Project  →  Task  →  Agent',
        text: 'Agent Swarm Management explores how to see owners, follow-ups and blockers in one window.',
        detail:
          'This early project illustrates the organisation of work. Moving an item here doesn’t automatically send it to another agent.',
      },
      {
        app: 'bridge',
        title: 'Ask a specific session',
        example: '“Check the narrow layout.”',
        text: 'The agent already working on the second computer can receive a question and return what it saw.',
        detail:
          'Ask for a screenshot or a reproducible result. A general “done” makes a visual change difficult to confirm.',
      },
      {
        app: 'chime',
        title: 'Listen for completion',
        example: 'Individual finish  ·  Group finish',
        text: 'In a setup with completion hooks, separate sounds can distinguish one finished task from the end of the group.',
        detail: 'The sound is a signal to look at the report. It doesn’t tell you the tests passed.',
      },
    ],
  },
  {
    id: 'memory',
    title: 'Pick Up Where You Left Off',
    summary: 'Separate unfinished work, lasting preferences and a recoverable backup.',
    steps: [
      {
        app: 'items',
        title: 'Keep the unfinished work',
        example: '“Also check this on mobile.”',
        text: 'The new check belongs to the task. It stays visible even if the next message is about something else.',
        detail: 'A task has a finish line. Once mobile is checked, its result belongs with the task.',
      },
      {
        app: 'learn',
        title: 'Keep the reason for a choice',
        example: '“Short labels help on a phone.”',
        text: 'A preference that should apply again can include the original example and what made it better.',
        detail: 'A new project can use the principle without inheriting private details from the old one.',
      },
      {
        app: 'reply',
        title: 'Read the important part first',
        example: 'Result  →  Evidence',
        text: 'A short answer gives the outcome. Links let Ethan check the details without filling the conversation with test output.',
        detail: 'That keeps instructions about how to write distinct from the work that still needs doing.',
      },
      {
        app: 'backup',
        title: 'Recover the original',
        example: 'Chat history  →  Private storage',
        text: 'A private backup serves another purpose. It preserves a copy of the original conversation and selected desktop settings.',
        detail: 'The site only links to the project’s public information. The backup stays private.',
      },
    ],
  },
  {
    id: 'debugging',
    title: 'Reproduce a Browser Bug',
    summary: 'Follow one intermittent click from the editor to a checked fix.',
    steps: [
      {
        app: 'terminals',
        title: 'Start in the right workspace',
        example: 'Local site  +  Test command',
        text: 'Restore Terminals brings back the project’s configured panes and startup commands in VS Code.',
        detail: 'A consistent working directory helps when two similarly named projects are open.',
      },
      {
        app: 'debug',
        title: 'Observe the click',
        example: 'One click  →  Two events',
        text: 'Ask the agent to look at the event sequence in a local test. A repeated handler is one possible cause of a double action.',
        detail:
          'Reproduce it before editing. After the change, repeat the same click and check the number of events.',
      },
      {
        app: 'git',
        title: 'Check what changed',
        example: 'Temporary logs removed',
        text: 'Review the edited handler and make sure the temporary observations are gone before staging the files.',
        detail: 'This is also a chance to catch an unrelated edit in a neighbouring file.',
      },
      {
        app: 'precommit',
        title: 'Get a second check',
        example: 'Staged changes  →  Review',
        text: 'In a Claude Code project using this skill, Codex reads the staged changes. Claude Code reviews the result before committing.',
        detail:
          'If a fix changes the selection, review it again. A code check and an actual browser test catch different problems.',
      },
    ],
  },
  {
    id: 'models',
    title: 'Choose Where the Agent Works',
    summary: 'Compare a model change, a different workspace and a missing tool.',
    steps: [
      {
        app: 'codex',
        title: 'Start with the task',
        example: '“Can you explain this build error?”',
        text: 'Ethan opens the project chat that already has the failing command. The conversation can keep its context while he chooses how to work on the error.',
        detail:
          'A useful first check is whether the chat has the right project and an example of the failure. Changing the model alone won’t supply a missing file.',
      },
      {
        app: 'model',
        title: 'Choose the conversation',
        example: 'Open chat  →  Model controls',
        text: 'The toolbar follows the open Codex chat. Pick a supported model, reasoning effort and speed for that conversation.',
        detail: 'The controls available depend on what Codex offers for the chosen model.',
      },
      {
        app: 'claude',
        title: 'Choose a different model',
        example: 'Codex  →  Claude Code',
        text: 'With the local integration set up, picking Claude routes that conversation through Claude Code.',
        detail: 'This changes who answers the request. Other chats can stay on the model already selected.',
      },
      {
        app: 'reload',
        title: 'Recover a missing tool',
        example: 'Reload  →  Check availability',
        text: 'When a plugin disappears inside a Claude Code terminal session, the reload skill can ask that session to refresh its tools.',
        detail:
          'This applies to the terminal session. It isn’t a general fix for a failed request or a missing login.',
      },
      {
        app: 'agentlication',
        title: 'Work inside a desktop app',
        example: 'Electron app  +  Agent',
        text: 'Agentlication explores a different starting point. The user can work with an assistant inside an Electron app.',
        detail:
          'Choose the tool according to the problem. Changing a model, restoring its tools and changing the workspace are different decisions.',
      },
    ],
  },
  {
    id: 'dinner',
    title: 'Plan Both Drawers for Dinner',
    summary: 'Use what’s left, plan the timing and keep the feedback for next time.',
    steps: [
      {
        app: 'codex',
        title: 'Check the starting point',
        example: '“What can I make with what’s left?”',
        text: 'The agent checks the ingredients Ethan has shared and accounts for recent meals before suggesting another one.',
        detail: 'A past order by itself can’t tell you what’s still in the kitchen.',
      },
      {
        app: 'cook',
        title: 'Plan each drawer',
        example: 'Two drawers  ·  One finish time',
        text: 'The cooking skill compares the packet directions with the appliance controls. It can explain how to use a finish-together feature when available.',
        detail:
          'The person cooking checks the actual food and starts the appliance. The site has no connection to the kitchen.',
      },
      {
        app: 'learn',
        title: 'Remember the result',
        example: '“The second batch was better.”',
        text: 'Specific feedback about a particular food can inform future suggestions.',
        detail:
          'A result with one portion or appliance is useful context. It doesn’t change a different product’s instructions.',
      },
    ],
  },
  {
    id: 'studio',
    title: 'Turn a Voice Note Into a Music Idea',
    summary: 'Explore a new song sketch one sound at a time.',
    steps: [
      {
        app: 'daw',
        title: 'Record the rhythm',
        example: 'Beatbox  +  hummed line',
        text: 'The AI DAW DAW experiment begins with an idea that’s easier to sing than to describe.',
        detail: 'The project explores editable layers. The exact audio tools depend on the session.',
      },
      {
        app: 'codex',
        title: 'Describe the sound',
        example: '“Keep the kick in the middle.”',
        text: 'Ethan describes what he wants to hear. The agent turns that into a focused question for the production library.',
        detail:
          'The assistant can search from a written description. Ethan can try the suggestion in his own session without uploading the recording.',
      },
      {
        app: 'training',
        title: 'Find a technique',
        example: '“How could the drums sound wider?”',
        text: 'Ask an agent to find a relevant production note and explain the method using the tools on hand.',
        detail:
          'Each note keeps a source and a degree of certainty, so the listener can tell a documented technique from an interpretation.',
      },
      {
        app: 'daw',
        title: 'Change one layer',
        example: 'Same rhythm  ·  Different texture',
        text: 'Try the idea on just the drum part, then listen against the original. The best version is a listening decision.',
        detail:
          'This illustrates the musical workflow the project is exploring. It isn’t a one-click song generator.',
      },
    ],
  },
  {
    id: 'away',
    title: 'Catch Up From a Phone',
    summary: 'Follow a voice note and see why several messages might become one recap.',
    steps: [
      {
        app: 'gram',
        title: 'Send a voice note',
        example: 'Phone  →  Telegram',
        text: 'A Telegram client carries a question from a phone. AgentGram is one of Ethan’s projects in this space.',
        detail: 'The receiving agent can also work with a message sent from another Telegram client.',
      },
      {
        app: 'stt',
        title: 'Get the words',
        example: 'Audio  →  Text',
        text: 'In a Claude Code Telegram setup, the speech skill can turn a voice note into a written question.',
        detail: 'This route starts with a sent message. Agent Flow starts with a recording on the Mac.',
      },
      {
        app: 'hook',
        title: 'Group replies by conversation',
        example: 'One question  ·  Several updates',
        text: 'Ethan’s summary hook project models when a group of replies starts and ends. Each conversation keeps its own count.',
        detail:
          'A new voice note starts a new group. This is the idea behind the recap, illustrated in a separate project.',
      },
      {
        app: 'summary',
        title: 'Read the recap',
        example: '3 or more messages  +  5 min quiet',
        text: 'The full integration can send one short summary once the conversation goes quiet.',
        detail: 'Another summary won’t be triggered just because the first summary was sent.',
      },
      {
        app: 'items',
        title: 'Bring the next action back to the desk',
        example: '“Check the final mix on headphones.”',
        text: 'If the recap leaves a decision open, Ethan can bring that one action into the project chat. Outstanding Items keeps it visible there.',
        detail:
          'Ethan chooses what to carry over. A Telegram summary doesn’t automatically copy a conversation into another workspace.',
      },
    ],
  },
  {
    id: 'share',
    title: 'Check a Post Before Sharing',
    summary: 'Keep the source, destination and final result together.',
    steps: [
      {
        app: 'items',
        title: 'Keep track of the request',
        example: '“Share this release after it’s live.”',
        text: 'Record the dependency. The page has to be available before someone can share it.',
        detail: 'A reminder to share is separate from permission to publish a specific message.',
      },
      {
        app: 'repost',
        title: 'Confirm the destination',
        example: 'Original post  →  Selected website',
        text: 'The reposting plugin gives the agent instructions for a site pair. It uses the browser session available to the agent.',
        detail:
          'The source, destination and authority to post all matter. A successful click still needs a check at the destination.',
      },
      {
        app: 'reply',
        title: 'Link the result',
        example: 'Published page  +  direct link',
        text: 'A short report can point straight to the public result, or explain what stopped the post.',
        detail:
          'Look at the destination before trying again. That avoids a second copy if the first attempt actually succeeded.',
      },
    ],
  },
]
