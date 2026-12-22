/* Lemon Theory exercise library.
   Each exercise lists options in order of preference. The app picks the first
   option whose equipment ("needs") is ticked in the gym checklist.
   Fields: name, move (animation id from moves.js), needs, cue, side (true if
   done on each side, so the coach calls "switch sides"). */
(function (root) {
  const X = {};
  const def = (id, base, options) => { X[id] = Object.assign({ id }, base, { options }); };

  // Lower body
  def('squat', { side: false }, [
    { needs: ['db'], name: 'Goblet squat', move: 'gobletSquat', cue: 'Hold the weight close at your chest. Sit between your hips, then stand tall.' },
    { needs: ['kb'], name: 'Kettlebell goblet squat', move: 'gobletSquat', cue: 'Hold the bell close at your chest. Sit between your hips, then stand tall.' },
    { needs: [], name: 'Bodyweight squat', move: 'bodySquat', cue: 'Sit back to a comfortable depth. Drive through your whole foot to stand.' }]);
  def('singleDbSquat', {}, [
    { needs: ['db'], name: 'Two-handed single dumbbell squat', move: 'gobletSquat', cue: 'One dumbbell, both hands, close to your chest. Chest proud, sit deep, stand tall.' },
    { needs: ['kb'], name: 'Kettlebell goblet squat', move: 'gobletSquat', cue: 'Bell close to your chest. Chest proud, sit deep, stand tall.' },
    { needs: [], name: 'Bodyweight squat', move: 'bodySquat', cue: 'Arms forward for balance. Sit deep and stand tall.' }]);
  def('rdl', {}, [
    { needs: ['db'], name: 'Dumbbell Romanian deadlift', move: 'rdl', cue: 'Soft knees. Push your hips back and keep the weights close to your legs.' },
    { needs: ['kb'], name: 'Kettlebell Romanian deadlift', move: 'kbRdl', cue: 'One bell, both hands. Hips back, bell close, then squeeze to stand.' },
    { needs: [], name: 'Bodyweight hip hinge', move: 'bodyHinge', cue: 'Soft knees. Hips back with a long back, then stand tall.' }]);
  def('saSplitDeadlift', { side: true }, [
    { needs: ['db'], name: 'Single-arm split stance deadlift', move: 'splitDeadlift', cue: 'Staggered stance, weight in the front heel. Hinge with a flat back and keep the dumbbell close.' },
    { needs: ['kb'], name: 'Single-arm split stance kettlebell deadlift', move: 'splitDeadlift', cue: 'Staggered stance, weight in the front heel. Hinge with a flat back.' },
    { needs: [], name: 'Split stance hip hinge', move: 'splitDeadlift', cue: 'Staggered stance. Hinge slowly with a flat back.' }]);
  def('slsaDeadlift', { side: true }, [
    { needs: ['db'], name: 'Single-leg single-arm deadlift', move: 'slDeadlift', cue: 'Weight in the opposite hand. Reach the free leg back as you hinge, hips square to the floor.' },
    { needs: ['kb'], name: 'Single-leg kettlebell deadlift', move: 'slDeadlift', cue: 'Bell in the opposite hand. Reach the free leg back, hips square.' },
    { needs: [], name: 'Single-leg hinge', move: 'slDeadlift', cue: 'Reach long through the back heel. Touch a wall for balance if you need it.' }]);
  def('reverseLunge', { side: true }, [
    { needs: [], name: 'Reverse lunge', move: 'reverseLunge', cue: 'Step back and lower only as far as you can control. Drive through the front heel.' }]);
  def('lungeCurlSquat', {}, [
    { needs: ['db'], name: 'Alternating reverse lunge to biceps curl to front-loaded squat', move: 'lungeCurlSquat', cue: 'Lunge back, stand, curl the weights up, then squat holding them at your shoulders.' },
    { needs: [], name: 'Reverse lunge to squat', move: 'reverseLunge', cue: 'Lunge back, stand, then add a bodyweight squat.' }]);
  def('lateralLunge', { side: true }, [
    { needs: ['db'], name: 'Goblet lateral lunge', move: 'lateralLunge', cue: 'Step wide, sit back into that hip, and keep the other leg long. Push back to centre.' },
    { needs: ['kb'], name: 'Kettlebell lateral lunge', move: 'lateralLunge', cue: 'Step wide, sit back into that hip, push back to centre.' },
    { needs: [], name: 'Lateral lunge', move: 'lateralLunge', cue: 'Step wide, sit back into that hip, push back to centre.' }]);
  def('goodMorning', {}, [
    { needs: ['db'], name: 'Single dumbbell good morning', move: 'goodMorning', cue: 'Dumbbell held at your chest. Soft knees, hinge until you feel your hamstrings, then stand.' },
    { needs: ['kb'], name: 'Kettlebell good morning', move: 'goodMorning', cue: 'Bell at your chest. Soft knees, hinge, then stand.' },
    { needs: [], name: 'Bodyweight good morning', move: 'bodyHinge', cue: 'Hands at your chest. Hinge with a long back, then stand.' }]);
  def('bridge', {}, [
    { needs: [], name: 'Bridge', move: 'bridge', cue: 'Feet flat, drive through your heels and squeeze at the top.' }]);

  // Upper body
  def('press', {}, [
    { needs: ['db', 'benchLow'], name: 'Dumbbell bench press', move: 'benchPress', cue: 'Lie back on the bench, feet planted. Lower to chest level, then press up.' },
    { needs: ['db'], name: 'Dumbbell floor press', move: 'floorPress', cue: 'Lower until your upper arms touch the floor lightly, then press up.' },
    { needs: [], name: 'Wall push-up', move: 'wallPushup', cue: 'Body long. Bend your elbows, then press the wall away.' }]);
  def('closeGripPress', {}, [
    { needs: ['db', 'benchLow'], name: 'Close grip chest press', move: 'benchPress', cue: 'On the bench. Weights together, elbows tucked. Lower slowly and press straight up.' },
    { needs: ['db'], name: 'Close grip chest press', move: 'floorPress', cue: 'Weights together, elbows tucked. Lower slowly and press straight up.' },
    { needs: ['kb'], name: 'Kettlebell floor press', move: 'floorPress', cue: 'Elbows tucked. Lower slowly and press up.' },
    { needs: [], name: 'Push-up', move: 'pushup', cue: 'Body in one line. Drop to your knees whenever you need to.' }]);
  def('row', { side: true }, [
    { needs: ['trx'], name: 'TRX row', move: 'trxRow', side: false, cue: 'Brace, pull your elbows back, then lower with control.' },
    { needs: ['db'], name: 'Dumbbell row', move: 'dbRow', cue: 'Back long. Pull the weight to your hip, then lower slowly.' },
    { needs: ['kb'], name: 'Kettlebell row', move: 'dbRow', cue: 'Back long. Pull the bell to your hip, then lower slowly.' },
    { needs: [], name: 'Prone W raise', move: 'wRaise', side: false, cue: 'Face down. Make a W with your arms and lift gently, no shrugging.' }]);
  def('splitRow', { side: true }, [
    { needs: ['db'], name: 'Split stance single-arm row', move: 'splitRow', cue: 'Staggered stance, slight hinge. Pull the elbow back past your ribs.' },
    { needs: ['trx'], name: 'TRX single-arm row', move: 'trxRow', cue: 'One handle. Brace and pull your elbow back.' },
    { needs: ['kb'], name: 'Split stance kettlebell row', move: 'splitRow', cue: 'Staggered stance. Pull the elbow back past your ribs.' }]);
  def('shoulderPress', {}, [
    { needs: ['db', 'benchBack'], name: 'Seated shoulder press', move: 'shoulderPress', cue: 'Back against the bench. Press up without arching, then lower to your shoulders.' },
    { needs: ['db'], name: 'Seated shoulder press', move: 'shoulderPress', cue: 'Sit tall on a bench or box. Press up, then lower to your shoulders.' },
    { needs: ['kb'], name: 'Kettlebell shoulder press', move: 'shoulderPress', cue: 'Sit tall. Press up and lower with control.' },
    { needs: [], name: 'Pike push-up', move: 'pushup', cue: 'Hips high, lower your head toward the floor, press back up.' }]);
  def('curl', { side: false }, [
    { needs: ['db'], name: 'Half-kneeling biceps curl', move: 'kneelCurl', cue: 'Tall through your spine. Curl up, then lower slowly. Switch knees halfway.' },
    { needs: ['bands'], name: 'Band biceps curl', move: 'kneelCurl', cue: 'Tall through your spine. Curl up, lower slowly.' }]);
  def('tricep', {}, [
    { needs: ['db'], name: 'Half-kneeling overhead triceps extension', move: 'kneelTricep', cue: 'One dumbbell, both hands. Elbows point up, lower behind your head, then extend.' },
    { needs: [], name: 'Bench dip', move: 'kneelTricep', cue: 'Elbows straight back, lower a little, then press up.' }]);
  def('highRow', {}, [
    { needs: ['db'], name: 'High row', move: 'highRow', cue: 'Hinge, then pull the weights up with your elbows wide. Squeeze your shoulder blades.' },
    { needs: ['trx'], name: 'TRX high row', move: 'trxRow', cue: 'Elbows wide at shoulder height. Squeeze your shoulder blades.' },
    { needs: ['kb'], name: 'Kettlebell high row', move: 'highRow', cue: 'Hinge, elbows wide, squeeze.' }]);

  // Core and bodyweight
  def('deadBug', { side: true }, [{ needs: [], name: 'Dead bug', move: 'deadBug', cue: 'Ribs down. Reach the opposite arm and leg away, then switch.' }]);
  def('pushup', {}, [{ needs: [], name: 'Push-up', move: 'pushup', cue: 'Body in one line. Drop to your knees whenever you need to.' }]);
  def('plankPop', {}, [{ needs: [], name: 'Plank pops', move: 'plankPop', cue: 'Strong plank. Hop your feet wide and back together. Step it out to keep it low impact.' }]);
  def('plankSuperhero', {}, [{ needs: [], name: 'High plank superhero', move: 'plankSuperhero', cue: 'Reach one arm forward and the opposite leg back. Hips stay level.' }]);
  def('sitUp', {}, [{ needs: [], name: 'Sit-up', move: 'sitUp', cue: 'Feet planted. Roll up with control and lower slowly.' }]);
  def('boatHold', {}, [{ needs: [], name: 'Boat hold', move: 'boatHold', cue: 'Lean back with a long spine and lift your feet. Bend your knees to make it easier.' }]);
  def('kneeTuck', {}, [{ needs: [], name: 'Knee tuck', move: 'kneeTuck', cue: 'Lean back, extend your legs, then pull your knees in. Steady breathing.' }]);
  def('burpee', {}, [{ needs: [], name: 'Burpee', move: 'burpee', cue: 'Hands down, step or jump back, return, stand tall. Your pace.' }]);
  def('bodySquat', {}, [{ needs: [], name: 'Bodyweight squat', move: 'bodySquat', cue: 'Controlled bodyweight squats, or sit to stand.' }]);

  // Warm-up and mobility
  def('hipRotation', { side: true }, [{ needs: [], name: 'Standing hip internal and external rotation', move: 'hipRotation', cue: 'Lift the knee and open it out, then bring it back in. Slow circles.' }]);
  def('bearLift', {}, [{ needs: [], name: 'Bear plank alternating lift', move: 'bearLift', cue: 'Knees hover an inch off the floor. Lift one hand or foot at a time without rocking.' }]);
  def('squatKnee', {}, [{ needs: [], name: 'Squat to alternating knee drive', move: 'squatKnee', cue: 'Squat, stand, drive one knee up. Alternate sides.' }]);
  def('powerSkip', {}, [{ needs: [], name: 'Alternating power skip', move: 'powerSkip', cue: 'Drive the knee and the opposite arm up. March it if you want low impact.' }]);
  def('march', {}, [{ needs: [], name: 'March and arm swings', move: 'march', cue: 'Easy march with relaxed arm swings.' }]);

  // Stretches
  def('calfStretch', { side: true }, [{ needs: [], name: 'Calf stretch', move: 'calfStretch', cue: 'Step one foot back and let the heel settle. Switch sides halfway.' }]);
  def('hipFlexor', { side: true }, [{ needs: [], name: 'Hip flexor stretch', move: 'hipFlexor', cue: 'Half kneel, tuck your hips gently and reach up. Switch sides halfway.' }]);
  def('hamstring', { side: true }, [{ needs: [], name: 'Hamstring stretch', move: 'hamstring', cue: 'Heel forward, hinge slightly with a long back. Switch sides halfway.' }]);
  def('chestOpen', {}, [{ needs: [], name: 'Chest and upper back', move: 'chestOpen', cue: 'Open your chest, then reach forward and round your upper back. No bouncing.' }]);
  def('rotShift', {}, [{ needs: [], name: 'Standing alternating rotational shift', move: 'rotShift', cue: 'Shift your weight side to side and let your torso turn with it.' }]);
  def('kneelReach', { side: true }, [{ needs: [], name: 'Dynamic half-kneeling with overhead reach', move: 'kneelReach', cue: 'Half kneel, shift forward and reach the same-side arm overhead.' }]);
  def('childsPose', { side: true }, [{ needs: [], name: "Angled child's pose", move: 'childsPose', cue: 'Sit back on your heels and walk your hands toward one side. Switch halfway.' }]);
  def('sitReach', {}, [{ needs: [], name: 'Flat back sit and reach', move: 'sitReach', cue: 'Legs long, reach forward from your hips with a flat back.' }]);

  if (typeof module !== 'undefined' && module.exports) module.exports = X;
  else root.LTExercises = X;
})(typeof window !== 'undefined' ? window : globalThis);
