// Worked examples illustrate a task. Only connections.ts lists actual integrations.
import type { Story } from './stories.ts'
import { author } from './identity.ts'
export const examples: Story[] = [
  // “Recover missed speech” uses a separate recording. Agent Flow can stop before OBS++ does. — GPT-6.3 Astra
  {
    id: 'recording',
    title: 'Recover missed speech',
    summary:
      'Stopped dictating too soon in Agent Flow? Ask Codex to find the missing words in your OBS++ recording so you don’t have to repeat yourself.',
    setupGuide: { anchor: 'recording', label: 'Full OBS++ guide' },
    steps: [
      {
        app: 'obs',
        title: 'Record your mic',
        example: 'One MKV file · Separate mic track',
        text: 'Start recording in OBS++ before you dictate. Save your mic on a separate audio track in the MKV file.',
        detail:
          'Make a short test recording while a video plays. Listen to the mic track on its own. You should hear your voice without the video’s audio.',
      },
      {
        app: 'flow',
        title: 'Dictate a change',
        example: '“Rename the button, but keep…”',
        text: 'You stop Agent Flow a moment too soon. The prompt ends at “keep”, but OBS++ caught the rest of the sentence.',
        detail:
          'Leave OBS++ running. Tell the agent roughly when you said it and give it the last few words that came through.',
      },
      {
        app: 'codex',
        title: 'Ask Codex to check',
        example: '“Check the last 30 seconds of my mic in OBS++. What did I say after ‘keep’?”',
        text: 'Ask Codex to use Recover Missed Speech. It checks which track has your voice and reads just those 30 seconds from the MKV while OBS++ keeps recording.',
        detail:
          'The skill can only read audio already saved to the file. If the last few seconds haven’t appeared yet, try again once OBS++ has written more audio.',
      },
      {
        app: 'recovery',
        title: 'Check the transcript',
        example: '“Rename the button, but keep the keyboard shortcut.”',
        text: 'The skill transcribes the isolated mic clip. Check the words after “keep” before asking Codex to make the change.',
        detail:
          `${author} uses the same transcription model as Agent Flow. You can use your own local model. If you use a hosted service, check what audio it receives and what it costs first.`,
      },
    ],
  },
  {
    id: 'corrections',
    title: 'Fix three things in one pass',
    summary:
      'Point out a vague heading, two overlapping buttons and a broken link without sending three separate messages.',
    steps: [
      {
        app: 'flow',
        title: 'Point at each problem',
        example: '“Shorten this.” / “These overlap.”',
        text: 'Select the heading as you speak. Capture the two buttons in a screenshot, then mention the broken link before you stop dictating.',
        detail:
          'Give the heading a target. “Keep this on one line on a phone” gives the agent something it can check.',
      },
      {
        app: 'items',
        title: 'Keep all three requests',
        example: 'Heading · Buttons · Link',
        text: 'Outstanding Items keeps track of the link even if the first two fixes take the rest of the afternoon.',
        detail: 'Ask “What’s still open?” to bring back the list without rereading the original message.',
      },
      {
        app: 'codex',
        title: 'Try the same screen size',
        example: 'Same page · Same width',
        text: 'Ask Codex to open the screenshot, match the browser width and try all three fixes on the page.',
        detail:
          'A screenshot can show that the buttons fit. To check the link, have the agent follow it and read the destination.',
      },
      {
        app: 'reply',
        title: 'Read the result',
        example: 'Two fixed · Link still broken',
        text: 'Look at the underlined answer to see what passed and what still needs attention.',
        detail:
          'The question above the answer gives you the original three requests to compare against the result.',
      },
    ],
  },
  {
    id: 'music',
    title: 'Hear Codex over Spotify',
    summary:
      'Keep a song playing while you talk. Soundpost turns it down for the answer, then brings it back up while the call stays open.',
    steps: [
      {
        app: 'hey',
        title: 'Set the volume drop',
        example: 'Lower Spotify while Codex speaks',
        text: 'In Hey Mac, open Shared audio and turn on “Lower Spotify while Codex speaks”. Choose how far the music should drop.',
        detail:
          'First, allow Hey Mac to change Spotify reply settings in Soundpost. Choosing the reply setting in Hey Mac switches off its separate volume limit for the whole call.',
      },
      {
        app: 'lights',
        title: 'Follow the song',
        example: 'Bass · Midrange · Treble',
        text: 'Play a track in Spotify on your Mac. Soundpost sends the audio levels to Lights Action so the Hue lights can follow the beat.',
        detail:
          'Select Spotify under Music apps in Lights Action. Turn on Music and approve the mix in Soundpost. Lights Action gets three numbers showing how loud the bass, midrange and treble are.',
      },
      {
        app: 'codex',
        title: 'Ask a question',
        example: '“Which tests are still running?”',
        text: 'Start a Voice call and ask Codex for an update. Soundpost checks that the call is open and waits for the sound of a reply.',
        detail:
          'Soundpost needs Accessibility permission to check the Voice controls. It detects reply activity from Codex audio. A short beep usually passes unnoticed, but a longer sound can trigger a dip.',
      },
      {
        app: 'soundpost',
        title: 'Hear the answer',
        example: 'Voice up front · Music still playing',
        text: 'The song gets quieter while Codex answers. After a short pause it returns to the same level. Spotify’s slider never moves.',
        detail:
          'Soundpost handles playback even with Lights Action closed. If the song is playing on a different device, Soundpost on this Mac can’t lower it.',
      },
    ],
  },
  {
    id: 'gong',
    title: 'Hear when a message goes through',
    summary:
      'A recording sound tells you when dictation ends. A separate gong tells you when you’ve sent the message in Codex.',
    steps: [
      {
        app: 'flow',
        title: 'Finish dictating',
        example: 'Recording stopped',
        text: 'Dictate a change in Agent Flow. A sound marks the end of the recording while you check the words.',
        detail:
          'In Sound Effects, choose your Gong Room favourites for starting and stopping a recording. Neither sound confirms that you sent the message.',
      },
      {
        app: 'codex',
        title: 'Send the message',
        example: '“Keep the keyboard shortcut.”',
        text: 'Send your message in Codex. The Gong Room send hook runs when you submit the message.',
        detail:
          'Install the skill and approve its hook in Codex first. A hook is a small action that runs when something happens, such as sending a message.',
      },
      {
        app: 'gong',
        title: 'Play the gong',
        example: 'Message sent · Gong sounds',
        text: 'As the gong starts, Gong Room asks Soundpost to lower Spotify for a moment. The request contains no message text or recording.',
        detail:
          'Allow the player to lower Spotify in Soundpost. You can choose the depth and length of the dip in Gong Room.',
      },
      {
        app: 'soundpost',
        title: 'Return to the song',
        example: 'One brief dip',
        text: 'Soundpost fades Spotify back up. If Codex is already speaking, the deeper dip wins so the two reductions don’t add up.',
        detail:
          'If Soundpost is unavailable or the player lacks permission, the gong can still play over the music at its usual volume.',
      },
    ],
  },
  {
    id: 'reply-pause',
    title: 'Pause a video for a spoken reply',
    summary: 'An optional Hey Mac setting lets you hear Codex over a Chrome video without losing your place.',
    steps: [
      {
        app: 'hey',
        title: 'Choose when to pause',
        example: 'Pause video while Codex speaks',
        text: 'In Hey Mac, turn on “Pause video while Codex speaks” and enable a video command. Allow automatic pauses in Agent Flow Bridge.',
        detail:
          'This option starts off. Hey Mac can also pause for sounds picked up by its command mic. That setting works independently.',
      },
      {
        app: 'codex',
        title: 'Ask about the video',
        example: '“What does that setting change?”',
        text: 'With a Chrome video playing, ask a question in Codex Voice. The pause starts when Codex answers.',
        detail:
          'To try the reply on its own, leave “Pause video while speaking” off so your question doesn’t pause the video first.',
      },
      {
        app: 'soundpost',
        title: 'Detect a reply',
        example: 'Codex is speaking',
        text: 'Soundpost tells Hey Mac when it detects a reply. Hey Mac asks Agent Flow Bridge to pause the video.',
        detail:
          'In Soundpost, give Hey Mac permission to read reply activity. “Detect Codex replies” is separate from the Spotify setting.',
      },
      {
        app: 'media',
        title: 'Resume the same clip',
        example: 'Reply ends · Video resumes',
        text: 'After a short quiet spell, the bridge can resume the video Hey Mac paused. If you switched clips or took over playback, it leaves the player alone.',
        detail:
          'If both pause options are on, Hey Mac waits for both voices to go quiet. Speaking again restarts the wait.',
      },
    ],
  },
  {
    id: 'decision',
    title: 'Answer a waiting question by voice',
    summary: 'Find a pinned chat that needs a decision and send the answer back to the right place.',
    steps: [
      {
        app: 'hey',
        title: 'Open Voice',
        example: 'Start a call',
        text: 'Use Hey Mac to start a Codex Voice call while you’re away from the keyboard.',
        detail:
          'If you’ve already started the call, bring the current Voice chat forward to see what’s on screen.',
      },
      {
        app: 'whats-next',
        title: 'Find the decision',
        example: '“What’s next?”',
        text: 'Ask for the next pinned chat that needs you. For example, a release is waiting for a choice between two button labels.',
        detail: 'Keep the chat pinned until the agent has a usable answer.',
      },
      {
        app: 'voice',
        title: 'Hear both choices',
        example: '“Read those again.”',
        text: 'Ask Codex to repeat just the two labels. Choose the one that names the action, then ask it to pass your decision back.',
        detail:
          '“Use Download for Mac” gives the other chat the actual wording even if the order of the options changes.',
      },
      {
        app: 'whats-next',
        title: 'Check what’s left',
        example: '“What else needs me?”',
        text: 'Once the original chat has your answer, move on to the next open question.',
        detail: 'Asking for an explanation leaves the decision open. Only clear it once you’ve made a choice.',
      },
    ],
  },
  {
    id: 'debugging',
    title: 'Catch a disappearing tooltip',
    summary: 'Follow the pointer from a line onto an icon and see exactly when the explanation vanishes.',
    steps: [
      {
        app: 'codex',
        title: 'Describe the move',
        example: 'Line → Square → Icon',
        text: 'Show the agent where the pointer started, where it ended and what disappeared. Include the width of the window.',
        detail:
          'Try moving slowly as well as going straight across. A short blank can be easier to see at one speed.',
      },
      {
        app: 'debug',
        title: 'Watch the events',
        example: 'Label → Image',
        text: 'Ask the agent to log which element the pointer leaves and which one it enters. Move across the label and the image inside the same link.',
        detail:
          'An icon and a label can belong to one control even though the browser reports them as separate elements.',
      },
      {
        app: 'debug',
        title: 'Retry the same path',
        example: 'Move · Click · Move back',
        text: 'Repeat the movement after the change. Click the icon, leave the pointer still and check that you can still read the explanation.',
        detail: 'Try Tab and Escape too. Then remove the temporary logs once the behaviour checks out.',
      },
      {
        app: 'git',
        title: 'Review the fix',
        example: 'Pointer and keyboard checks',
        text: 'Open the changed files in VS Code. Read the event handling beside the tests before staging the fix.',
        detail:
          'Look for a test that crosses the icon boundary. A test that only lands in the middle can miss the bug.',
      },
    ],
  },
  {
    id: 'memory',
    title: 'Keep a name spelled correctly',
    summary: 'Teach the agent where to use a public name and where a username needs to stay exactly as it is.',
    steps: [
      {
        app: 'flow',
        title: 'Correct the credit',
        example: `“Use ${author}.”`,
        text: 'Select the author credit and dictate the spelling with a hyphen. Ask the agent to leave the GitHub link alone.',
        detail: 'The name readers see can change while the link still opens the same GitHub profile.',
      },
      {
        app: 'learn',
        title: 'Save the distinction',
        example: 'Public credit · Account name',
        text: 'Ask the agent to remember the correction for public credits and keep the GitHub username unchanged.',
        detail: 'Store the reason with the preference so it also makes sense when the next task is a README.',
      },
      {
        app: 'codex',
        title: 'Try a fresh example',
        example: '“Check the footer credit.”',
        text: 'Open another chat and ask for a footer review. Check the visible credit and follow the GitHub link.',
        detail: 'A correct name on screen still needs a working destination.',
      },
      {
        app: 'reply',
        title: 'See both checks',
        example: 'Credit updated · Link works',
        text: 'Read the result and open the page from the reply to see the credit where visitors will see it.',
        detail: 'Ask for the exact wording when a small punctuation change matters.',
      },
    ],
  },
  {
    id: 'publish',
    title: 'Check a site before it goes live',
    summary:
      'Test the new page locally, review the files and check what visitors actually get after publishing.',
    steps: [
      {
        app: 'codex',
        title: 'Try a narrow window',
        example: 'Desktop · Phone',
        text: 'Open the local page. Shrink it until the navigation folds up, open the menu and follow a link.',
        detail:
          'Test just above and below the point where the layout changes. That’s where a label can start to overlap.',
      },
      {
        app: 'fleet',
        title: 'Run the longer checks',
        example: 'Browser tests on a spare Mac',
        text: 'Send the browser checks to an available machine while you try the menus by hand.',
        detail: 'Check that the other Mac tested the same revision you’re about to publish.',
      },
      {
        app: 'git',
        title: 'Choose the files',
        example: 'Source + Built site',
        text: 'Review the wording and layout changes together with the public files the build produced.',
        detail: 'Leave private examples, local settings and test captures out of the published folder.',
      },
      {
        app: 'codex',
        title: 'Open the public link',
        example: '“Is the new heading live?”',
        text: 'Once publishing is approved, wait for the deployment and open the public page. Try the same menu again.',
        detail:
          'Check the text and the behaviour. A hosting service can briefly serve an older script beside new HTML.',
      },
    ],
  },
  {
    id: 'earlier',
    title: 'Find the fix you used last time',
    summary:
      'Recover an earlier change from a chat, another computer or a private backup before starting over.',
    steps: [
      {
        app: 'codex',
        title: 'Start with a clue',
        example: '“We fixed this on a smaller screen.”',
        text: 'Ask Codex to look for the distinctive symptom in past work for this project.',
        detail:
          'An exact button label or error message is often a better clue than the day you think it happened.',
      },
      {
        app: 'bridge',
        title: 'Check the other Mac',
        example: '“Which change fixed it there?”',
        text: 'If the work happened on another computer, ask the agent there for the change and the check that passed.',
        detail:
          'Ask for the affected file and what the user saw. You may already have the same fix in a different place.',
      },
      {
        app: 'backup',
        title: 'Check an older copy',
        example: 'Last backup before the move',
        text: 'If the original chat is missing, look for it in a private backup made before you switched machines.',
        detail: 'Read the old copy separately so you can compare it with the current project.',
      },
      {
        app: 'items',
        title: 'Resume the open work',
        example: 'Fixed locally · Live check due',
        text: 'Bring the unfinished check into the current chat and ask the agent to follow it through.',
        detail:
          'Read the current page before repeating an old fix. The remaining task might only be to check the deployment.',
      },
    ],
  },
  {
    id: 'reminders',
    title: 'Remember to check a release',
    summary: 'Turn a passing “come back to this” into a reminder with a clear trigger.',
    steps: [
      {
        app: 'items',
        title: 'Keep the follow-up',
        example: '“Check the new version.”',
        text: 'Mention the follow-up while the agent is still testing. Outstanding Items keeps it with the request that explains why it matters.',
        detail:
          'Include the behaviour you want to try again, such as the phone menu opening over the search box.',
      },
      {
        app: 'codex',
        title: 'Set the reminder',
        example: '“Remind me when it ships.”',
        text: 'Name the product and release. Ask Codex to monitor for the announcement and confirm the reminder is active.',
        detail: 'A note in a task list won’t wake you up later. Check that a reminder was actually created.',
      },
      {
        app: 'whats-next',
        title: 'Pick up the result',
        example: '“What’s waiting for me?”',
        text: 'If the follow-up chat is pinned when the release arrives, ask about it on your next Voice call.',
        detail:
          'Decide what to try once you’ve heard the news. A release reminder by itself leaves the project untouched.',
      },
    ],
  },
  {
    id: 'parallel',
    title: 'Follow two jobs at once',
    summary: 'Let one agent test the phone layout while another checks the keyboard controls.',
    steps: [
      {
        app: 'items',
        title: 'Split the request',
        example: 'Phone layout · Keyboard',
        text: 'Give each check a finish line. The phone menu must fit, and Escape must close it.',
        detail:
          'Ask for a screenshot of the open menu and a separate report of where focus goes when it closes.',
      },
      {
        app: 'swarm',
        title: 'Assign the checks',
        example: 'One owner per check',
        text: 'Record who is running each check and where they’ll put the result. Mark a blocked check so it stays visible.',
        detail:
          'Two agents can test the same page independently. Agree who edits the shared file if they both find a bug.',
      },
      {
        app: 'chime',
        title: 'Listen for completion',
        example: 'First result · Last result',
        text: 'With completion sounds configured, you can hear when one job finishes and when the batch is done.',
        detail: 'A chime tells you that work stopped. Read the result to find out if the check passed.',
      },
      {
        app: 'reply',
        title: 'Compare the answers',
        example: 'Phone passed · Escape failed',
        text: 'Scan the underlined outcomes and open the evidence for the failing check.',
        detail: 'Keep the successful screenshot for comparison when you retest the fix.',
      },
    ],
  },
  {
    id: 'models',
    title: 'Get a second code review',
    summary: 'Give a second model one specific question about the change before committing it.',
    steps: [
      {
        app: 'model',
        title: 'Check the active chat',
        example: 'Review chat selected',
        text: 'Open the review chat before picking a model. Check the reasoning and speed settings beside it.',
        detail: 'When comparing two answers, use the same revision and the same test case.',
      },
      {
        app: 'claude',
        title: 'Ask for a missed case',
        example: '“What happens on touch?”',
        text: 'If you’ve chosen Claude for the review, ask Claude Code to follow a tap through the same controls you tested with a mouse.',
        detail: 'A useful review names a way to reproduce the issue. Try the steps before changing the code.',
      },
      {
        app: 'precommit',
        title: 'Review staged files',
        example: '“Can Escape close this twice?”',
        text: 'Before Claude Code commits, run the Codex review on the files you’ve staged. Check each finding against the actual page.',
        detail: 'If you fix something, stage the correction and review the updated set.',
      },
    ],
  },
  {
    id: 'usage',
    title: 'Plan around a usage limit',
    summary: 'Check your remaining allowance before starting a long review.',
    steps: [
      {
        app: 'stats',
        title: 'Read the allowance',
        example: 'Usage left · Reset time',
        text: 'Save the usage figure from the provider’s page as a widget. Check the original page when you need the latest value.',
        detail: 'A percentage means more if you also know when the allowance resets.',
      },
      {
        app: 'model',
        title: 'Choose the effort',
        example: 'Quick check or full review?',
        text: 'Pick the model and reasoning level that fit the job. Reading a label and tracing a race between two clicks need different levels of attention.',
        detail:
          'A faster response can still use a lot of your allowance. Check the plan before starting a long run.',
      },
      {
        app: 'claude',
        title: 'Check the account',
        example: 'Which plan will this use?',
        text: 'If you choose a Claude Code review, check which account the local session uses before you start it.',
        detail:
          'A second model can use a separate subscription. Confirm the billing method before sending the job.',
      },
    ],
  },
  {
    id: 'restart',
    title: 'Reopen a project after a break',
    summary: 'Bring back the terminals and find the last unfinished check.',
    steps: [
      {
        app: 'terminals',
        title: 'Reopen the workspace',
        example: 'Preview · Tests',
        text: 'Open the project in VS Code. Restore Terminals brings back the saved panes and runs their startup commands.',
        detail: 'Wait for the preview address to appear before opening the page.',
      },
      {
        app: 'reload',
        title: 'Pick up a plugin edit',
        example: '/reload-plugins',
        text: 'If a plugin changed while Claude Code was open, reload it in that session.',
        detail: 'Try the updated command once so you know the session picked up the change.',
      },
      {
        app: 'items',
        title: 'Find the loose end',
        example: '“Where did we stop?”',
        text: 'Ask for pending requests in the project chat. Compare the next check with what’s running in the terminals.',
        detail:
          'If the list says a test is still running, read the actual result before launching another copy.',
      },
    ],
  },
  {
    id: 'controls',
    title: 'Rewind a demo and ask about it',
    summary: 'Go back to the setting you missed, capture it and send a question without losing your place.',
    steps: [
      {
        app: 'hey',
        title: 'Go back ten seconds',
        example: '“Rewind video ten seconds.”',
        text: 'Use Hey Mac to go back to the moment the setting appeared. Pause the video when the menu is visible.',
        detail: 'If several videos are open, check that you’re looking at the player you meant to control.',
      },
      {
        app: 'media',
        title: 'Read the setting',
        example: '“Set zoom 150.”',
        text: 'Hey Mac uses Agent Flow Bridge to set Chrome’s page zoom. Enlarge the label before taking a screenshot.',
        detail: 'Page zoom changes the browser view. The playback volume and position have their own controls.',
      },
      {
        app: 'flow',
        title: 'Ask about this frame',
        example: '“What changes if I turn this on?”',
        text: 'Dictate your question and take a screenshot while you speak. Agent Flow puts the image reference beside your question.',
        detail:
          'The agent can inspect the frame you sent. It still needs you to name anything important that happened earlier in the video.',
      },
      {
        app: 'codex',
        title: 'Check the explanation',
        example: '“Show me what this affects.”',
        text: 'Ask Codex to open the capture and check the setting against the relevant project or product guide.',
        detail: 'Keep the demo paused until you’ve compared the answer with the menu.',
      },
    ],
  },
  {
    id: 'desktop',
    title: 'Show an agent an error in context',
    summary: 'Start with the message in the app, then take a reproducible problem to the project chat.',
    steps: [
      {
        app: 'agentlication',
        title: 'Read the error in place',
        example: '“Which file is missing?”',
        text: 'In a supported desktop app, use Agentlication to ask about the error without leaving the window.',
        detail:
          'Check which parts of the window the integration can access before assuming the agent saw the full message.',
      },
      {
        app: 'flow',
        title: 'Capture the evidence',
        example: 'Error + Last action',
        text: 'Select the error and dictate what you clicked immediately before it appeared.',
        detail:
          'If the message disappears, capture a screenshot on the next attempt. Leave out anything private.',
      },
      {
        app: 'codex',
        title: 'Reproduce it',
        example: '“Try opening the project again.”',
        text: 'Send the evidence to the chat that has the code. Ask Codex to repeat the same action and check the fix.',
        detail: 'Open the same project from a fresh window to make sure it also works the next time.',
      },
    ],
  },
  {
    id: 'share',
    title: 'Adapt a release post for another site',
    summary: 'Keep the release link intact while changing the length, image and wording for a second audience.',
    steps: [
      {
        app: 'repost',
        title: 'Choose the destination',
        example: 'LinkedIn → Bluesky',
        text: 'Give the plugin the original post and name the account and network you want to use.',
        detail: 'Decide which detail matters most to the new audience before cutting the text.',
      },
      {
        app: 'codex',
        title: 'Read the draft',
        example: 'One change · One link',
        text: 'Ask for a short draft. Check the claim, the image and where the link goes.',
        detail:
          'Read the preview in the destination site. A long title can push the most useful part out of view.',
      },
      {
        app: 'repost',
        title: 'Check the published copy',
        example: 'One post on the right account',
        text: 'After you approve the draft and destination, have the agent publish it and open the new post.',
        detail:
          'If the site takes a while to respond, check the profile for the post before trying to send it again.',
      },
      {
        app: 'stats',
        title: 'Follow the result',
        example: 'Views on the new post',
        text: 'If the site shows a view count, save it as a widget for a quick check later.',
        detail: 'Choose the count for this post. A profile total includes older posts as well.',
      },
    ],
  },
  {
    id: 'away',
    title: 'Send a voice note from your phone',
    summary: 'Follow a spoken bug report from Telegram to a short recap you can read later.',
    steps: [
      {
        app: 'gram',
        title: 'Record the problem',
        example: '“The last word is cut off.”',
        text: 'Send a Telegram voice note from AgentGram. Name the screen and say which way you’re holding the phone.',
        detail: 'Include the label as you see it so the agent can tell two similar buttons apart.',
      },
      {
        app: 'stt',
        title: 'Check the transcript',
        example: 'Voice note → Text',
        text: 'The Claude Code Telegram plugin receives the note. The transcription skill uses Deepgram to turn the audio into text.',
        detail:
          'Check technical terms and names. A single missed word can send the agent to a different screen.',
      },
      {
        app: 'hook',
        title: 'Keep replies together',
        example: 'One conversation at a time',
        text: 'If you’re building your own recap, Agent Summary Hook groups messages for each conversation separately.',
        detail: 'This is an optional building block. The ready-made summary tool works on its own.',
      },
      {
        app: 'summary',
        title: 'Read one recap',
        example: '3 replies · 5 quiet minutes',
        text: 'With Assistant Burst Summary installed, a run of updates can turn into one recap. The example shows its default thresholds.',
        detail:
          'The quiet period gives the agent time to finish reporting a change before the summary goes out.',
      },
      {
        app: 'items',
        title: 'Pick up the final check',
        example: '“What still needs a real phone?”',
        text: 'When you’re back at your desk, check the open requests. Try the corrected page in the same orientation as before.',
        detail: 'Compare the whole label with the original report before marking the issue done.',
      },
    ],
  },
  {
    id: 'sofa',
    title: 'Control your Mac from across the room',
    summary: 'Use the Magic Wand prototype to point, scroll and dictate without reaching for your keyboard.',
    steps: [
      {
        app: 'wand',
        title: 'Find the line',
        example: 'Point · Scroll · Select',
        text: 'Aim at the part of the page you’re reading. Use the wand’s controls to bring the line you want into view.',
        detail: 'The wand is a prototype. Its project page has a simulation you can try before building one.',
      },
      {
        app: 'flow',
        title: 'Dictate the edit',
        example: 'Tap · Talk · Tap',
        text: 'On a compatible setup, tap the speech button and describe the edit. Tap it again to stop and paste.',
        detail: 'The red light stays on during recording. Setting the wand down won’t end the recording.',
      },
      {
        app: 'lights',
        title: 'Follow the reply',
        example: 'One lamp per voice',
        text: 'If you continue in Codex Voice, set a separate lamp for the mic and for spoken replies. You can see when Codex starts talking.',
        detail: 'The microphone light follows sound. It can’t tell you that your words were recognised.',
      },
      {
        app: 'hue',
        title: 'Set the room lighting',
        example: '“Dim the lamps behind me.”',
        text: 'Use AI HueBot to adjust the background lamps while you read the result on screen.',
        detail: 'Leave the two lamps that follow speech out of the room adjustment.',
      },
    ],
  },
  {
    id: 'dinner',
    title: 'Time two air fryer drawers',
    summary: 'Work backwards from serving time using the instructions on both packets.',
    steps: [
      {
        app: 'cook',
        title: 'Check what’s on hand',
        example: 'Two packets · Two drawers',
        text: 'Start with the food you have. A recent grocery order can help identify the exact products if you’ve forgotten their names.',
        detail: 'Read the labels on the packets you’re using and flag anything that differs from the order.',
      },
      {
        app: 'cook',
        title: 'Plan the starts',
        example: 'Longer cook first',
        text: 'Give the agent both sets of instructions. Ask when the second drawer should start and when each one needs checking.',
        detail: 'Include any turning, shaking or resting time in the plan.',
      },
      {
        app: 'codex',
        title: 'Check the settings',
        example: 'Drawer · Temperature · Time',
        text: 'Compare the plan with the settings shown in VeSync or on the fryer. Confirm what’s in each drawer before starting.',
        detail: 'The project shows where Computer Use and a physical Fingerbot fit into this particular setup.',
      },
      {
        app: 'learn',
        title: 'Save what worked',
        example: '“Keep these in separate drawers.”',
        text: 'Record the result against the specific products and fryer so the next plan can use it.',
        detail: 'Keep preferences about texture separate from the cooking instructions on the packet.',
      },
    ],
  },
]
