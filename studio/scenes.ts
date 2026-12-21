// Each film is one continuous take. Cues come from the narration, positions come from the layout in
// demo.html and every frame is drawn from the clock alone.
import { clamp, follow, glide, present, ramp, settle, spring } from './storyboard.ts'
import type { Stage } from './screen.ts'

export type Scene =
  | 'press'
  | 'dictate'
  | 'edit'
  | 'check'
  | 'stage'
  | 'call'
  | 'highlight'
  | 'prompt'
  | 'reply'
  | 'clipped'
  | 'ask'
  | 'job'
  | 'compare'
  | 'step'
  | 'scroll'
  | 'mark'
  | 'staged'
export type Film = { poster: number; draw: (t: number) => void }

const wide = { x: 640, y: 360, zoom: 1 }

export function pose(
  el: HTMLElement,
  { x = 0, y = 0, scale = 1, alpha = 1 }: { x?: number; y?: number; scale?: number; alpha?: number },
) {
  el.style.transform = `translate(${x}px, ${y}px) scale(${scale})`
  el.style.opacity = String(alpha)
  el.style.visibility = alpha > 0.002 ? '' : 'hidden'
}
export function write(el: Element, words: string) {
  if (el.textContent !== words) el.textContent = words
}
const typed = (words: string, p: number) => words.slice(0, Math.round(words.length * clamp(p)))
const during = (t: number, from: number, seconds: number) => t >= from && t < from + seconds
const appear = (el: HTMLElement, p: number) => pose(el, { y: 14 * (1 - settle(p)), alpha: p })
const pop = (el: HTMLElement, p: number) => pose(el, { scale: 0.6 + 0.4 * spring(p), alpha: clamp(p * 3) })

function recorder(panel: HTMLElement) {
  const part = (name: string) => {
    const el = panel.querySelector<HTMLElement>(name)
    if (!el) throw Error('The recorder has no ' + name)
    return el
  }
  const lead = part('.lead'),
    picked = part('.picked'),
    rest = part('.rest')
  return {
    panel,
    sound: part('.wave'),
    say(first: string, selection: string, last: string) {
      write(lead, first)
      write(picked, selection)
      write(rest, last)
    },
  }
}

// The Source Control lists. The first `picks` files move up to Staged Changes together.
function sourceControl(editor: HTMLElement, picks: number) {
  const row = 48
  const files = Array.from(editor.querySelectorAll<HTMLElement>('.file')).filter((el) => el.offsetParent)
  const [stagedHead, changesHead] = Array.from(editor.querySelectorAll<HTMLElement>('.group'))
  const before = (i: number) => row * (2 + i)
  const after = (i: number) => (i < picks ? row * (1 + i) : row * (2 + i) + 12)
  return {
    files,
    before,
    after,
    draw(t: number, staged: number) {
      const moved = (i: number) => glide(ramp(t, staged + 0.07 * i, 0.5))
      const done = t >= staged + 0.35
      pose(stagedHead, {})
      pose(changesHead, { y: row + (row * picks + 12) * moved(0) })
      write(stagedHead.lastElementChild!, String(done ? picks : 0))
      write(changesHead.lastElementChild!, String(files.length - (done ? picks : 0)))
      for (const [i, file] of files.entries()) {
        pose(file, { y: before(i) + (after(i) - before(i)) * moved(i) })
        file.classList.toggle('done', done && i < picks)
        write(file.lastElementChild!, done && i < picks ? 'M' : '+')
      }
    },
  }
}

function overview(stage: Stage): Film {
  const { get, all, at, start, total, spot, camera, pointer, highlighter, wave } = stage
  const vague = 'Download',
    exact = 'Download for Apple Silicon'
  const browser = get('#browser'),
    cta = get('#browser .cta'),
    label = get('#browser .label'),
    guesses = all('.guess'),
    mouse = get('#mouse'),
    speechKey = get('#mouse .speech-key'),
    flow = recorder(get('#flow')),
    codex = get('#codex'),
    bubble = get('#codex .bubble'),
    search = get('#search'),
    diff = get('#diff'),
    oldLine = get('#diff .old'),
    newLine = get('#diff .new'),
    newCode = get('#diff .new span'),
    saved = get('#saved'),
    spare = get('#spare'),
    status = get('#spare em'),
    command = get('#spare .command span'),
    results = all('#spare .out'),
    passed = get('#spare .total'),
    parcel = get('#parcel'),
    phone = get('#phone'),
    shell = get('#phone .case'),
    phoneButton = get('#phone .cta'),
    touch = get('#touch'),
    editor = get('#editor'),
    files = sourceControl(editor, 1)

  write(get('#phone .label'), exact)
  write(get('#editor .typed'), 'Message')
  write(label, exact)
  const long = cta.offsetWidth + 1
  write(label, vague)
  const short = cta.offsetWidth + 1

  const corner = spot(cta, 1, 0),
    hover = spot(cta, 0.62, 0.62),
    from = spot(label, 0, 0.62),
    to = spot(label, 1, 0.62),
    panelAt = spot(flow.panel),
    bubbleAt = spot(bubble),
    tapAt = spot(phoneButton, 0.5, 0.55),
    lineAt = spot(get('#editor .add'), 0.5, 0.6),
    plus = spot(get('#editor .file u'))
  const drag = highlighter(label)

  const asked = at('press', 'Mac is'),
    reach = at('press', 'Press the'),
    pressed = at('press', 'top button') + 0.2,
    talking = at('press', 'start talking'),
    picked = at('dictate', 'the label'),
    said = at('dictate', 'Change this'),
    rest = at('dictate', 'to Download'),
    stopped = at('dictate', 'Agent Flow'),
    sent = at('dictate', 'both in'),
    found = at('edit', 'finds'),
    shown = at('edit', 'label in'),
    changed = at('edit', 'and changes'),
    checking = start('check'),
    running = at('check', 'runs your'),
    lifted = at('check', 'while you'),
    looked = at('check', 'check the'),
    tapped = at('check', 'your phone') + 0.2,
    reading = start('stage'),
    staging = at('stage', 'then stage') - 0.1,
    staged = at('stage', 'stage the') + 0.4
  const tested = (i: number) => running + 0.95 + i * 0.42

  return {
    // The label is selected and the whole request is written out.
    poster: stopped - 0.05,
    draw(t) {
      camera(t, wide, [
        [0.6, 1.1, { x: 430, y: 500, zoom: 1.5 }],
        [reach - 0.1, 0.8, wide],
        [picked - 0.55, 0.6, { x: 420, y: 520, zoom: 1.75 }],
        [said - 0.25, 0.65, wide],
        [found - 0.1, 0.8, { x: 655, y: 385, zoom: 1.06 }],
        [checking, 0.6, wide],
        [looked - 0.1, 0.8, { x: 970, y: 370, zoom: 1.45 }],
        [reading - 0.05, 0.7, wide],
        [reading + 0.7, 0.8, { x: 800, y: 310, zoom: 1.3 }],
        [staging, 0.6, { x: 335, y: 335, zoom: 1.7 }],
        [total - 0.95, 0.8, wide],
      ])
      const left = glide(ramp(t, checking + 0.1, 0.6)),
        finished = glide(ramp(t, reading - 0.1, 0.55))

      // The page and the two guesses behind its vague label
      const grown = glide(ramp(t, changed + 0.25, 0.45))
      pose(browser, { x: -1500 * left, y: 70 * (1 - settle(ramp(t, -0.3, 0.8))) })
      write(label, t < changed + 0.35 ? vague : exact)
      cta.style.width = short + (long - short) * grown + 'px'
      for (const [i, guess] of guesses.entries()) {
        const p = ramp(t, asked + i * 0.3, 0.35) * (1 - ramp(t, reach, 0.25))
        pose(guess, {
          x: corner.x + 46,
          y: corner.y - 16 + i * 62,
          scale: 0.6 + 0.4 * spring(p),
          alpha: clamp(p * 3),
        })
      }
      const x = follow(t, from.x - 14, [[picked, 0.8, to.x + 8]])
      drag(t >= picked && t < changed ? x : null)

      // One press starts Agent Flow
      const held = present(t, reach - 0.05, start('dictate'))
      pose(mouse, { y: 470 * (1 - held) })
      speechKey.classList.toggle('down', during(t, pressed, 0.42))
      const flight = glide(ramp(t, sent, 0.5)),
        opened = ramp(t, talking, 0.4)
      pose(flow.panel, {
        x: (bubbleAt.x - panelAt.x) * flight,
        y: (bubbleAt.y - panelAt.y) * flight,
        scale: (0.6 + 0.4 * spring(opened)) * (1 - 0.45 * flight),
        alpha: clamp(opened * 3) * (1 - ramp(t, sent + 0.33, 0.17)),
      })
      flow.panel.classList.toggle('done', t >= stopped)
      wave(flow.sound, t, t < stopped ? 1 : 0)
      flow.say(
        typed('Change this ', ramp(t, said, (rest - said) * 0.7)),
        t < rest - 0.12 ? '' : 'Selected Text: “' + vague + '”',
        typed(' to ' + exact + '.', ramp(t, rest, stopped - rest - 0.2)),
      )

      // Codex finds the old label and replaces it on the page
      pose(codex, { x: 700 * (1 - settle(ramp(t, sent - 0.1, 0.6))) - 1500 * left })
      appear(bubble, ramp(t, sent + 0.35, 0.2))
      appear(search, ramp(t, found, 0.2))
      appear(diff, ramp(t, shown, 0.25))
      oldLine.classList.toggle('cut', t >= changed)
      appear(newLine, ramp(t, changed, 0.15))
      write(newCode, typed('<a>' + exact + '</a>', ramp(t, changed + 0.05, 0.4)))
      appear(saved, ramp(t, changed + 0.65, 0.2))

      // The Fleet’s spare Mac and the phone
      pose(spare, { x: 1350 * (1 - settle(ramp(t, checking + 0.15, 0.7))), y: -840 * finished })
      const dropped = glide(ramp(t, running - 0.2, 0.65))
      pose(parcel, {
        x: 330,
        y: -120 + 420 * dropped,
        scale: 1 - 0.3 * ramp(t, running + 0.35, 0.25),
        alpha: 1 - ramp(t, running + 0.4, 0.2),
      })
      write(status, t < running + 0.5 || t >= tested(3) ? 'Free' : 'Testing')
      write(command, typed('npm test', ramp(t, running + 0.45, 0.35)))
      for (const [i, line] of results.entries()) appear(line, ramp(t, tested(i), 0.2))
      pop(passed, ramp(t, tested(3), 0.35))
      const raised = settle(ramp(t, lifted, 0.9)),
        angle = 62 * (1 - glide(ramp(t, lifted + 0.1, 1.15)))
      pose(phone, { y: 780 * (1 - raised) - 840 * finished })
      shell.style.transform = angle > 0.05 ? `rotateY(${angle}deg) rotateX(${angle * 0.14}deg)` : 'none'
      const touching = ramp(t, tapped - 0.25, 0.25)
      pose(touch, {
        ...tapAt,
        scale: 1.6 - 0.6 * settle(touching),
        alpha: touching * (1 - ramp(t, tapped + 0.4, 0.2)),
      })
      phoneButton.classList.toggle('pressed', during(t, tapped, 0.35))

      // The reviewed file moves to Staged Changes
      pose(editor, { y: 800 * (1 - settle(ramp(t, reading - 0.05, 0.7))) })
      files.draw(t, staged)
      files.files[0].classList.toggle('current', t >= reading)

      pointer(
        t,
        { x: 1010, y: 655 },
        [
          [0.2, 0.9, hover],
          [talking, 0.6, { x: from.x - 14, y: from.y }],
          [picked, 0.8, { x: to.x + 8, y: to.y }],
          [sent, 0.7, { x: 590, y: 680 }],
          [reading + 0.2, 0.7, lineAt],
          [staging, 0.6, { x: plus.x - 4, y: plus.y + files.before(0) }],
        ],
        [picked, staged],
        [[checking - 0.1, reading + 0.35]],
      )
    },
  }
}

function voice(stage: Stage): Film {
  const { get, all, at, start, spot, camera, pointer, highlighter, wave } = stage
  const oldStep = 'Configure the relevant permissions before proceeding.',
    newStep = 'Turn on Notifications so you see when the timer ends.'
  const shout = get('#shout'),
    words = all('#shout b'),
    loud = get('#loud'),
    heard = get('#heard'),
    heardWords = get('#heard span'),
    call = get('#call'),
    sound = get('#call .wave'),
    asked = get('#asked'),
    told = get('#told'),
    clock = get('#clock'),
    guide = get('#guide'),
    step = get('#guide .second'),
    sentence = get('#guide .second span'),
    flow = recorder(get('#flow')),
    codex = get('#codex'),
    bubble = get('#codex .bubble'),
    answer = all('#codex .answer > :not(.skim)'),
    headline = get('#codex .answer strong'),
    skim = get('#codex .skim'),
    sheet = get('#sheet'),
    passage = get('#passage'),
    thread = get<SVGPathElement>('#link'),
    tip = get<SVGPathElement>('#tip')

  const from = spot(sentence, 0, 0.62),
    to = spot(sentence, 1, 0.62),
    panelAt = spot(flow.panel),
    bubbleAt = spot(bubble),
    linkAt = spot(get('#codex .bubble u'), 0.6, 0.6)
  const drag = highlighter(sentence)
  // “this” points straight across the divider at the sentence it stands for.
  const origin = spot(sheet, 0, 0),
    word = spot(get('#sheet mark'), 1, 0.5),
    target = spot(get('#passage p'), 0, 0)
  const y = word.y - origin.y - 3,
    end = target.x - origin.x - 14
  thread.setAttribute('d', `M${word.x - origin.x + 5} ${y}H${end - 18}`)
  thread.style.strokeDasharray = '100'
  const rowAt = answer.map((row) => row.offsetTop + (row.offsetHeight - 50) / 2)

  const first = at('call', 'first phrase'),
    opening = at('call', 'to call'),
    talking = at('call', 'Talk it'),
    answered = at('call', 'hands-free'),
    second = at('call', 'second phrase'),
    shrink = second - 0.45,
    hung = at('call', 'hang up'),
    editing = start('highlight'),
    recording = at('highlight', 'start Agent'),
    picked = at('highlight', 'the sentence'),
    quoted = at('highlight', 'while you'),
    rest = at('highlight', 'say what'),
    arrived = start('prompt'),
    opened = at('prompt', 'in your chat'),
    joined = at('prompt', '“this” points'),
    replied = start('reply'),
    fresh = at('reply', 'puts the new'),
    underlined = at('reply', 'underlines'),
    checks = at('reply', 'with the checks'),
    skimming = at('reply', 'skim it'),
    leaving = at('reply', 'keep going')
  const answerAt = [fresh, fresh + 0.2, checks, checks + 0.35, checks + 0.7]

  return {
    // Both words of the first phrase are lit and Hey Mac has recognised it.
    poster: opening - 0.08,
    draw(t) {
      camera(t, wide, [
        [first - 0.2, 0.9, { x: 640, y: 390, zoom: 1.05 }],
        [opening, 0.6, wide],
        [picked - 0.5, 0.6, { x: 560, y: 335, zoom: 1.27 }],
        [quoted, 0.7, wide],
        [opened + 0.3, 0.9, { x: 640, y: 440, zoom: 1.14 }],
        [replied - 0.05, 0.7, wide],
        [checks - 0.2, 0.9, { x: 570, y: 440, zoom: 1.15 }],
        [leaving - 0.1, 0.7, wide],
      ])

      // Two phrases fill the frame. The narration never says them, so playback can’t set off a real Mac.
      const closing = t >= shrink,
        phrase = closing ? second : first
      write(words[0], closing ? 'Bye' : 'Hello')
      for (const [i, el] of words.entries()) {
        const lit = phrase + i * 0.34
        el.classList.toggle('said', t >= lit)
        el.style.transform = `scale(${t < lit ? 1 : 1.16 - 0.16 * settle(ramp(t, lit, 0.35))})`
      }
      if (closing)
        pose(shout, {
          y: 250 + 200 * (1 - settle(ramp(t, shrink, 0.5))),
          alpha: 1 - ramp(t, editing - 0.25, 0.2),
        })
      else pose(shout, { y: -70 * glide(ramp(t, opening, 0.35)), alpha: 1 - ramp(t, opening, 0.3) })
      pose(loud, { alpha: 1 - ramp(t, opening, 0.25) })
      wave(loud, t, during(t, first, 1) ? 1 : 0.06)
      const known = closing
        ? ramp(t, second + 0.65, 0.35) * (1 - ramp(t, editing - 0.25, 0.2))
        : ramp(t, first + 0.75, 0.35) * (1 - ramp(t, talking - 0.1, 0.25))
      write(heardWords, closing ? 'Bye Chat' : 'Hello Chat')
      pose(heard, { y: closing ? 46 : 0, scale: 0.7 + 0.3 * spring(known), alpha: clamp(known * 3) })

      // The call
      const rung = ramp(t, opening, 0.5),
        small = glide(ramp(t, shrink, 0.5)),
        ended = glide(ramp(t, hung + 0.1, 0.35))
      pose(call, {
        y: -136 * small,
        scale: (0.4 + 0.6 * spring(rung)) * (1 - 0.45 * small) * (1 - 0.6 * ended),
        alpha: clamp(rung * 3) * (1 - ended),
      })
      write(clock, '0:0' + Math.floor(Math.max(0, Math.min(t, hung) - opening)))
      sound.classList.toggle('reply', t >= answered)
      wave(sound, t, t >= talking && t < shrink ? 1 : 0.05)
      write(
        asked,
        typed('Where do people get stuck in the setup guide?', ramp(t, talking, answered - talking - 0.1)),
      )
      write(told, typed('Step two. It never says which permission to turn on.', ramp(t, answered, 0.95)))

      // A sentence in the guide gets selected during a dictation
      pose(guide, {
        x: -1450 * glide(ramp(t, arrived - 0.05, 0.55)) * (1 - settle(ramp(t, leaving, 0.7))),
        y: 740 * (1 - settle(ramp(t, editing - 0.1, 0.6))),
      })
      const x = follow(t, from.x - 14, [[picked, 1.15, to.x + 8]])
      drag(t >= picked && t < arrived + 0.3 ? x : null)
      write(sentence, t < arrived + 0.8 ? oldStep : newStep)
      step.classList.toggle('fresh', t >= arrived + 0.8)
      const shown = ramp(t, recording, 0.4),
        flight = glide(ramp(t, arrived, 0.5))
      pose(flow.panel, {
        x: (bubbleAt.x - panelAt.x) * flight,
        y: (bubbleAt.y - panelAt.y) * flight,
        scale: (0.6 + 0.4 * spring(shown)) * (1 - 0.45 * flight),
        alpha: clamp(shown * 3) * (1 - ramp(t, arrived + 0.33, 0.17)),
      })
      flow.panel.classList.toggle('done', t >= arrived - 0.15)
      wave(flow.sound, t, t < arrived - 0.15 ? 1 : 0)
      flow.say(
        typed('Make this ', ramp(t, quoted, 0.4)),
        t < quoted + 0.5 ? '' : 'Selected Text: “Configure the relevant…”',
        typed(' say what to turn on and why.', ramp(t, rest, arrived - rest - 0.4)),
      )

      // The prompt, opened in full
      pose(codex, {
        x: 1450 * (1 - settle(ramp(t, arrived - 0.05, 0.6)) + glide(ramp(t, leaving, 0.6))),
      })
      appear(bubble, ramp(t, arrived + 0.35, 0.2))
      const unfolded = ramp(t, opened + 0.12, 0.4),
        folded = glide(ramp(t, replied - 0.1, 0.35))
      pose(sheet, {
        scale: (0.3 + 0.7 * spring(unfolded)) * (1 - 0.5 * folded),
        alpha: clamp(unfolded * 3) * (1 - folded),
      })
      const linked = glide(ramp(t, joined, 0.55))
      thread.style.strokeDashoffset = String(100 * (1 - linked))
      thread.style.opacity = linked > 0 ? '1' : '0'
      tip.setAttribute('transform', `translate(${end} ${y}) scale(${ramp(t, joined + 0.38, 0.17)})`)
      passage.classList.toggle('linked', t >= joined + 0.45)

      // The reply, read from the top
      for (const [i, row] of answer.entries()) appear(row, ramp(t, answerAt[i], 0.22))
      headline.style.setProperty('--drawn', 100 * glide(ramp(t, underlined, 0.55)) + '%')
      pose(skim, {
        y: follow(
          t,
          rowAt[0],
          rowAt.slice(1).map((to, i) => [skimming + 0.05 + i * 0.19, 0.16, to] as const),
        ),
        alpha: ramp(t, skimming - 0.15, 0.15),
      })

      pointer(
        t,
        { x: 1000, y: 690 },
        [
          [editing + 0.25, 0.8, { x: from.x - 14, y: from.y }],
          [picked, 1.15, { x: to.x + 8, y: to.y }],
          [quoted + 0.3, 0.6, { x: 1130, y: 430 }],
          [arrived + 0.35, Math.max(0.3, opened - arrived - 0.45), linkAt],
          [opened + 0.6, 0.7, { x: 1170, y: 660 }],
        ],
        [picked, opened],
        [
          [-1, editing + 0.3],
          [arrived - 0.15, arrived + 0.4],
          [opened + 1.2, Infinity],
        ],
      )
    },
  }
}

function machines(stage: Stage): Film {
  const { get, all, at, start, total, spot, camera, pointer } = stage
  const ask = 'Does the menu fit on the other Mac?'
  const composer = get('#here .typed'),
    sendQuestion = get('#here .send'),
    sentQuestion = get('#sent'),
    reply = get('#reply'),
    fix = get('#fix'),
    fixedLine = get('#fix .new'),
    fixedCode = get('#fix .new span'),
    there = get('#there'),
    finder = get('#finder'),
    question = get('#question'),
    finding = get('#finding'),
    status = get('#status'),
    meter = get('#runner .meter i'),
    runner = get('#runner'),
    parcels = [get('.file-one'), get('.file-two')],
    seen = get('#seen'),
    passed = get('#passed'),
    proofs = all('#verdict .proof'),
    decision = get('#verdict .typed'),
    sendDecision = get('#verdict .send')

  const topLeft = spot(get('#there .display'), 0, 0),
    bottomRight = spot(get('#there .display'), 1, 1),
    quit = spot(get('#there .menu li:last-child'), 0, 0),
    proofAt = proofs.map((proof) => spot(proof, 0.5, 0.55)),
    sendAt = spot(sendDecision, 0.55, 0.6)

  const cut = at('clipped', 'cut off'),
    begin = at('clipped', 'Start in'),
    typing = at('clipped', 'that already'),
    asked = start('ask') + 0.1,
    sends = at('ask', 'sends your'),
    checks = at('ask', 'checks that'),
    replies = at('ask', 'replies with'),
    ready = at('job', 'the fix'),
    fleet = at('job', 'The Fleet'),
    files = at('job', 'the changed'),
    runs = at('job', 'runs the'),
    back = at('job', 'brings back'),
    screenCheck = at('compare', 'screen check'),
    testRun = at('compare', 'test run'),
    look = at('compare', 'Look at'),
    decide = at('compare', 'decide'),
    keep = at('compare', 'whether'),
    confirmed = total - 0.75
  const chat = { x: 300, y: 375, zoom: 1.75 },
    verdict = { x: 750, y: -500, zoom: 1.04 }

  return {
    // The two results sit side by side in one chat.
    poster: testRun + 0.5,
    draw(t) {
      camera(t, { x: 1180, y: 392, zoom: 1.6 }, [
        [cut - 0.15, 0.8, { x: 1290, y: 440, zoom: 2.25 }],
        [begin - 0.05, 0.9, chat],
        [sends - 0.05, 0.8, { x: 730, y: 372, zoom: 0.84 }],
        [checks - 0.2, 0.8, { x: 1180, y: 385, zoom: 1.7 }],
        [replies + 0.2, 0.95, chat],
        [fleet - 0.1, 0.95, { x: 760, y: 1235, zoom: 0.86 }],
        [runs - 0.1, 0.8, { x: 740, y: 1240, zoom: 1.25 }],
        [back + 0.1, 1.2, verdict],
        [look, 0.55, { x: 480, y: -490, zoom: 1.5 }],
        [look + 0.65, 0.55, { x: 1020, y: -490, zoom: 1.5 }],
        [decide, 0.7, verdict],
      ])

      // Ask from the chat that has the code
      write(composer, t < asked ? typed(ask, ramp(t, typing, 1.2)) : '')
      sendQuestion.classList.toggle('pressed', during(t, asked - 0.1, 0.3))
      appear(sentQuestion, ramp(t, asked, 0.2))

      // Agent Bridge carries the question over and the finding back
      const over = glide(ramp(t, sends + 0.2, 1.3))
      pose(question, {
        x: 90 + 860 * over,
        y: 300 - 80 * Math.sin(Math.PI * over),
        alpha: ramp(t, sends, 0.2) * (1 - ramp(t, sends + 1.55, 0.2)),
      })
      const aim = glide(ramp(t, checks + 0.15, 0.85))
      const near = { x: quit.x - 18, y: quit.y - 92 }
      const corner = { x: topLeft.x + (near.x - topLeft.x) * aim, y: topLeft.y + (near.y - topLeft.y) * aim }
      pose(finder, { ...corner, alpha: ramp(t, checks - 0.1, 0.2) * (1 - ramp(t, replies + 0.35, 0.2)) })
      finder.style.width = bottomRight.x + 4 - corner.x + 'px'
      finder.style.height = bottomRight.y + 4 - corner.y + 'px'
      const home = glide(ramp(t, replies + 0.25, 0.95))
      pose(finding, {
        x: 950 - 880 * home,
        y: 300 + 100 * home,
        alpha: ramp(t, replies - 0.1, 0.2) * (1 - ramp(t, replies + 1.15, 0.15)),
      })
      appear(reply, ramp(t, replies + 1.15, 0.2))

      // The fix tightens the menu on the other screen
      appear(fix, ramp(t, ready, 0.2))
      appear(fixedLine, ramp(t, ready + 0.3, 0.15))
      write(fixedCode, typed('li { height: 48px }', ramp(t, ready + 0.35, 0.45)))
      there.style.setProperty('--row', 62 - 14 * glide(ramp(t, ready + 0.8, 0.5)) + 'px')

      // The Fleet drops the files into the free Mac and works through the tests
      for (const [i, parcel] of parcels.entries()) {
        const from = files - 0.25 + i * 0.18,
          p = glide(ramp(t, from, 0.75))
        pose(parcel, {
          x: i ? 800 - 150 * p : 430 + 170 * p,
          y: 860 + 340 * p,
          scale: 1.25 - 0.6 * p,
          alpha: ramp(t, fleet + 0.35, 0.2) * (1 - ramp(t, from + 0.6, 0.15)),
        })
      }
      const tested = glide(ramp(t, runs, back - runs))
      const landed = ramp(t, files + 0.5, 0.35)
      pose(runner, { y: 16 * Math.sin(Math.PI * landed) })
      write(
        status,
        t < files + 0.6 ? 'Free' : t < runs ? '2 files in' : 'Test ' + Math.round(24 * tested) + ' of 24',
      )
      meter.style.transform = `scaleX(${tested})`

      // Both results fly up to the chat
      const carry = (block: HTMLElement, i: number, x: number, y: number, from: number, seconds: number) => {
        const p = glide(ramp(t, from, seconds))
        pose(block, {
          x: x + (proofAt[i].x - 205 - x) * p,
          y: y + (proofAt[i].y - 40 - y) * p,
          alpha: ramp(t, from - 0.1, 0.12) * (1 - ramp(t, from + seconds, 0.18)),
        })
        appear(proofs[i], ramp(t, from + seconds, 0.22))
      }
      carry(passed, 1, 535, 1070, back + 0.1, 1.2)
      carry(seen, 0, 1010, 330, back + 0.45, 0.95)

      // Read both, then answer
      proofs[0].classList.toggle('looked', during(t, screenCheck, 0.7) || during(t, look, 0.75))
      proofs[1].classList.toggle(
        'looked',
        during(t, testRun, 0.8) || during(t, look + 0.75, decide - look - 0.65),
      )
      write(decision, typed('Keep the fix.', ramp(t, keep, 0.7)))
      sendDecision.classList.toggle('pressed', t >= confirmed)
      pointer(
        t,
        { x: 760, y: -140 },
        [
          [look - 0.4, 0.8, { x: proofAt[0].x + 40, y: proofAt[0].y + 60 }],
          [look + 0.65, 0.55, { x: proofAt[1].x + 70, y: proofAt[1].y + 70 }],
          [decide + 0.1, 0.8, sendAt],
        ],
        [confirmed],
        [[-1, start('compare') + 0.2]],
      )
    },
  }
}

function review(stage: Stage): Film {
  const { get, all, at, start, total, spot, camera, pointer } = stage
  const editor = get('#editor'),
    code = get('#editor .code'),
    sections = all('#editor .code section'),
    message = get('#editor .typed'),
    left = get('#left'),
    right = get('#right'),
    wheels = all('.lid i:nth-child(3)'),
    [leftFive, leftEight] = [get('#left [data-key="5"]'), get('#left [data-key="8"]')],
    [rightFive, rightEight] = [get('#right [data-key="5"]'), get('#right [data-key="8"]')],
    files = sourceControl(editor, 2)

  const change = sections.map((section) => section.offsetTop),
    name = spot(get('#editor .file span'), 0.5, 0.65),
    commit = spot(get('#editor .commit'), 0.6, 0.65)

  const eight = at('step', 'button eight') + 0.35,
    five = at('step', 'five takes') + 0.1,
    both = at('step', 'Both mice'),
    same = at('step', 'same numbers'),
    hold = at('scroll', 'the button'),
    roll = at('scroll', 'scroll to'),
    every = at('scroll', 'every edit'),
    shows = at('scroll', 'Better Git'),
    around = at('scroll', 'with the code'),
    first = at('mark', 'the files') + 0.2,
    second = at('mark', 'belong') + 0.35,
    release = at('mark', 'let go'),
    staged = at('mark', 'files are') + 0.15,
    out = at('mark', 'you only'),
    list = start('staged'),
    label = at('staged', 'The label'),
    colour = at('staged', 'the colour'),
    ending = total - 1.05

  return {
    // The held button, the scrolled diff and its file are all in view.
    poster: every - 0.1,
    draw(t) {
      camera(t, wide, [
        [eight - 0.75, 0.7, { x: 850, y: 435, zoom: 1.28 }],
        [both - 0.1, 0.7, wide],
        [hold - 0.2, 0.7, { x: 850, y: 435, zoom: 1.28 }],
        [around - 0.1, 0.8, { x: 810, y: 350, zoom: 1.5 }],
        [first - 0.6, 0.7, { x: 480, y: 450, zoom: 1.5 }],
        [list - 0.05, 0.8, { x: 345, y: 345, zoom: 1.75 }],
        [ending, 0.8, wide],
      ])
      pose(editor, { y: 60 * (1 - settle(ramp(t, -0.3, 0.8))) })

      // The buttons and the wheel move through three real scroll positions
      const top = follow(t, change[0], [
        [eight + 0.08, 0.45, change[1]],
        [five + 0.08, 0.45, change[0]],
        [roll, 0.85, change[1]],
        [every, 0.75, change[2]],
        [shows + 0.2, 0.85, change[1]],
        [first - 0.55, 0.45, change[0]],
        [second - 0.5, 0.4, change[1]],
      ])
      code.scrollTop = top
      code.classList.toggle('lit', t >= around)
      for (const wheel of wheels) wheel.style.setProperty('--roll', top * 0.6 + 'px')
      const held = t >= hold && t < release,
        together = during(t, same, 0.5)
      rightEight.classList.toggle('down', during(t, eight, 0.4) || together || held)
      rightFive.classList.toggle('down', during(t, five, 0.4) || together)
      leftEight.classList.toggle('down', together)
      leftFive.classList.toggle('down', together)
      pose(left, { x: -620 * (1 - present(t, both - 0.1, start('scroll') - 0.05)) })
      pose(right, {
        x: -300 * glide(ramp(t, first - 0.6, 0.7)),
        y: 330 * (1 - present(t, -0.1, list - 0.1)),
      })

      // Two related files are marked, then staged when the button comes up
      files.draw(t, staged)
      const marked = [first, second, Infinity]
      const viewing = change.findLastIndex((y) => top >= y - 260)
      for (const [i, file] of files.files.entries()) {
        file.classList.toggle('marked', t >= marked[i])
        file.classList.toggle('current', t < release && i === viewing)
        file.classList.toggle(
          'held',
          i === 2 && (during(t, out, list - out) || during(t, colour, ending - colour)),
        )
      }
      write(message, typed('Say which Mac it supports', ramp(t, label, 1.1)))
      const listed = (i: number) => ({ x: name.x + 100, y: name.y + files.after(i) })
      pointer(
        t,
        { x: 560, y: 520 },
        [
          [list + 0.1, 0.5, listed(0)],
          [list + 0.85, 0.4, listed(1)],
          [colour - 0.1, 0.6, listed(2)],
          [ending - 0.05, 0.7, commit],
        ],
        [],
        [[-1, list + 0.2]],
      )
    },
  }
}

export const films: Record<string, (stage: Stage) => Film> = { overview, voice, machines, review }
