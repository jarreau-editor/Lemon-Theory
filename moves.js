/* Lemon Theory movement library.
   Each move: label, frames [{p: pose, d: ms to next frame, hold: ms pause}],
   anchor (which point stays planted), at (where that point sits),
   props (equipment drawn), view ('side' default or 'front').
   Pose fields are explained at the top of figure.js. */
(function (root) {
  const G = 138; // floor line for planted feet
  const stand = { lean: 2, sN: 3, eN: 8, sF: -3, eF: 8 };
  const M = {};
  const def = (id, m) => { M[id] = Object.assign({ label: id }, m); };

  // ---------- Lower body ----------
  def('gobletSquat', { label: 'Goblet squat', props: ['gob'], frames: [
    { p: { lean: 6, sN: 16, eN: 138, sF: 12, eF: 140 }, d: 900, hold: 250 },
    { p: { lean: 38, hN: 84, kN: 114, hF: 81, kF: 111, sN: 30, eN: 128, sF: 26, eF: 130, head: -8 }, d: 1000, hold: 200 }] });
  def('bodySquat', { label: 'Bodyweight squat', frames: [
    { p: { lean: 4, sN: 8, eN: 20, sF: 6, eF: 20 }, d: 850, hold: 200 },
    { p: { lean: 34, hN: 84, kN: 112, hF: 81, kF: 110, sN: 82, eN: 6, sF: 80, eF: 6, head: -10 }, d: 950, hold: 150 }] });
  def('rdl', { label: 'Romanian deadlift', props: ['db2'], frames: [
    { p: { lean: 3, sN: 2, eN: 0, sF: -2, eF: 0 }, d: 1100, hold: 200 },
    { p: { lean: 74, hN: 14, kN: 20, hF: 12, kF: 18, sN: 2, eN: 0, sF: -1, eF: 0, head: 12 }, d: 1100, hold: 150 }] });
  def('reverseLunge', { label: 'Reverse lunge', anchor: 'ankleF', at: [110, G], frames: [
    { p: { lean: 3, sN: 6, eN: 15, sF: -6, eF: 15 }, d: 900, hold: 200 },
    { p: { lean: 6, hF: 76, kF: 86, hN: -16, kN: 98, aN: -10, sN: 8, eN: 20, sF: -8, eF: 20 }, d: 900, hold: 200 }] });

  // ---------- Push ----------
  def('pushup', { label: 'Push-up', anchor: 'handN', at: [140, G], props: ['mat'], frames: [
    { p: { lean: 66, hN: -66, hF: -66, aN: -34, aF: -34, sN: 2, eN: 0, sF: 0, eF: 0, head: 6 }, d: 800, hold: 150 },
    { p: { lean: 76, hN: -76, hF: -76, aN: -26, aF: -26, sN: -70, eN: 90, sF: -72, eF: 92, head: 6 }, d: 800, hold: 100 }] });

  // ---------- Cardio ----------
  const rowChain = j => `<path d="M160 116L${(j.haN[0] + j.haF[0]) / 2} ${(j.haN[1] + j.haF[1]) / 2}" stroke="#cfd6d2" stroke-width="1.6"/><rect x="${j.hip[0] - 12}" y="${j.hip[1] + 4}" width="24" height="6" rx="2" fill="#a9b8b1"/>`;
  def('row', { label: 'Rower', anchor: 'ankleN', at: [138, 122], props: ['rower'], overlay: rowChain, frames: [
    { p: { lean: 28, hN: 140, kN: 100, hF: 138, kF: 98, sN: 84, eN: 0, sF: 82, eF: 0, head: -10 }, d: 750 },
    { p: { lean: -22, hN: 96, kN: 8, hF: 95, kF: 8, sN: -18, eN: 112, sF: -20, eF: 112, head: 8 }, d: 1500 }] });
  def('treadWalk', { label: 'Power walk', anchor: 'ankleLow', at: [92, 133], props: ['tread'], frames: [
    { p: { lean: 8, hN: 24, kN: 6, hF: -20, kF: 18, aF: 10, sN: -28, eN: 85, sF: 32, eF: 85 }, d: 650 },
    { p: { lean: 8, hF: 24, kF: 6, hN: -20, kN: 18, aN: 10, sF: -28, eF: 85, sN: 32, eN: 85 }, d: 650 }] });


  // ---------- More lower body ----------
  def('kbRdl', { label: 'Kettlebell Romanian deadlift', props: ['kb', 'twohand'], frames: [
    { p: { lean: 3, sN: 6, eN: 0, sF: 4, eF: 0 }, d: 1100, hold: 200 },
    { p: { lean: 74, hN: 14, kN: 20, hF: 12, kF: 18, sN: 6, eN: 0, sF: 4, eF: 0, head: 12 }, d: 1100, hold: 150 }] });
  def('bodyHinge', { label: 'Bodyweight hip hinge', frames: [
    { p: { lean: 3, sN: -30, eN: 120, sF: -32, eF: 120 }, d: 1000, hold: 200 },
    { p: { lean: 70, hN: 14, kN: 20, hF: 12, kF: 18, sN: -10, eN: 130, sF: -12, eF: 130, head: 10 }, d: 1000, hold: 150 }] });
  def('splitDeadlift', { label: 'Split stance deadlift', anchor: 'ankleF', at: [112, G], props: ['db'], frames: [
    { p: { lean: 4, hF: 18, kF: 4, hN: -22, kN: 8, aN: -30, sN: 0, eN: 0, sF: -10, eF: 20 }, d: 1100, hold: 200 },
    { p: { lean: 62, hF: 26, kF: 22, hN: -12, kN: 30, aN: -30, sN: 2, eN: 0, sF: 40, eF: 30, head: 12 }, d: 1100, hold: 150 }] });
  def('slDeadlift', { label: 'Single-leg deadlift', anchor: 'ankleF', at: [100, G], props: ['db'], frames: [
    { p: { lean: 4, hF: 2, kF: 6, hN: -6, kN: 30, sN: 0, eN: 0, sF: 10, eF: 20 }, d: 1200, hold: 200 },
    { p: { lean: 80, hF: 10, kF: 16, hN: -82, kN: 4, aN: -10, sN: 2, eN: 0, sF: 70, eF: 10, head: 12 }, d: 1200, hold: 250 }] });
  def('lungeCurlSquat', { label: 'Lunge, curl, front squat', anchor: 'ankleF', at: [110, G], props: ['db2'], frames: [
    { p: { lean: 3, sN: 2, eN: 0, sF: -2, eF: 0 }, d: 700 },
    { p: { lean: 6, hF: 76, kF: 86, hN: -16, kN: 98, aN: -10, sN: 2, eN: 0, sF: -2, eF: 0 }, d: 700, hold: 100 },
    { p: { lean: 3, sN: 2, eN: 0, sF: -2, eF: 0 }, d: 500 },
    { p: { lean: 3, sN: 6, eN: 145, sF: 4, eF: 145 }, d: 500 },
    { p: { lean: 22, hN: 84, kN: 112, hF: 81, kF: 110, sN: 30, eN: 145, sF: 28, eF: 145 }, d: 800, hold: 100 },
    { p: { lean: 3, sN: 6, eN: 145, sF: 4, eF: 145 }, d: 700 }] });
  def('lateralLunge', { label: 'Goblet lateral lunge', view: 'front', anchor: 'ankleF', at: [122, G], props: ['gob'], frames: [
    { p: { sN: 12, eN: -160, sF: 12, eF: -160, hN: 8, hF: 8 }, d: 900, hold: 200 },
    { p: { lean: -14, sN: 12, eN: -160, sF: 12, eF: -160, hN: 52, kN: 90, hF: 30, kF: 0 }, d: 900, hold: 200 }] });
  def('goodMorning', { label: 'Single dumbbell good morning', props: ['gob'], frames: [
    { p: { lean: 3, sN: 16, eN: 138, sF: 12, eF: 140 }, d: 1100, hold: 200 },
    { p: { lean: 72, hN: 12, kN: 18, hF: 10, kF: 16, sN: 60, eN: 120, sF: 56, eF: 122, head: 8 }, d: 1100, hold: 150 }] });
  def('stepUpKnee', { label: 'Step-up to knee raise', anchor: 'toeF', at: [150, 118], props: ['step'], stepX: 128, frames: [
    { p: { lean: 8, hF: 70, kF: 90, hN: -4, kN: 4, sN: 2, eN: 0, sF: -2, eF: 0 }, d: 800 },
    { p: { lean: 4, hF: 2, kF: 2, hN: 92, kN: 95, sN: -20, eN: 80, sF: 20, eF: 80 }, d: 800, hold: 150 }] });
  def('sumoDeadlift', { label: 'Sumo deadlift', view: 'front', props: ['gob'], frames: [
    { p: { sN: 4, eN: 0, sF: 4, eF: 0, hN: 22, hF: 22 }, d: 1000, hold: 150 },
    { p: { sN: 4, eN: 0, sF: 4, eF: 0, hN: 48, kN: 80, hF: 48, kF: 80 }, d: 1000, hold: 150 }] });

  // ---------- Upper body ----------
  const lieLegs = { hN: 132, kN: 142, hF: 130, kF: 140 };
  def('floorPress', { label: 'Dumbbell floor press', anchor: 'hip', at: [104, 131], props: ['mat', 'db2'], frames: [
    { p: Object.assign({ lean: -90, sN: 88, eN: 92, sF: 86, eF: 94 }, lieLegs), d: 900, hold: 200 },
    { p: Object.assign({ lean: -90, sN: 178, eN: 0, sF: 176, eF: 0 }, lieLegs), d: 900, hold: 150 }] });
  def('benchPress', { label: 'Dumbbell bench press', anchor: 'hip', at: [104, 105], props: ['bench', 'db2'], benchX: 58, benchW: 66, benchY: 112, frames: [
    { p: Object.assign({ lean: -90, sN: 88, eN: 92, sF: 86, eF: 94 }, lieLegs), d: 900, hold: 200 },
    { p: Object.assign({ lean: -90, sN: 178, eN: 0, sF: 176, eF: 0 }, lieLegs), d: 900, hold: 150 }] });
  def('dbRow', { label: 'Dumbbell row', anchor: 'ankleF', at: [112, G], props: ['db'], frames: [
    { p: { lean: 62, hF: 24, kF: 26, hN: -10, kN: 14, sN: 0, eN: 0, sF: 40, eF: 40, head: 10 }, d: 900, hold: 150 },
    { p: { lean: 62, hF: 24, kF: 26, hN: -10, kN: 14, sN: -48, eN: 96, sF: 40, eF: 40, head: 10 }, d: 900, hold: 200 }] });
  def('splitRow', { label: 'Split stance row', anchor: 'ankleF', at: [114, G], props: ['db'], frames: [
    { p: { lean: 40, hF: 30, kF: 34, hN: -18, kN: 12, aN: -28, sN: 12, eN: 0, sF: 30, eF: 50, head: 6 }, d: 900, hold: 150 },
    { p: { lean: 40, hF: 30, kF: 34, hN: -18, kN: 12, aN: -28, sN: -40, eN: 100, sF: 30, eF: 50, head: 6 }, d: 900, hold: 200 }] });
  def('trxRow', { label: 'TRX row', props: ['trx'], trxTop: [182, 8], frames: [
    { p: { lean: -34, hN: 34, kN: 0, hF: 34, kF: 0, aN: -34, aF: -34, sN: 120, eN: 0, sF: 118, eF: 0 }, d: 900, hold: 150 },
    { p: { lean: -26, hN: 26, kN: 0, hF: 26, kF: 0, aN: -26, aF: -26, sN: 40, eN: 120, sF: 38, eF: 120 }, d: 900, hold: 200 }] });
  def('shoulderPress', { label: 'Seated shoulder press', anchor: 'hip', at: [74, 106], props: ['benchBack', 'db2'], benchX: 80, benchY: 108, frames: [
    { p: { lean: -6, hN: 88, kN: 92, hF: 86, kF: 90, sN: 18, eN: 150, sF: 14, eF: 152 }, d: 900, hold: 200 },
    { p: { lean: -6, hN: 88, kN: 92, hF: 86, kF: 90, sN: 172, eN: 6, sF: 170, eF: 6 }, d: 900, hold: 150 }] });
  const halfKneel = { hF: 88, kF: 90, hN: -2, kN: 90, aN: -40 };
  def('kneelCurl', { label: 'Half-kneeling biceps curl', anchor: 'ankleF', at: [116, G], props: ['db2'], frames: [
    { p: Object.assign({ lean: 2, sN: 2, eN: 0, sF: -2, eF: 0 }, halfKneel), d: 900, hold: 150 },
    { p: Object.assign({ lean: 2, sN: 4, eN: 142, sF: 0, eF: 142 }, halfKneel), d: 900, hold: 200 }] });
  def('kneelTricep', { label: 'Half-kneeling overhead triceps extension', anchor: 'ankleF', at: [116, G], props: ['db1'], frames: [
    { p: Object.assign({ lean: 2, sN: 174, eN: 0, sF: 172, eF: 0 }, halfKneel), d: 900, hold: 150 },
    { p: Object.assign({ lean: 2, sN: 168, eN: 150, sF: 166, eF: 150 }, halfKneel), d: 900, hold: 200 }] });
  def('highRow', { label: 'High row', props: ['db2'], frames: [
    { p: { lean: 64, hN: 14, kN: 22, hF: 12, kF: 20, sN: 0, eN: 0, sF: -2, eF: 0, head: 12 }, d: 900, hold: 150 },
    { p: { lean: 64, hN: 14, kN: 22, hF: 12, kF: 20, sN: -70, eN: 80, sF: -72, eF: 80, head: 12 }, d: 900, hold: 200 }] });
  const wallOverlay = j => `<rect x="${Math.max(j.haN[0], j.haF[0]) + 2}" y="20" width="12" height="122" fill="#4d5c57"/>`;
  def('wallPushup', { label: 'Wall push-up', overlay: wallOverlay, anchor: 'ankleLow', at: [70, G], frames: [
    { p: { lean: 24, hN: -24, hF: -24, aN: 24, aF: 24, sN: 92, eN: 0, sF: 90, eF: 0 }, d: 900, hold: 150 },
    { p: { lean: 36, hN: -36, hF: -36, aN: 36, aF: 36, sN: 40, eN: 100, sF: 38, eF: 102 }, d: 900, hold: 150 }] });
  def('wRaise', { label: 'Prone W raise', anchor: 'hip', at: [92, 131], props: ['mat'], frames: [
    { p: { lean: 90, hN: -90, hF: -90, aN: -60, aF: -60, sN: 40, eN: -95, sF: 38, eF: -95, head: 0 }, d: 1000, hold: 150 },
    { p: { lean: 72, hN: -90, hF: -90, aN: -60, aF: -60, sN: 70, eN: -110, sF: 68, eF: -110, head: -20 }, d: 1000, hold: 400 }] });

  // ---------- Core and planks ----------
  const plankHigh = { lean: 66, hN: -66, hF: -66, aN: -34, aF: -34, sN: 2, eN: 0, sF: 0, eF: 0, head: 6 };
  def('plankPop', { label: 'Plank pop', anchor: 'handN', at: [140, G], props: ['mat'], frames: [
    { p: plankHigh, d: 350 },
    { p: { lean: 58, hN: -40, kN: 30, hF: -44, kF: 26, aN: -40, aF: -40, sN: 2, eN: 0, sF: 0, eF: 0, head: 6 }, d: 350 }] });
  def('plankSuperhero', { label: 'High plank superhero', anchor: 'handF', at: [140, G], props: ['mat'], frames: [
    { p: plankHigh, d: 900, hold: 150 },
    { p: Object.assign({}, plankHigh, { sN: 150, eN: 0, hF: -52 }), d: 900, hold: 400 }] });
  def('plankReach', { label: 'High plank lateral reach', anchor: 'handF', at: [140, G], props: ['mat'], frames: [
    { p: plankHigh, d: 800, hold: 100 },
    { p: Object.assign({}, plankHigh, { sN: 78, eN: 0 }), d: 800, hold: 300 }] });
  const plankLow = { lean: 76, hN: -76, hF: -76, aN: -30, aF: -30, sN: 0, eN: 90, sF: -2, eF: 90, head: 4 };
  def('lowPlankKnee', { label: 'Low plank wide knee drive', anchor: 'elbowN', at: [132, G - 3], props: ['mat'], frames: [
    { p: plankLow, d: 700, hold: 100 },
    { p: Object.assign({}, plankLow, { hN: -10, kN: 120, aN: 0 }), d: 700, hold: 200 }] });
  def('bearLift', { label: 'Bear plank alternating lift', anchor: 'toeF', at: [64, G], props: ['mat'], frames: [
    { p: { lean: 80, hN: 0, kN: 90, hF: 0, kF: 90, aN: -40, aF: -40, sN: 0, eN: 0, sF: 0, eF: 0, head: 4 }, d: 600, hold: 150 },
    { p: { lean: 80, hN: 0, kN: 90, hF: 0, kF: 90, aN: -40, aF: -40, sN: 100, eN: 0, sF: 0, eF: 0, head: -6 }, d: 600, hold: 250 },
    { p: { lean: 80, hN: 0, kN: 90, hF: 0, kF: 90, aN: -40, aF: -40, sN: 0, eN: 0, sF: 0, eF: 0, head: 4 }, d: 600, hold: 150 },
    { p: { lean: 80, hN: 0, kN: 90, hF: -40, kF: 60, aN: -40, aF: -10, sN: 0, eN: 0, sF: 0, eF: 0, head: 4 }, d: 600, hold: 250 }] });
  def('deadBug', { label: 'Dead bug', anchor: 'hip', at: [100, 131], props: ['mat'], frames: [
    { p: { lean: -90, sN: 178, eN: 0, sF: 176, eF: 0, hN: 178, kN: 90, hF: 176, kF: 90 }, d: 900, hold: 150 },
    { p: { lean: -90, sN: 268, eN: 0, sF: 176, eF: 0, hN: 178, kN: 90, hF: 98, kF: 4 }, d: 1100, hold: 250 }] });
  def('sitUp', { label: 'Sit-up', anchor: 'hip', at: [92, 133], props: ['mat'], frames: [
    { p: Object.assign({ lean: -88, sN: 200, eN: 0, sF: 198, eF: 0 }, lieLegs), d: 900, hold: 150 },
    { p: Object.assign({ lean: 14, sN: 96, eN: 0, sF: 94, eF: 0 }, lieLegs), d: 900, hold: 200 }] });
  def('bridge', { label: 'Glute bridge', anchor: 'ankleN', at: [128, G - 1], props: ['mat'], frames: [
    { p: { lean: -90, hN: 132, kN: 142, hF: 130, kF: 140, sN: 90, eN: 0, sF: 88, eF: 0 }, d: 900, hold: 150 },
    { p: { lean: -112, hN: 104, kN: 104, hF: 102, kF: 102, sN: 112, eN: 0, sF: 110, eF: 0, head: -10 }, d: 900, hold: 400 }] });
  def('boatHold', { label: 'Boat hold', anchor: 'hip', at: [96, 133], props: ['mat'], frames: [
    { p: { lean: -38, hN: 138, kN: 48, hF: 136, kF: 48, sN: 92, eN: 0, sF: 90, eF: 0 }, d: 1400 },
    { p: { lean: -42, hN: 134, kN: 44, hF: 132, kF: 44, sN: 88, eN: 0, sF: 86, eF: 0 }, d: 1400 }] });
  def('kneeTuck', { label: 'Knee tuck', anchor: 'hip', at: [96, 133], props: ['mat'], frames: [
    { p: { lean: -46, hN: 104, kN: 8, hF: 102, kF: 8, sN: -30, eN: 0, sF: -32, eF: 0 }, d: 700, hold: 100 },
    { p: { lean: -30, hN: 152, kN: 128, hF: 150, kF: 126, sN: -30, eN: 0, sF: -32, eF: 0 }, d: 700, hold: 100 }] });
  def('vUp', { label: 'Alternating V-up', anchor: 'hip', at: [100, 133], props: ['mat'], frames: [
    { p: { lean: -90, sN: -88, eN: 0, sF: -86, eF: 0, hN: 92, kN: 0, hF: 92, kF: 0 }, d: 800, hold: 100 },
    { p: { lean: -44, sN: 130, eN: 0, sF: 128, eF: 0, hN: 138, kN: 0, hF: 94, kF: 0 }, d: 800, hold: 200 }] });
  def('toeReach', { label: 'Toe reach', anchor: 'hip', at: [100, 133], props: ['mat', 'ball'], frames: [
    { p: { lean: -90, sN: 182, eN: 0, sF: 180, eF: 0, hN: 176, kN: 0, hF: 174, kF: 0 }, d: 800, hold: 100 },
    { p: { lean: -58, sN: 168, eN: 0, sF: 166, eF: 0, hN: 172, kN: 0, hF: 170, kF: 0 }, d: 800, hold: 200 }] });
  def('burpee', { label: 'Burpee', anchor: 'ankleLow', at: [80, G], frames: [
    { p: { lean: 3, sN: 4, eN: 10, sF: -4, eF: 10 }, d: 450 },
    { p: { lean: 78, hN: 100, kN: 132, hF: 98, kF: 130, sN: 6, eN: 0, sF: 4, eF: 0, head: -10 }, d: 400 },
    { p: { lean: 66, hN: -66, hF: -66, aN: -34, aF: -34, sN: 2, eN: 0, sF: 0, eF: 0 }, d: 450 },
    { p: { lean: 78, hN: 100, kN: 132, hF: 98, kF: 130, sN: 6, eN: 0, sF: 4, eF: 0, head: -10 }, d: 400 },
    { p: { lean: 2, sN: 172, eN: 0, sF: 170, eF: 0, aN: 30, aF: 30, lift: 12 }, d: 450 }] });

  // ---------- Warm-up and mobility ----------
  def('hipRotation', { label: 'Standing hip rotation', view: 'front', anchor: 'ankleF', at: [112, G], frames: [
    { p: { sN: 35, eN: -120, sF: 35, eF: -120 }, d: 900 },
    { p: { sN: 35, eN: -120, sF: 35, eF: -120, hN: 64, kN: 150, lean: 4 }, d: 900, hold: 150 }] });
  def('squatKnee', { label: 'Squat to knee drive', frames: [
    { p: { lean: 30, hN: 82, kN: 108, hF: 80, kF: 106, sN: 150, eN: 150, sF: 148, eF: 150, head: -6 }, d: 700, hold: 100 },
    { p: { lean: 8, hN: 96, kN: 96, sN: 120, eN: 130, sF: 150, eF: 150 }, d: 700, hold: 150 },
    { p: { lean: 30, hN: 82, kN: 108, hF: 80, kF: 106, sN: 150, eN: 150, sF: 148, eF: 150, head: -6 }, d: 700, hold: 100 },
    { p: { lean: 8, hF: 96, kF: 96, sN: 150, eN: 150, sF: 120, eF: 130 }, d: 700, hold: 150 }] });
  def('powerSkip', { label: 'Power skip', frames: [
    { p: { lean: 6, hN: 92, kN: 96, hF: -6, kF: 10, aF: 40, sN: -40, eN: 90, sF: 150, eF: 30, lift: 14 }, d: 450 },
    { p: { lean: 6, sN: 10, eN: 60, sF: -10, eF: 60 }, d: 300 },
    { p: { lean: 6, hF: 92, kF: 96, hN: -6, kN: 10, aN: 40, sF: -40, eF: 90, sN: 150, eN: 30, lift: 14 }, d: 450 },
    { p: { lean: 6, sN: -10, eN: 60, sF: 10, eF: 60 }, d: 300 }] });
  def('march', { label: 'March', frames: [
    { p: { lean: 2, hN: 70, kN: 80, sN: -30, eN: 70, sF: 30, eF: 70 }, d: 600 },
    { p: { lean: 2, hF: 70, kF: 80, sF: -30, eF: 70, sN: 30, eN: 70 }, d: 600 }] });
  def('calfRaise', { label: 'Calf raises', frames: [
    { p: { lean: 2, sN: -20, eN: 110, sF: -22, eF: 110 }, d: 700 },
    { p: { lean: 2, sN: -20, eN: 110, sF: -22, eF: 110, aN: 40, aF: 40, lift: 6 }, d: 700, hold: 200 }] });
  def('walk', { label: 'Walk', frames: [
    { p: { lean: 4, hN: 22, kN: 6, hF: -18, kF: 16, aF: 10, sN: -20, eN: 30, sF: 20, eF: 30 }, d: 600 },
    { p: { lean: 4, hF: 22, kF: 6, hN: -18, kN: 16, aN: 10, sF: -20, eF: 30, sN: 20, eN: 30 }, d: 600 }] });
  def('rest', { label: 'Rest and breathe', frames: [
    { p: { lean: 2, sN: -28, eN: 118, sF: -30, eF: 118 }, d: 1600 },
    { p: { lean: -2, sN: -26, eN: 114, sF: -28, eF: 114, head: -4 }, d: 1600 }] });

  // ---------- Cardio machines ----------
  def('bike', { label: 'Bike', anchor: 'hip', at: [104, 94], props: ['bike'], frames: [
    { p: { lean: 38, hN: 118, kN: 112, hF: 66, kF: 40, sN: 70, eN: 20, sF: 68, eF: 20 }, d: 260 },
    { p: { lean: 38, hN: 98, kN: 66, hF: 80, kF: 96, sN: 70, eN: 20, sF: 68, eF: 20 }, d: 260 },
    { p: { lean: 38, hN: 66, kN: 40, hF: 118, kF: 112, sN: 70, eN: 20, sF: 68, eF: 20 }, d: 260 },
    { p: { lean: 38, hN: 80, kN: 96, hF: 98, kF: 66, sN: 70, eN: 20, sF: 68, eF: 20 }, d: 260 }] });
  def('strider', { label: 'Strider', anchor: 'ankleLow', at: [100, 128], props: ['strider'], frames: [
    { p: { lean: 6, hN: 22, kN: 20, hF: -14, kF: 10, aF: 20, sN: 50, eN: 70, sF: 70, eF: 50 }, d: 700 },
    { p: { lean: 6, hF: 22, kF: 20, hN: -14, kN: 10, aN: 20, sF: 50, eF: 70, sN: 70, eN: 50 }, d: 700 }] });

  // ---------- Stretches ----------
  def('calfStretch', { label: 'Calf stretch', anchor: 'ankleF', at: [124, G], frames: [
    { p: { lean: 14, hF: 22, kF: 26, hN: -24, kN: 0, aN: 0, sN: 80, eN: 20, sF: 78, eF: 20 }, d: 2400 },
    { p: { lean: 18, hF: 28, kF: 34, hN: -26, kN: 0, aN: 0, sN: 82, eN: 20, sF: 80, eF: 20 }, d: 2400 }] });
  def('hipFlexor', { label: 'Hip flexor stretch', anchor: 'ankleF', at: [118, G], frames: [
    { p: Object.assign({ lean: -2, sN: -20, eN: 100, sF: -22, eF: 100 }, halfKneel), d: 2200 },
    { p: { lean: -4, hF: 78, kF: 100, hN: -14, kN: 90, aN: -40, sN: 170, eN: 0, sF: -22, eF: 100 }, d: 2200 }] });
  def('hamstring', { label: 'Hamstring stretch', anchor: 'ankleF', at: [124, G], frames: [
    { p: { lean: 20, hF: 22, kF: 0, aF: -30, hN: -6, kN: 26, sN: 30, eN: 20, sF: 30, eF: 20 }, d: 2200 },
    { p: { lean: 48, hF: 26, kF: 0, aF: -30, hN: -4, kN: 30, sN: 10, eN: 10, sF: 10, eF: 10 }, d: 2200 }] });
  def('chestOpen', { label: 'Chest and upper back', frames: [
    { p: { lean: -4, sN: -60, eN: 0, sF: -62, eF: 0, head: -10 }, d: 2400, hold: 600 },
    { p: { lean: 18, sN: 96, eN: 10, sF: 94, eF: 10, head: 16 }, d: 2400, hold: 600 }] });
  def('childsPose', { label: "Child's pose", anchor: 'kneeN', at: [96, G - 3], props: ['mat'], frames: [
    { p: { lean: 104, hN: 56, kN: 146, hF: 54, kF: 144, aN: -90, aF: -90, sN: 84, eN: 0, sF: 82, eF: 0, head: 12 }, d: 2600 },
    { p: { lean: 108, hN: 58, kN: 148, hF: 56, kF: 146, aN: -90, aF: -90, sN: 86, eN: 0, sF: 84, eF: 0, head: 16 }, d: 2600 }] });
  def('sitReach', { label: 'Flat back sit and reach', anchor: 'hip', at: [80, 133], props: ['mat'], frames: [
    { p: { lean: 4, hN: 92, kN: 0, hF: 90, kF: 0, aN: -20, aF: -20, sN: 178, eN: 0, sF: 176, eF: 0 }, d: 2200 },
    { p: { lean: 44, hN: 92, kN: 0, hF: 90, kF: 0, aN: -20, aF: -20, sN: 96, eN: 0, sF: 94, eF: 0, head: 6 }, d: 2200, hold: 600 }] });
  def('rotShift', { label: 'Standing rotational shift', view: 'front', frames: [
    { p: { lean: -9, sN: 30, eN: -125, sF: 50, eF: -100, hN: 16, hF: 14, kF: 30 }, d: 1100 },
    { p: { lean: 9, sF: 30, eF: -125, sN: 50, eN: -100, hN: 14, hF: 16, kN: 30 }, d: 1100 }] });
  def('kneelReach', { label: 'Half-kneeling overhead reach', anchor: 'ankleF', at: [118, G], frames: [
    { p: Object.assign({ lean: 2, sN: 0, eN: 20, sF: -2, eF: 20 }, halfKneel), d: 1400 },
    { p: { lean: -8, hF: 80, kF: 96, hN: -12, kN: 90, aN: -40, sN: 176, eN: 0, sF: -2, eF: 20 }, d: 1400, hold: 300 }] });

  if (typeof module !== 'undefined' && module.exports) module.exports = M;
  else root.LTMoves = M;
})(typeof window !== 'undefined' ? window : globalThis);
