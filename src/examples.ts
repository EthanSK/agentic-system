// More paths through the same apps. These are worked examples, not recordings or automatic integrations. — GPT-6.3 Astra
// Each one follows a single task that someone could repeat today. The most common jobs come first.
// The example is something to say, or what appears on screen at that step. — Claude Opus 5.6
import type { Story } from './stories.ts'
export const examples: Story[] = [
  {
    id: 'corrections',
    title: 'Send Several Corrections at Once',
    summary: 'Talk through a page, point at each problem and get every fix checked.',
    steps: [
      {
        app: 'flow',
        title: 'Talk through the page',
        example: '“Shorten this.”  +  highlight\n“These overlap.”  +  screenshot',
        text: 'Start Agent Flow and say what you notice as you go down the page. Highlight the heading that’s too long and take a screenshot of the two buttons that overlap. Each one lands next to the words you were saying.',
        detail:
          'Say what you want as well as what’s wrong. “One line on a phone” tells the agent what to aim for and what to test.',
      },
      {
        app: 'items',
        title: 'Keep every request',
        example: 'Heading  ·  Buttons  ·  Broken link',
        text: 'One message can hold three jobs. Outstanding Items remembers each of them, so the broken link you mentioned at the end is still there after the heading is done.',
        detail:
          'Ask what’s left whenever you want the full list. The chat itself only shows one suggested next move.',
      },
      {
        app: 'codex',
        title: 'Fix it and look again',
        example: 'Your screenshot  →  Fix  →  New screenshot',
        text: 'Codex opens your screenshot, finds the code behind it and makes the change. Ask it to open the page at the same width and compare the two before it replies.',
        detail:
          'Prompts from Agent Flow include a link to the full version. The agent can open it to reread your exact words and highlights.',
      },
      {
        app: 'reply',
        title: 'See what’s done',
        example: '3 asked  ·  2 fixed  ·  1 needs you',
        text: 'Your question sits above the answer and the highlights carry the result. You can see which fixes are finished and which one needs a decision at a glance.',
        detail:
          'Response Preferences gives each emoji a fixed meaning. Once you know them, you can scan a long chat and stop at the part that needs you.',
      },
    ],
  },
  {
    id: 'decision',
    title: 'Pick Up a Pinned Decision',
    summary: 'Ask what’s next on a Voice call and settle one waiting choice at a time.',
    steps: [
      {
        app: 'hey',
        title: 'Start a call',
        example: '“Hello Chat”',
        text: 'Say it from wherever you’re sitting. Hey Mac recognises the phrase on your Mac and opens a Codex Voice call.',
        detail: 'Say “Bye Chat” when you’re done and the call ends.',
      },
      {
        app: 'whats-next',
        title: 'Ask for one thing',
        example: '“What’s next?”',
        text: 'You hear about one pinned chat and what it needs from you. It might be a choice between two headings that you left open yesterday.',
        detail:
          'This works best if you pin a chat when it’s waiting on you. You can ask for that during a call too.',
      },
      {
        app: 'voice',
        title: 'Answer and change your mind',
        example: '“The second one. No, the first.”',
        text: 'Answer out loud. Voice Mode Skill keeps the replies direct, so you can interrupt with a correction and carry on.',
        detail:
          'If you miss something, ask it to repeat the last part. The skill covers speed settings as well.',
      },
      {
        app: 'whats-next',
        title: 'Finish it or unpin it',
        example: 'Decided  →  Unpin  →  Ask again',
        text: 'When the choice is made and the work is done, unpin the chat. Ask what’s next again and you get another one.',
        detail:
          'Leave a chat pinned if you still need to think. Unpin the ones you’ve lost interest in and the list stays short enough to trust.',
      },
    ],
  },
  {
    id: 'debugging',
    title: 'Find Out Why a Button Fires Twice',
    summary: 'Reproduce the bug, see what the page did and prove the fix with the same click.',
    steps: [
      {
        app: 'codex',
        title: 'Say exactly what happened',
        example: '“I clicked Save once and got two copies.”',
        text: 'Describe what you did, what you expected and what you got. Ask Codex to find the cause before it edits anything.',
        detail:
          'Add where it happens and how often. “Every time in Safari” and “now and then on my phone” lead to different searches.',
      },
      {
        app: 'debug',
        title: 'Click it again',
        example: '1 click  →  2 saves',
        text: 'Local Web Debug Mode has the page send its events to a small server on your Mac. You click Save once and the agent can see that two handlers ran.',
        detail:
          'The evidence narrows the search. If only one handler had run, the second copy must have come from somewhere else, such as the server.',
      },
      {
        app: 'debug',
        title: 'Repeat it after the fix',
        example: '1 click  →  1 save',
        text: 'The agent removes the extra handler and asks you to do the same thing again. One click should now give you one save.',
        detail:
          'Try the awkward cases too. Double-click it, use the keyboard, then reload the page and click once more.',
      },
      {
        app: 'git',
        title: 'Stage the fix',
        example: 'Save button fix  →  Staged\nTemporary logging  →  Gone',
        text: 'Step through the changes in VS Code. Check that the temporary logging is gone, then stage the file with the fix.',
        detail: 'If you see an edit you can’t explain, highlight it and ask the chat what it’s for.',
      },
    ],
  },
  {
    id: 'memory',
    title: 'Make a Correction Stick',
    summary: 'Save what you changed and why, so the next chat starts with it.',
    steps: [
      {
        app: 'flow',
        title: 'Correct a real example',
        example: '“Submit Form”  →  “Send”',
        text: 'Highlight the label and say what you’d write. Give the reason while you’re there, such as “short labels are easier to read on a phone”.',
        detail:
          'A reason helps with cases you haven’t thought of. The agent can apply it to a button that never came up.',
      },
      {
        app: 'learn',
        title: 'Ask it to remember',
        example: '“Remember this for buttons.”',
        text: 'Learned User Preferences keeps your words, the before and after, and the reason. The scope is part of the record, so this one applies to buttons.',
        detail: 'Your history stays private to you. The skill itself is public.',
      },
      {
        app: 'codex',
        title: 'Try it in a new chat',
        example: '“Add a delete button.”',
        text: 'Ask for something similar in a fresh chat. The new button should say “Delete” without another reminder.',
        detail:
          'If it comes back as “Delete This Item”, ask which preferences it read. You may need a wider scope or a second example.',
      },
      {
        app: 'reply',
        title: 'Shape the replies too',
        example: 'Your question  →  Result  →  What needs you',
        text: 'Corrections about how an answer reads belong in Response Preferences. Use it for things like where the result goes and what each emoji means.',
        detail: 'Its website is an example conversation, so you can see the style before you install it.',
      },
    ],
  },
  {
    id: 'publish',
    title: 'Check a Website, Then Publish It',
    summary: 'Look at the real page, run the checks on a spare computer and confirm the live version.',
    steps: [
      {
        app: 'codex',
        title: 'Look at both sizes',
        example: '“Open it at phone and laptop width.”',
        text: 'Ask Codex to open the local version and use it like a visitor would. With Computer Use it can click the menu, play a video and tell you what looks off.',
        detail:
          'Ask for a screenshot of each size. Text hidden under a button is easy to spot in a picture and easy to miss in code.',
      },
      {
        app: 'fleet',
        title: 'Run the long checks elsewhere',
        example: 'Build  +  tests  →  Spare Mac',
        text: 'The Fleet finds an available computer, runs the build and tests there and brings the results back. You can keep using your laptop.',
        detail:
          'If a test fails, ask for its name and the error message. That’s usually enough to start on the fix.',
      },
      {
        app: 'git',
        title: 'Choose what goes out',
        example: 'New heading  →  Staged\nUnfinished page  →  Left out',
        text: 'Step through the changes and stage what you want visitors to see. Leave the unfinished page for another day.',
        detail:
          'If you leave something out, run the checks again on what’s left. The page may have relied on it.',
      },
      {
        app: 'codex',
        title: 'Open the live page',
        example: 'Published  →  Public address  →  Checked',
        text: 'After publishing, ask Codex to open the public address and find the change there. Hosting can take a few minutes to catch up.',
        detail: 'Ask for the link in the reply. You can open it on your own phone and see the same page.',
      },
    ],
  },
  {
    id: 'earlier',
    title: 'Find Something You Already Did',
    summary: 'Describe what you remember, get the original back and carry on from there.',
    steps: [
      {
        app: 'codex',
        title: 'Say what you remember',
        example: '“We fixed this menu before. Find that chat.”',
        text: 'Mention the project, roughly when it was and a phrase you’d recognise. Ask for a link to the chat and the change that came out of it.',
        detail:
          'Check the date and the result before you reuse anything. An older chat can hold an idea you later changed your mind about.',
      },
      {
        app: 'bridge',
        title: 'Ask the other computer',
        example: '“Did we do this on your side?”',
        text: 'If the work happened on another machine, Agent Bridge can put the question to an agent there. It can look through its own projects and reply with what it found.',
        detail:
          'Ask for the file name or a short quote with the answer, so you can tell if it’s the right work.',
      },
      {
        app: 'backup',
        title: 'Look in the backup',
        example: 'Missing chat  →  Private copy',
        text: 'If the chat has gone from your Mac, a backup may still have it. Codex Backup keeps a private copy of your chats and selected settings.',
        detail:
          'Check the date of the copy. Anything you wrote after the last backup won’t be in it, so look for the latest file or commit as well.',
      },
      {
        app: 'items',
        title: 'Carry on from there',
        example: 'Done  ·  Still open  ·  Next move',
        text: 'Once you have the right chat, ask what was left open. Outstanding Items gives you one suggested next move and keeps the rest on its list.',
        detail: 'Say which parts no longer matter so they can come off the list.',
      },
    ],
  },
  {
    id: 'reminders',
    title: 'Remember to Check Back',
    summary: 'Say it while it’s on your mind and hear about it when it matters.',
    steps: [
      {
        app: 'items',
        title: 'Mention it in passing',
        example: '“Also check the video once it’s live.”',
        text: 'Say it in the middle of another task. Outstanding Items remembers it while the agent finishes what it was doing.',
        detail: 'Include what you’re waiting for. “Once it’s live” tells the agent when the job can start.',
      },
      {
        app: 'codex',
        title: 'Give it a time',
        example: '“Remind me on Friday if there’s no reply.”',
        text: 'Ask the chat for a reminder with a day or a condition. Say what you’ll want to see when it comes back, such as the last message and a link.',
        detail:
          'Ask it to check before it reminds you. If the reply has already arrived, you can go straight to the answer.',
      },
      {
        app: 'whats-next',
        title: 'Hear it on a call',
        example: 'Pinned chat  →  “What’s next?”',
        text: 'Pin the chat that’s waiting on you. When you ask what’s next on a Voice call, it can be the one you hear about.',
        detail: 'Unpin it once you’ve dealt with it and it won’t come up again.',
      },
    ],
  },
  {
    id: 'parallel',
    title: 'Keep Up With Several Agents',
    summary: 'Split the work, listen for the finish and read what came back.',
    steps: [
      {
        app: 'items',
        title: 'Split up the request',
        example: 'Homepage  ·  Tests  ·  Guide',
        text: 'Say everything you want done. Outstanding Items keeps each job separate, so you can give them to different agents and still have the whole list.',
        detail:
          'Split the work where the files don’t overlap. Two agents editing the same page will get in each other’s way.',
      },
      {
        app: 'swarm',
        title: 'Give each job an owner',
        example: 'Task  →  Agent  →  Proof',
        text: 'Agent Swarm Management shows which agent has which task, what’s blocked and what came back. Agents can register and report their own progress.',
        detail:
          'It’s an early alpha. Say what counts as proof when you set the task, such as a screenshot or a passing test.',
      },
      {
        app: 'chime',
        title: 'Listen for the finish',
        example: 'One is done  ·  They’re all done',
        text: 'Do something else while they work. One chime means a single agent has finished. A different chime means all of them have.',
        detail: 'The sound tells you an agent has stopped. Open its reply to find out how it went.',
      },
      {
        app: 'reply',
        title: 'Read them one at a time',
        example: 'Your question  →  The result',
        text: 'Each answer starts with the question you asked, so you can open three chats in a row and know what each one was for.',
        detail: 'Start with the one that’s blocked. A quick answer from you gets that agent moving again.',
      },
    ],
  },
  {
    id: 'models',
    title: 'Get a Second Opinion From Another Model',
    summary: 'Switch models inside Codex and have one check the other’s work.',
    steps: [
      {
        app: 'model',
        title: 'Switch below the chat',
        example: 'GPT  →  Claude  →  Gemini',
        text: 'Click the bar under your chat and pick another model. You can turn reasoning up for a hard question from the same place.',
        detail: 'Some settings belong to one model, so the choices can change when you switch.',
      },
      {
        app: 'claude',
        title: 'Ask what’s missing',
        example: '“What could go wrong with this plan?”',
        text: 'Claude in Codex runs the chat through your own Claude Code. Give it the plan and ask a pointed question, so it has something to look for.',
        detail: 'You need Claude Code set up on your Mac. Your other chats stay on the model they were using.',
      },
      {
        app: 'precommit',
        title: 'Check the code too',
        example: 'Claude Code writes  →  Codex reviews',
        text: 'If Claude Code is making the change, this skill has Codex read it for bugs before every commit. Claude Code deals with what it finds first.',
        detail:
          'Two models can still miss the same thing. Open the page or run the app yourself before you call it finished.',
      },
    ],
  },
  {
    id: 'usage',
    title: 'Make Your AI Usage Last',
    summary: 'Keep the number in sight and save the strongest settings for hard problems.',
    steps: [
      {
        app: 'stats',
        title: 'Put it on your desktop',
        example: 'Usage page  →  Desktop widget',
        text: 'Open your usage page while you’re logged in and pick the number you want. It becomes a native Mac widget that you can check at a glance.',
        detail: 'You set it up once. The same thing works for other numbers, such as sales or page views.',
      },
      {
        app: 'model',
        title: 'Match the setting to the job',
        example: 'Rename a label  →  Lower reasoning',
        text: 'Use the bar below your chat to turn reasoning down for small edits. Turn it back up for bugs, plans and anything you’d find hard yourself.',
        detail:
          'Look at the bar when you come back to an old chat. It may still be on the setting you chose for a different job.',
      },
      {
        app: 'claude',
        title: 'Use your other plan',
        example: 'This chat  →  Claude',
        text: 'If you have a Claude plan as well, you can switch a chat to a Claude model. It runs through your own Claude Code while you stay in Codex.',
        detail:
          'Finish the step you’re on first. Ask for a short summary of where things stand, so the next model has a clean start.',
      },
    ],
  },
  {
    id: 'restart',
    title: 'Get a Project Running Again',
    summary: 'Open VS Code after a restart with your terminals, tools and next step in place.',
    steps: [
      {
        app: 'terminals',
        title: 'Bring back the terminals',
        example: 'Server  ·  Tests  ·  Agent',
        text: 'Open the project and Restore Terminals brings back the panes you set up. Each one runs its own startup command.',
        detail:
          'Give each workspace its own layout. A website might need a server and tests, while a small script only needs one pane.',
      },
      {
        app: 'reload',
        title: 'Reload the plugins',
        example: '/reload-plugins',
        text: 'If Claude Code is missing a tool, ask it to reload its plugins. The skill finds the right terminal and sends the command, so you stay in the same session.',
        detail:
          'Ask it to confirm the tool is back before you carry on. If it’s still missing, check that the plugin is installed and logged in.',
      },
      {
        app: 'items',
        title: 'Ask where you stopped',
        example: '“What was I doing here?”',
        text: 'Outstanding Items has the requests you made before the restart. Ask for the next move and start with that one.',
        detail:
          'Ask the agent to look for half-finished edits too. They can explain where the last task stopped.',
      },
    ],
  },
  {
    id: 'controls',
    title: 'Ask About a Video While You Watch',
    summary: 'Pause, say what caught your eye and get straight back to watching.',
    steps: [
      {
        app: 'media',
        title: 'Connect YouTube',
        example: 'You talk  →  Video waits',
        text: 'Set up Agent Flow Bridge, the browser companion for Agent Flow. When you start dictating, the video can pause so you don’t miss anything.',
        detail: 'If you’d already paused the video yourself, it stays paused when you finish.',
      },
      {
        app: 'flow',
        title: 'Say what caught your eye',
        example: '“Could our menu do this?”  +  screenshot',
        text: 'Take a screenshot of the frame or highlight a line in the transcript while you talk. Agent Flow keeps it beside your question.',
        detail: 'Mention the time in the video if it matters, so you can find the moment again.',
      },
      {
        app: 'hey',
        title: 'Go back a few seconds',
        example: 'Rewind  →  Watch again',
        text: 'Hey Mac can control videos in Chrome by voice. Ask it to rewind and watch that part again with your hands free.',
        detail: 'The Hey Mac website lists the phrases it understands.',
      },
    ],
  },
  {
    id: 'desktop',
    title: 'Get Help Inside the App You’re Using',
    summary: 'Ask on the spot, then take the bigger job to Codex.',
    steps: [
      {
        app: 'agentlication',
        title: 'Ask on the spot',
        example: '“Turn this list into a table.”',
        text: 'Agentlication brings an agent into apps built with Electron. Ask for help in the window where you’re already working.',
        detail: 'It uses your existing Claude or Codex subscription. What the agent can do depends on the app.',
      },
      {
        app: 'flow',
        title: 'Capture the harder problem',
        example: 'Highlighted error  +  screenshot',
        text: 'If the app shows an error, dictate what you were trying to do. Highlight the message and take a screenshot while you talk.',
        detail: 'Add the last thing you clicked and whether it happens every time.',
      },
      {
        app: 'codex',
        title: 'Take it to a project',
        example: '“Where does this error come from?”',
        text: 'Send it to the Codex chat for that project. The agent can search the code, try a fix and show you the result.',
        detail: 'If it’s someone else’s app, ask for a clear bug report that you can send them.',
      },
    ],
  },
  {
    id: 'share',
    title: 'Share a Release on Another Site',
    summary: 'Start from one post, approve the new version and check that it went up once.',
    steps: [
      {
        app: 'repost',
        title: 'Pick the post and the place',
        example: 'LinkedIn  →  Bluesky',
        text: 'Give the agent your original post and the site you want it on. Repost With Agent has examples for LinkedIn, X, Bluesky, Threads and Facebook.',
        detail: 'It works through a browser you’re already logged in to, using the agent you already have.',
      },
      {
        app: 'codex',
        title: 'Read the draft',
        example: '“Show me the draft first.”',
        text: 'Ask for the exact text, link and image before anything is posted. Open the release link yourself and make sure it works.',
        detail:
          'Sites have different length limits. If the draft was cut down, check that the main point survived.',
      },
      {
        app: 'repost',
        title: 'Check it went up once',
        example: 'Posted  →  Link  →  Done',
        text: 'Ask for a link to the new post and open it. If something went wrong, look at your profile before trying again so it doesn’t go up twice.',
        detail:
          'Keep the link with the original request. You’ll have it ready if someone asks where you shared it.',
      },
      {
        app: 'stats',
        title: 'Watch how it does',
        example: 'Post views  →  Desktop widget',
        text: 'Pick the view count on the page and keep it on your desktop. You can see how the post is doing without opening the site.',
        detail: 'Stats Widget from Website works with numbers on pages you’re logged in to.',
      },
    ],
  },
  {
    id: 'away',
    title: 'Catch Up From Your Phone',
    summary: 'Send a voice note, let the agent work and read one recap.',
    steps: [
      {
        app: 'gram',
        title: 'Send a voice note',
        example: '“Why did the build fail?”',
        text: 'Open the chat with your agent and record the question. AgentGram is an unofficial Telegram client made for agents, and you can use another Telegram app too.',
        detail: 'Say which project you mean at the start. The agent only has the recording to go on.',
      },
      {
        app: 'stt',
        title: 'Turn it into text',
        example: 'Voice note  →  Text',
        text: 'On the computer running Claude Code, the Telegram Voice Notes skill sends the recording to Deepgram and gets the words back.',
        detail: 'Names and file names are easy to mishear. Spell out anything that matters.',
      },
      {
        app: 'hook',
        title: 'Group the replies',
        example: '1 question  →  4 updates',
        text: 'The agent may send several updates while it works. Agent Summary Hook keeps the replies to one voice note together and each conversation separate.',
        detail:
          'This is a small library for building your own recap. The next step is one you can use as it is.',
      },
      {
        app: 'summary',
        title: 'Read one recap',
        example: '3 or more replies  +  5 quiet minutes',
        text: 'Assistant Burst Summary waits until the updates stop, then sends one message with what happened.',
        detail: 'It works with Claude Code and OpenClaw. The recap doesn’t set off another recap.',
      },
      {
        app: 'items',
        title: 'Finish it at your desk',
        example: '“Which version should I keep?”',
        text: 'If the recap ends with a question for you, bring it into the project chat. Outstanding Items keeps it there until you answer.',
        detail: 'Copy over the question and any link. The rest of the Telegram chat can stay where it is.',
      },
    ],
  },
  {
    id: 'sofa',
    title: 'Work From the Sofa',
    summary: 'Point and dictate with a wand while the lights show who’s talking.',
    steps: [
      {
        app: 'wand',
        title: 'Point and scroll',
        example: 'Mouse  ·  HUD  ·  Scroll  ·  Speech',
        text: 'Lean back and move the wand to point at the page. Its three buttons cover the mouse, an on-screen HUD, scrolling and speech to text.',
        detail:
          'The wand is a prototype. Try the simulation on its website first, then look at the hardware if you want to build one.',
      },
      {
        app: 'flow',
        title: 'Tap, talk, tap',
        example: '“Move this section up.”',
        text: 'Tap the speech button and say what you want changed. Tap it again and Agent Flow pastes your words into the chat.',
        detail: 'This needs a build of Agent Flow with wand support.',
      },
      {
        app: 'lights',
        title: 'See who’s talking',
        example: 'You  ·  Left lamp\nAgent  ·  Right lamp',
        text: 'On a Voice call, Lights Action can give your microphone and the agent their own Philips Hue lamps. You can tell when it’s answering while you look at something else.',
        detail: 'It’s made for music too, so the same lamps can follow a song when you’re finished.',
      },
      {
        app: 'hue',
        title: 'Dim everything else',
        example: '“Warm and low behind the desk.”',
        text: 'Tell an agent connected to AI HueBot what the room should feel like. Save it as a favourite when you like it.',
        detail: 'Rate the result and say what was off, so it can learn what you like.',
      },
    ],
  },
  {
    id: 'dinner',
    title: 'Make Dinner With What You’ve Got',
    summary: 'Plan both drawers, set the air fryer and remember what worked.',
    steps: [
      {
        app: 'cook',
        title: 'Start with your food',
        example: '“What can I make tonight?”',
        text: 'Say what’s in the kitchen or let your assistant check your recent grocery orders. Ask for a meal that uses up what needs eating first.',
        detail: 'Mention what you’ve already eaten. An order from last week can’t show what’s left.',
      },
      {
        app: 'cook',
        title: 'Plan each drawer',
        example: 'Chicken  +  chips  →  Ready together',
        text: 'The skill uses the packet directions to work out a time and temperature for each drawer, so everything finishes together.',
        detail:
          'Check that meat is cooked through before you eat. Thick pieces and full drawers can take longer.',
      },
      {
        app: 'codex',
        title: 'Set up the fryer',
        example: 'Plan  →  VeSync app  →  Your check',
        text: 'With the COSORI setup on the project page, Codex can enter the plan in the VeSync app through Computer Use. Load the drawers and check the settings before it starts.',
        detail: 'You can use the plan with any air fryer by setting the time and temperature yourself.',
      },
      {
        app: 'learn',
        title: 'Remember how it went',
        example: '“Two more minutes for the chips.”',
        text: 'Say what you’d change while you’re eating. Ask for it to be remembered with the food and the time you used.',
        detail: 'Name the brand and how much you cooked. A half-full drawer needs less time than a packed one.',
      },
    ],
  },
]
