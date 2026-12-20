/* Lemon Theory muscle map. Each exercise id lists the muscle groups it mainly works.
   When a new exercise is added to exercises.js, add it here too so coverage stays complete. */
(function (root) {
  const NAMES = { quads: 'Quads', glutes: 'Glutes', hamstrings: 'Hamstrings', hips: 'Hips', calves: 'Calves', chest: 'Chest', back: 'Upper back', lowerBack: 'Lower back', shoulders: 'Shoulders', biceps: 'Biceps', triceps: 'Triceps', abs: 'Abs', obliques: 'Obliques' };
  const MAP = {
    squat: ['quads', 'glutes'], singleDbSquat: ['quads', 'glutes'], bodySquat: ['quads', 'glutes'],
    rdl: ['hamstrings', 'glutes', 'lowerBack'], saSplitDeadlift: ['hamstrings', 'glutes', 'lowerBack'], slsaDeadlift: ['hamstrings', 'glutes', 'hips'],
    reverseLunge: ['quads', 'glutes'], lungeCurlSquat: ['quads', 'glutes', 'biceps'], lateralLunge: ['quads', 'glutes', 'hips'],
    goodMorning: ['hamstrings', 'lowerBack'], bridge: ['glutes', 'hamstrings'],
    press: ['chest', 'triceps'], closeGripPress: ['chest', 'triceps'], pushup: ['chest', 'triceps', 'shoulders'],
    row: ['back', 'biceps'], splitRow: ['back', 'biceps'], highRow: ['back', 'shoulders'],
    shoulderPress: ['shoulders', 'triceps'], curl: ['biceps'], tricep: ['triceps'],
    deadBug: ['abs'], plankPop: ['abs', 'shoulders'], plankSuperhero: ['abs', 'shoulders', 'back'], sitUp: ['abs'], boatHold: ['abs', 'hips'], kneeTuck: ['abs'],
    burpee: ['chest', 'quads', 'abs'], hipRotation: ['hips'], bearLift: ['abs', 'shoulders'], squatKnee: ['quads', 'glutes', 'abs'], powerSkip: ['calves', 'glutes'],
    rotShift: ['obliques'], kneelReach: ['obliques', 'hips']
  };
  const api = { NAMES, MAP };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.LTMuscles = api;
})(typeof window !== 'undefined' ? window : globalThis);
