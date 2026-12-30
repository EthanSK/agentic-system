// A connection needs a working route between tools. Sharing a workflow alone is not enough.
import type { AppId } from './apps.ts'
import { author } from './identity.ts'

// An optional action can need its own permission even when the same two apps already work together. — GPT-6.3 Astra
export type Handoff = { from: AppId; to: AppId; text: string; optional?: string }
export const handoffs: Handoff[] = [
  {
    from: 'hey',
    to: 'codex',
    text: 'Codex asks which fix to keep. Dictate your answer in the notification and Hey Mac sends it to the chat that asked.',
  },
  {
    from: 'hey',
    to: 'obs',
    text: 'Set up a custom Hey Mac command to start or stop an OBS++ recording by voice. The command needs a local script with permission to control OBS++.',
  },
  {
    from: 'obs',
    to: 'recovery',
    text: 'Agent Flow missed the last few words? The skill reads a short clip from the isolated mic track of the MKV while OBS++ keeps recording.',
  },
  {
    from: 'recovery',
    to: 'codex',
    text: 'Give Codex the last phrase you remember and a rough time. Recover Missed Speech transcribes that part of the recording so you can check what you said before continuing.',
  },
  {
    from: 'hey',
    to: 'flow',
    text: 'Press the top mouse button to dictate. Say “Stop Agent Flow” to finish without reaching for the mouse again.',
  },
  {
    from: 'hey',
    to: 'media',
    text: 'Missed a step in a demo? Say “Rewind video ten seconds”. Agent Flow Bridge moves the video back in Chrome and keeps it paused if you’d paused it.',
  },
  {
    from: 'hey',
    to: 'model',
    text: 'Choose the model, reasoning and speed for new Voice chats in Hey Mac. During a call, say “Set speed Fast” to change just the speed through Model Bar.',
  },
  {
    from: 'hey',
    to: 'lights',
    text: 'Turn on Command flash to see a lamp blink when Hey Mac accepts a command. You can also switch the mic, music and Codex lights on and off separately.',
  },
  {
    from: 'bridge',
    to: 'hey',
    text: 'Ask the agent on a paired Mac to check which microphone Hey Mac is using there. You can get the answer without switching desks.',
  },
  {
    from: 'hey',
    to: 'voice',
    text: 'Start talking while a Codex Voice call opens. The Voice Mode Skill can pick up the beginning of your request from Hey Mac so you don’t have to repeat it.',
  },
  {
    from: 'hey',
    to: 'mouse',
    text: 'Say “Chrome left half” and “Codex right half”. Hey Mac finds each window and Agentic Mouse puts it on the side you asked for.',
  },
  {
    from: 'hey',
    to: 'wand',
    text: 'Say “Open Magic Wand” to bring up Wand Receiver on the Mac, even if you’ve closed its window.',
  },
  {
    from: 'wand',
    to: 'git',
    text: 'In VS Code, choose Review changes on the wand. Circle clockwise for the next edit or anticlockwise to go back. Better Git keeps track of the files you mark.',
  },
  {
    from: 'wand',
    to: 'codex',
    text: 'Choose New Codex chat on the wand’s menu. Agentic Mouse brings Codex forward and starts a fresh conversation.',
  },
  {
    from: 'agentlication',
    to: 'codex',
    text: 'Connect Agentlication to your Codex subscription to ask for help inside a compatible Electron app.',
  },
  {
    from: 'media',
    to: 'flow',
    text: 'Dictate a question halfway through a YouTube demo. Agent Flow can pause the video for you and resume it when you finish. A video you paused yourself stays paused.',
  },
  {
    from: 'mouse',
    to: 'flow',
    text: 'Leave the pointer on a button, press the top mouse button to dictate and select the label as you describe the change.',
  },
  {
    from: 'flow',
    to: 'codex',
    text: 'Select the first of two identical labels and say “Change this one”. Codex gets the selection beside your words and a link to the full prompt.',
  },
  {
    from: 'model',
    to: 'codex',
    text: 'Switch chats and the toolbar follows. Turn up reasoning for a bug hunt in one chat, then check the speed in the other.',
  },
  {
    from: 'reply',
    to: 'codex',
    text: 'Open yesterday’s chat. The question above the reply tells you which bug you reported. The underlined answer tells you if the fix is live.',
  },
  {
    from: 'codex',
    to: 'bridge',
    text: 'Ask Codex to check a menu on the other Mac. Agent Bridge passes the question to the agent there and brings its answer back here.',
  },
  {
    from: 'bridge',
    to: 'fleet',
    text: 'Already paired two Macs in Agent Bridge? The Fleet can use that connection to add the second Mac as a place to run tests.',
  },
  {
    from: 'mouse',
    to: 'git',
    text: 'Hold thumb button 8 and scroll through edits in VS Code. Mark the files you want, then release to stage just those files. Button 5 takes you back.',
  },
  {
    from: 'wand',
    to: 'mouse',
    text: 'Press the wand’s menu button to bring up the Agentic Mouse controls. Point at an action and choose it from across the room.',
  },
  {
    from: 'codex',
    to: 'fleet',
    text: 'Ask Codex to run browser tests on a spare Mac. The Fleet returns the result to your chat while you try the page locally.',
  },
  {
    from: 'git',
    to: 'flow',
    text: 'While reading a change in Better Git, select a line in VS Code and dictate “Why did we remove this?” Agent Flow includes the line in your question.',
  },
  {
    from: 'wand',
    to: 'flow',
    text: 'Tap the speech button to dictate. The wand stays red while Agent Flow records. Tap again to finish and paste.',
  },
  {
    from: 'voice',
    to: 'codex',
    text: 'Ask for just the result on a Voice call. If you miss it, ask Codex to repeat the answer before moving on.',
  },
  {
    from: 'whats-next',
    to: 'codex',
    text: 'Ask “What’s next?” in Codex Voice. The skill checks your pinned chats and reads out one decision that needs you.',
  },
  {
    from: 'items',
    to: 'codex',
    text: 'Give Codex three fixes in one message. Ask what’s left after the first fix and Outstanding Items can bring back the other two.',
  },
  {
    from: 'claude',
    to: 'codex',
    text: 'Choose a Claude model in Codex. Your local Claude Code session handles that conversation and the replies appear in the same tab.',
  },
  {
    from: 'gram',
    to: 'stt',
    text: 'Send a voice note from AgentGram to the Claude Code Telegram plugin. The transcription skill turns the recording into text the agent can read.',
  },
  {
    from: 'mouse',
    to: 'codex',
    text: 'Use a mouse shortcut to cycle the speed of the current chat or adjust reasoning. Agentic Mouse reads the shortcuts you set in Codex.',
  },
  {
    from: 'mouse',
    to: 'media',
    text: 'With the YouTube Spotify Media Key helper installed, use the mouse’s YouTube control to pause a browser video through Agent Flow Bridge.',
  },
  {
    from: 'flow',
    to: 'model',
    text: 'Open Agent Flow below a Codex chat. If it covers the toolbar, Model Bar looks for a clear spot beside the chat.',
  },
  {
    from: 'hey',
    to: 'soundpost',
    text: `${author} uses Hey Mac to choose how far Spotify drops when Codex answers. Soundpost handles the volume, even with Lights Action closed.`,
    optional:
      'With permission to detect replies, Hey Mac can pause a Chrome video through Agent Flow Bridge while Codex speaks.',
  },
  {
    from: 'codex',
    to: 'soundpost',
    text: 'Soundpost detects reply activity by checking for a Voice call and listening for sustained audio from Codex. It can’t read the conversation. A long sound effect can sometimes count as a reply.',
  },
  {
    from: 'soundpost',
    to: 'lights',
    text: `Soundpost sends Lights Action the bass, midrange and treble levels. ${author} adds a short delay to Spotify so the Hue lights can keep up with the beat. Lights Action handles the mic itself.`,
    optional:
      'Turn on AI voice and allow reply detection to give Codex its own lamp. Lights Action can also ask Soundpost to boost Codex audio.',
  },
  {
    from: 'gong',
    to: 'soundpost',
    text: `${author} allows Gong Room to lower Spotify briefly when he sends a message in Codex. The gong still plays if Soundpost is closed or the request is refused.`,
  },
  {
    from: 'codex',
    to: 'gong',
    text: 'Install the Gong Room send hook in Codex to hear a gong when you send a message. It plays on send, before the reply arrives.',
  },
  {
    from: 'flow',
    to: 'gong',
    text: 'Agent Flow can use your Gong Room favourites for the start and end of dictation. The Spotify dip belongs to the separate Codex send gong.',
  },
  {
    from: 'voice',
    to: 'whats-next',
    text: 'Ask for one pending decision during a call, talk it through and ask for the next one when you’re ready.',
  },
  {
    from: 'learn',
    to: 'codex',
    text: 'Correct a project name once and ask Codex to save the example. In a new chat, it can look up the spelling and where to use it.',
  },
  {
    from: 'debug',
    to: 'codex',
    text: 'Show Codex a click that fires twice. Local Web Debug Mode lets it compare the events from that click before and after the fix.',
  },
  {
    from: 'precommit',
    to: 'codex',
    text: 'Before Claude Code commits, Codex reads the staged changes and reports any problems for Claude Code to check.',
  },
  {
    from: 'backup',
    to: 'codex',
    text: 'Back up your local Codex conversations and selected settings before switching computers. Check the backup date before relying on it.',
  },
  {
    from: 'repost',
    to: 'codex',
    text: 'Ask Codex to prepare a post from a link using the plugin. Review the draft and destination in the browser before approving the post.',
  },
  {
    from: 'cook',
    to: 'codex',
    text: 'Give Codex the packet instructions for two foods. The air frying skill helps work out when each drawer needs to start.',
  },
  {
    from: 'hue',
    to: 'codex',
    text: 'Connect AI HueBot to Codex and ask for warmer lights behind the screen. Rate the result so the agent can use that feedback next time.',
  },
]
export const handoffsFor = (id: AppId) => handoffs.filter(({ from, to }) => from === id || to === id)
export const otherEnd = ({ from, to }: Handoff, id: AppId) => (from === id ? to : from)

// Outside services and custom controls have no second directory card. Keep them distinct from app pairs.
export type Integration = { app: AppId; name: string; text: string }
export const integrations: Integration[] = [
  {
    app: 'hey',
    name: 'Codex Voice',
    text: 'Start or end a call, find the current conversation or mute just your mic. Hey Mac can lower other Mac audio while you talk and help keep one call active across paired Macs.',
  },
  {
    app: 'hey',
    name: 'Codex chats and notifications',
    text: 'Find a pinned chat by part of its title. With notification replies enabled, open the chat that sent an alert, answer by voice or type a reply.',
  },
  {
    app: 'hey',
    name: 'Chrome and YouTube',
    text: 'Use Agent Flow Bridge to play, pause, rewind, set video volume or zoom the page. You can also opt in to automatic pauses while you or Codex speak.',
  },
  {
    app: 'hey',
    name: 'Spotify',
    text: 'Hey Mac also offers a volume limit for the whole call. Turning on Soundpost’s reply setting in Hey Mac switches that limit off.',
  },
  {
    app: 'hey',
    name: 'Apple Music and media keys',
    text: 'Pause music or skip a track. Before sending the Mac’s play key, Hey Mac checks for music already playing in Spotify or Apple Music.',
  },
  {
    app: 'hey',
    name: 'Microphones and speakers',
    text: 'Switch from the desk speakers to a headset, pick a microphone by name or change the output volume. Undo a volume change if it’s too loud.',
  },
  {
    app: 'hey',
    name: 'Mac apps and windows',
    text: 'Open an app, put Chrome on the left and Codex on the right, or bring a window back to full size. You can also go back, go forward and zoom.',
  },
  {
    app: 'hey',
    name: 'Philips Hue',
    text: 'Use the built-in microphone effect with a Hue Bridge, or run Lights Action for separate microphone, music and reply lights.',
  },
  {
    app: 'hey',
    name: 'Skydive',
    text: 'With the matching shortcut configured, Hey Mac can stop Skydive before starting a Voice call.',
  },
  {
    app: 'hey',
    name: 'Apple Shortcuts and scripts',
    text: 'Use a spoken command to open a link, run an Apple Shortcut or call a local script. For example, restore a saved Codex window size or control a VPN client with its command-line tool.',
  },
  {
    app: 'hey',
    name: 'Webhooks and MCP tools',
    text: 'A custom command can send a preset request to a web service or call one tool on a local server. Pick actions that are safe to trigger aloud.',
  },
  {
    app: 'stats',
    name: 'Mac desktop widgets',
    text: 'Choose a number on a web page and add the widget to your desktop. Open the original page when you need the detail behind the number.',
  },
  {
    app: 'agentlication',
    name: 'Electron apps',
    text: 'Ask an agent for help inside a supported Electron app, such as a desktop editor or chat client.',
  },
  {
    app: 'flow',
    name: 'Terminal and VS Code',
    text: 'Start a prompt for a terminal session, then select code in the editor. Lock the destination first so your words go back to the right window.',
  },
  {
    app: 'flow',
    name: 'Claude Code',
    text: 'Dictate to a Claude Code session by choosing the terminal or editor that hosts it.',
  },
  {
    app: 'mouse',
    name: 'VS Code',
    text: 'The thumb controls change with the active app. In VS Code they can open a review and move between edits.',
  },
  {
    app: 'media',
    name: 'YouTube in Chrome',
    text: 'The browser extension gives Mac apps playback controls for a video in Chrome.',
  },
  {
    app: 'git',
    name: 'VS Code',
    text: 'Open a change beside the surrounding code and stage only the files you’ve reviewed.',
  },
  {
    app: 'terminals',
    name: 'VS Code',
    text: 'Reopen the workspace to restore its split terminals and startup commands.',
  },
  {
    app: 'bridge',
    name: 'Claude Code and OpenClaw',
    text: 'Send a question to a running session on a paired computer and get its reply in the session you started from.',
  },
  {
    app: 'items',
    name: 'Claude Code',
    text: 'Track the requests from a long prompt while Claude Code works through them.',
  },
  {
    app: 'debug',
    name: 'Claude Code',
    text: 'Read events from a local web page while you reproduce the bug in a browser.',
  },
  {
    app: 'reload',
    name: 'Claude Code',
    text: 'Send the reload command to the terminal hosting the current session.',
  },
  {
    app: 'precommit',
    name: 'Claude Code',
    text: 'Run a Codex review of staged files from Claude Code before committing.',
  },
  {
    app: 'chime',
    name: 'Claude Code and OpenClaw',
    text: 'Use a completion hook to play a sound when a job ends.',
  },
  { app: 'swarm', name: 'Notion', text: 'Use the early Notion integration to keep track of agent tasks.' },
  {
    app: 'repost',
    name: 'Social networks',
    text: 'Prepare a post for LinkedIn, X, Bluesky, Threads or Facebook in a signed-in browser.',
  },
  {
    app: 'gram',
    name: 'Telegram',
    text: 'Send text or a voice note to an agent from the unofficial iOS client.',
  },
  {
    app: 'stt',
    name: 'Telegram and Deepgram',
    text: 'The Telegram plugin passes a voice note to Deepgram Nova-3 for transcription.',
  },
  {
    app: 'summary',
    name: 'Claude Code and OpenClaw',
    text: 'Collect replies after a voice note and send a recap once the conversation goes quiet.',
  },
  {
    app: 'hook',
    name: 'Messaging apps',
    text: 'Use the library in your own app to group replies by conversation before summarising them.',
  },
  {
    app: 'soundpost',
    name: 'Spotify',
    text: 'With Spotify playing on the same Mac, Soundpost lowers the song for a reply, then fades it back up. The volume slider stays put. If a gong overlaps the reply, only the deeper dip applies.',
  },
  {
    app: 'soundpost',
    name: 'App playback levels',
    text: 'Soundpost measures audio levels for each player you select in Lights Action. You can follow Spotify, Apple Music or rekordbox. Only Spotify can dip for a reply.',
  },
  {
    app: 'soundpost',
    name: 'Player Meter',
    text: 'On a paired Mac, the optional Lights Action Player Meter can request sound levels from that Mac’s copy of Soundpost. Approve access on the Mac playing the music.',
  },
  {
    app: 'lights',
    name: 'Philips Hue',
    text: 'Choose which lamps follow music and which respond to speech. Lights Action sends the colour and brightness changes to the Hue Bridge.',
  },
  {
    app: 'hue',
    name: 'Philips Hue',
    text: 'Ask an agent to set a scene on your Hue lights and save the colours you like.',
  },
  {
    app: 'cook',
    name: 'VeSync and COSORI',
    text: 'The project shows how Computer Use can operate the VeSync app and where a Fingerbot helps with a physical button.',
  },
]
export const integrationsFor = (id: AppId) => integrations.filter((i) => i.app === id)
