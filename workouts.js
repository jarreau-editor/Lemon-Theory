/* Lemon Theory weekly workouts. This is the only file that changes each week.
   Add a new week to the top of LTWeeks; older weeks stay as the archive.

   Class fields: id, title, format ('2G', '3G', 'Floor', 'Tornado', 'Benchmark'...),
   type ('ESP', 'Strength', 'Endurance', 'Power'), weight (default floor weight
   guidance: 'heavy', 'lightMedium', 'mediumFast', 'bodyweight'), source (where the
   structure came from), blocks.

   Block types:
   cardio  { section, station: 'row'|'tread', steps: [{ sec, effort, cue?, incline? }] }
           effort: 'easy' | 'base' | 'push' | 'allout' | 'recover'
   floor   { section, label, sec, format, rounds?, bonus?, weight?, items: [{ ex, reps, unit? } | { cardio: 'row', reps, effort }] }
   timed   { section, label, weight?, rounds?, items: [{ ex, sec, note? }] }  each item gets its own timer
   rest    { sec, label? }   water break; shows a preview of the next block
   change  { sec, to: 'tread'|'row'|'floor' }   station change
   finish  { sec }   "That's it" screen straight after the last effort: walk it out, wipe down, quote.
   Rule: the last item of a finisher is always an effort, never a rest. */
(function (root) {
  const tread = (sec, effort, extra) => Object.assign({ sec, effort }, extra || {});
  const classicTread = [tread(90, 'base'), tread(60, 'push'), tread(60, 'base'), tread(45, 'push'), tread(15, 'allout'), tread(30, 'recover')];

  const weeks = [
    {
      weekOf: '2026-12-21',
      note: 'First week in the new app. An ESP class from a community-rated template, a floor strength class from your class screens, and the original Hybrid 2G.',
      classes: [
        {
          id: '2026-W52-esp-2g', title: 'ESP', format: '2G', type: 'ESP', weight: 'mediumFast',
          summary: 'Endurance, strength, then power on the floor with rower work. Tread block finishes with hills and all-outs.',
          source: 'Floor blocks adapted from a member-shared Orange Hybrid 2G ESP post (Reddit, Dec 2026). Tread block is a Lemon Theory original.',
          blocks: [
            { type: 'cardio', section: 'Warm-up', station: 'row', steps: [
              { sec: 180, effort: 'easy', cue: 'Welcome to Lemon Theory. ESP today: endurance, strength, then power. Start easy on the rower.' },
              { sec: 120, effort: 'base', cue: 'Build to your base pace. Smooth strokes, legs first.' }] },
            { type: 'floor', section: 'Floor Block 1', label: 'Endurance', sec: 435, format: 'Repeat until time is called', weight: 'lightMedium', items: [
              { ex: 'lungeCurlSquat', reps: '8', unit: 'total' },
              { cardio: 'row', reps: '200m', effort: 'base' }] },
            { type: 'rest', sec: 90 },
            { type: 'floor', section: 'Floor Block 2', label: 'Strength', sec: 390, format: 'Repeat until time is called', weight: 'heavy', items: [
              { ex: 'splitRow', reps: '8', unit: 'each' },
              { ex: 'shoulderPress', reps: '8' },
              { ex: 'plankSuperhero', reps: '12', unit: 'total' }] },
            { type: 'rest', sec: 90 },
            { type: 'timed', section: 'Floor Block 3', label: 'Power', weight: 'mediumFast', items: [
              { ex: 'pushup', sec: 15 }, { ex: 'plankPop', sec: 45 }, { ex: 'slsaDeadlift', sec: 60, note: 'Left side' },
              { ex: 'pushup', sec: 15 }, { ex: 'plankPop', sec: 45 }, { ex: 'slsaDeadlift', sec: 60, note: 'Right side' },
              { ex: 'pushup', sec: 15 }, { ex: 'plankPop', sec: 45 }, { ex: 'slsaDeadlift', sec: 60, note: '30 seconds each side' },
              { ex: 'burpee', sec: 45, note: 'Block finisher' }] },
            { type: 'change', sec: 120, to: 'tread' },
            { type: 'cardio', section: 'Tread Block', label: 'Endurance', station: 'tread', steps: [
              tread(120, 'base', { cue: 'Endurance first. Settle into your base pace.' }), tread(120, 'push'), tread(60, 'base'), tread(60, 'push'), tread(60, 'recover')] },
            { type: 'cardio', section: 'Tread Block', label: 'Strength hills', station: 'tread', steps: [
              tread(60, 'push', { incline: 6, cue: 'Hill one. Incline to six. Same push pace.' }), tread(60, 'base', { incline: 1 }),
              tread(60, 'push', { incline: 8, cue: 'Hill two. Incline to eight.' }), tread(60, 'base', { incline: 1 }),
              tread(60, 'push', { incline: 10, cue: 'Last hill. Incline to ten. Short strong steps.' }), tread(120, 'recover', { incline: 1, cue: 'Hills done. Incline back down and recover.' })] },
            { type: 'cardio', section: 'Tread Block', label: 'Power', station: 'tread', steps: [
              tread(30, 'allout'), tread(30, 'base'), tread(30, 'allout'), tread(30, 'base'), tread(30, 'allout'), tread(30, 'base'),
              tread(30, 'allout'), tread(30, 'base'), tread(30, 'allout', { final: true })] },
            { type: 'finish', sec: 60 },
            { type: 'timed', section: 'Cooldown', items: [
              { ex: 'calfStretch', sec: 60 }, { ex: 'hipFlexor', sec: 60 }, { ex: 'hamstring', sec: 60 }, { ex: 'chestOpen', sec: 60 }, { ex: 'childsPose', sec: 60 }] }
          ]
        },
        {
          id: '2026-W52-strength-50', title: 'Strength 50', format: 'Floor', type: 'Strength', weight: 'heavy',
          summary: 'Floor only. Five strength blocks of 10, 8, 6 reps, then a finisher and a flexibility block.',
          source: 'Structure from the class screens you shared (white floor block screens). Cues are Lemon Theory originals.',
          blocks: [
            { type: 'floor', section: 'Warm-up', label: 'Dynamic warm-up', sec: 420, format: 'Repeat until time is called', weight: 'bodyweight', items: [
              { ex: 'hipRotation', reps: '5', unit: 'each' }, { ex: 'bearLift', reps: '10', unit: 'total' },
              { ex: 'squatKnee', reps: '10', unit: 'total' }, { ex: 'powerSkip', reps: '10', unit: 'total' }] },
            { type: 'rest', sec: 60 },
            { type: 'floor', section: 'Floor Block 1', label: 'Work and rest', sec: 420, format: 'Complete 3 rounds', rounds: 3, bonus: 'Bonus: repeat at 6 reps until time is called', items: [
              { ex: 'singleDbSquat', reps: '10/8/6' }, { ex: 'saSplitDeadlift', reps: '10/8/6', unit: 'each' }] },
            { type: 'rest', sec: 60 },
            { type: 'floor', section: 'Floor Block 2', label: 'Work and rest', sec: 420, format: 'Complete 3 rounds', rounds: 3, bonus: 'Bonus: repeat at 6 reps until time is called', items: [
              { ex: 'closeGripPress', reps: '10/8/6' }, { ex: 'curl', reps: '10/8/6', unit: 'each' }] },
            { type: 'rest', sec: 60 },
            { type: 'floor', section: 'Floor Block 3', label: 'Work and rest', sec: 420, format: 'Complete 3 rounds', rounds: 3, bonus: 'Bonus: repeat at 6 reps until time is called', items: [
              { ex: 'lateralLunge', reps: '10/8/6', unit: 'each' }, { ex: 'goodMorning', reps: '10/8/6' }] },
            { type: 'rest', sec: 60 },
            { type: 'floor', section: 'Floor Block 4', label: 'Work and rest', sec: 420, format: 'Complete 3 rounds', rounds: 3, bonus: 'Bonus: repeat at 6 reps until time is called', items: [
              { ex: 'highRow', reps: '10/8/6' }, { ex: 'tricep', reps: '10/8/6', unit: 'each' }] },
            { type: 'rest', sec: 60 },
            { type: 'floor', section: 'Floor Block 5', label: 'Core circuit', sec: 270, format: 'Complete 3 rounds', rounds: 3, bonus: 'Bonus: boat hold until the finisher', weight: 'bodyweight', items: [
              { ex: 'sitUp', reps: '10/8/6' }, { ex: 'bridge', reps: '10/8/6' }, { ex: 'boatHold', reps: 'Hold' }] },
            { type: 'timed', section: 'Finisher', label: 'Final effort', weight: 'bodyweight', items: [{ ex: 'kneeTuck', sec: 60 }] },
            { type: 'finish', sec: 60 },
            { type: 'timed', section: 'Cooldown', label: 'Flexibility', items: [
              { ex: 'rotShift', sec: 30 }, { ex: 'kneelReach', sec: 60, note: '30 seconds each side' },
              { ex: 'childsPose', sec: 60, note: '30 seconds each side' }, { ex: 'sitReach', sec: 30 }] }
          ]
        },
        {
          id: 'classic-hybrid-2g', title: 'Hybrid 2G', format: '2G', type: 'Classic', weight: 'heavy',
          summary: 'The original Lemon Theory class: three floor pairs, three tread blocks, and a tread finisher.',
          source: 'The original Lemon Theory workout from the ChatGPT version, finishing on the tread with an all-out and a finish screen.',
          blocks: [
            { type: 'cardio', section: 'Warm-up', station: 'row', steps: [{ sec: 240, effort: 'easy', cue: 'Welcome to Lemon Theory. Today is strength, then short cardio pushes. Take the first few minutes easy.' }] },
            { type: 'floor', section: 'Floor Block 1', label: 'Strength A', sec: 300, format: 'Alternate both moves', items: [{ ex: 'squat', reps: '6–8' }, { ex: 'rdl', reps: '6–8' }] },
            { type: 'rest', sec: 90 },
            { type: 'floor', section: 'Floor Block 2', label: 'Strength B', sec: 300, format: 'Alternate both moves', items: [{ ex: 'press', reps: '8' }, { ex: 'row', reps: '8', unit: 'each' }] },
            { type: 'rest', sec: 90 },
            { type: 'floor', section: 'Floor Block 3', label: 'Strength C', sec: 300, format: 'Alternate both moves', weight: 'bodyweight', items: [{ ex: 'reverseLunge', reps: '6', unit: 'each' }, { ex: 'deadBug', reps: '6', unit: 'each' }] },
            { type: 'rest', sec: 120, label: 'Rack your weights and grab water' },
            { type: 'change', sec: 120, to: 'tread' },
            { type: 'cardio', section: 'Tread Block', label: 'Block A', station: 'tread', steps: classicTread.concat([tread(90, 'recover')]) },
            { type: 'cardio', section: 'Tread Block', label: 'Block B', station: 'tread', steps: classicTread.concat([tread(90, 'recover')]) },
            { type: 'cardio', section: 'Tread Block', label: 'Block C', station: 'tread', steps: classicTread },
            { type: 'cardio', section: 'Finisher', label: 'Final effort', station: 'tread', steps: [
              tread(60, 'base', { cue: 'Last block. Finish on the tread. Base pace first.' }), tread(60, 'push'), tread(30, 'base'), tread(30, 'allout'), tread(30, 'base'), tread(30, 'push'),
              tread(30, 'allout', { final: true, cue: 'Final all out. Everything you have left.' })] },
            { type: 'finish', sec: 60 },
            { type: 'timed', section: 'Cooldown', items: [
              { ex: 'march', sec: 120, note: 'Easy breathing' },
              { ex: 'calfStretch', sec: 60 }, { ex: 'hipFlexor', sec: 50 }, { ex: 'hamstring', sec: 50 }, { ex: 'chestOpen', sec: 50 }] }
          ]
        }
      ]
    }
  ];
  if (typeof module !== 'undefined' && module.exports) module.exports = weeks;
  else root.LTWeeks = weeks;
})(typeof window !== 'undefined' ? window : globalThis);
