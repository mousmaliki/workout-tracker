// LiftLab's curated, day-free starter workout templates.
// These are original templates built from general training guidance, not copied programs.
(() => {
  const sources = [
    {
      id: 'acsm-2026',
      label: 'ACSM resistance-training position stand (2026)',
      url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC12965823/',
      note: 'Evidence overview for resistance-training prescriptions in healthy adults.'
    },
    {
      id: 'split-full-body-2024',
      label: 'Split versus full-body training meta-analysis (2024)',
      url: 'https://pubmed.ncbi.nlm.nih.gov/38595233/',
      note: 'Found similar strength and hypertrophy outcomes when training volume was equated.'
    }
  ];

  const templates = [
    {
      id: 'full-body-strength-a', name: 'Full Body A · Strength', split: 'Full Body',
      summary: 'A straightforward compound-lift session with moderate set counts and longer rests.',
      goals: ['strength', 'general-fitness'], experience: ['beginner', 'experienced'],
      targetMuscles: ['Quads', 'Chest', 'Upper Back'], requiredEquipment: ['barbell', 'bench'],
      sourceIds: ['acsm-2026', 'split-full-body-2024'],
      exercises: [
        { entryId: 'fbsa-squat', exerciseId: 'base-5', sets: 3, repsMin: 5, repsMax: 8, restSeconds: 180 },
        { entryId: 'fbsa-bench', exerciseId: 'base-18', sets: 3, repsMin: 5, repsMax: 8, restSeconds: 180 },
        { entryId: 'fbsa-row', exerciseId: 'base-1', sets: 3, repsMin: 6, repsMax: 10, restSeconds: 150 }
      ]
    },
    {
      id: 'full-body-strength-b', name: 'Full Body B · Strength', split: 'Full Body',
      summary: 'A second full-body option built around a hip hinge, overhead press, and vertical pull.',
      goals: ['strength', 'general-fitness'], experience: ['beginner', 'experienced'],
      targetMuscles: ['Hamstrings', 'Front Delts', 'Lats'], requiredEquipment: ['barbell', 'cable'],
      sourceIds: ['acsm-2026', 'split-full-body-2024'],
      exercises: [
        { entryId: 'fbsb-hinge', exerciseId: 'base-6', sets: 3, repsMin: 6, repsMax: 8, restSeconds: 180 },
        { entryId: 'fbsb-press', exerciseId: 'base-11', sets: 3, repsMin: 5, repsMax: 8, restSeconds: 150 },
        { entryId: 'fbsb-pulldown', exerciseId: 'base-0', sets: 3, repsMin: 8, repsMax: 12, restSeconds: 120 }
      ]
    },
    {
      id: 'full-body-machines', name: 'Full Body · Machines', split: 'Full Body',
      summary: 'A machine-based option with simple exercise setup and moderate rep ranges.',
      goals: ['strength', 'general-fitness', 'muscle-growth'], experience: ['beginner', 'experienced'],
      targetMuscles: ['Quads', 'Chest', 'Upper Back', 'Hamstrings'], requiredEquipment: ['machine'],
      sourceIds: ['acsm-2026', 'split-full-body-2024'],
      exercises: [
        { entryId: 'fbm-leg-press', exerciseId: 'base-7', sets: 3, repsMin: 8, repsMax: 12, restSeconds: 120 },
        { entryId: 'fbm-chest-press', exerciseId: 'lib-machine-chest-press', sets: 3, repsMin: 8, repsMax: 12, restSeconds: 120 },
        { entryId: 'fbm-row', exerciseId: 'lib-machine-seated-row', sets: 3, repsMin: 8, repsMax: 12, restSeconds: 120 },
        { entryId: 'fbm-leg-curl', exerciseId: 'base-9', sets: 2, repsMin: 10, repsMax: 15, restSeconds: 90 }
      ]
    },
    {
      id: 'full-body-dumbbells', name: 'Full Body · Dumbbells', split: 'Full Body',
      summary: 'A flexible full-body session using dumbbells and a bench.',
      goals: ['strength', 'general-fitness', 'muscle-growth'], experience: ['beginner', 'experienced'],
      targetMuscles: ['Quads', 'Chest', 'Lats', 'Front Delts'], requiredEquipment: ['dumbbell', 'bench'],
      sourceIds: ['acsm-2026', 'split-full-body-2024'],
      exercises: [
        { entryId: 'fbd-squat', exerciseId: 'lib-dumbbell-goblet-squat', sets: 3, repsMin: 8, repsMax: 12, restSeconds: 120 },
        { entryId: 'fbd-press', exerciseId: 'lib-flat-dumbbell-bench-press', sets: 3, repsMin: 8, repsMax: 12, restSeconds: 120 },
        { entryId: 'fbd-row', exerciseId: 'lib-one-arm-dumbbell-row', sets: 3, repsMin: 8, repsMax: 12, restSeconds: 120 },
        { entryId: 'fbd-shoulder-press', exerciseId: 'lib-seated-dumbbell-shoulder-press', sets: 2, repsMin: 8, repsMax: 12, restSeconds: 90 }
      ]
    },
    {
      id: 'full-body-bands', name: 'Full Body · Bands', split: 'Full Body',
      summary: 'A low-equipment session combining bodyweight movements with a resistance band.',
      goals: ['general-fitness', 'muscle-growth'], experience: ['beginner', 'experienced'],
      targetMuscles: ['Quads', 'Chest', 'Upper Back', 'Glutes'], requiredEquipment: ['resistance-band'],
      sourceIds: ['acsm-2026', 'split-full-body-2024'],
      exercises: [
        { entryId: 'fbb-squat', exerciseId: 'lib-bodyweight-squat', sets: 3, repsMin: 8, repsMax: 15, restSeconds: 90 },
        { entryId: 'fbb-pushup', exerciseId: 'base-21', sets: 3, repsMin: 8, repsMax: 15, restSeconds: 90 },
        { entryId: 'fbb-row', exerciseId: 'lib-resistance-band-row', sets: 3, repsMin: 10, repsMax: 15, restSeconds: 90 },
        { entryId: 'fbb-lunge', exerciseId: 'lib-reverse-lunge', sets: 2, repsMin: 8, repsMax: 12, restSeconds: 90 }
      ]
    },
    {
      id: 'full-body-kettlebell', name: 'Full Body · Kettlebell', split: 'Full Body',
      summary: 'A compact full-body session using one kettlebell for squat, hinge, and press patterns.',
      goals: ['strength', 'general-fitness'], experience: ['beginner', 'experienced'],
      targetMuscles: ['Quads', 'Glutes', 'Hamstrings', 'Front Delts'], requiredEquipment: ['kettlebell'],
      sourceIds: ['acsm-2026', 'split-full-body-2024'],
      exercises: [
        { entryId: 'fbk-squat', exerciseId: 'lib-kettlebell-goblet-squat', sets: 3, repsMin: 8, repsMax: 12, restSeconds: 120 },
        { entryId: 'fbk-hinge', exerciseId: 'lib-kettlebell-deadlift', sets: 3, repsMin: 8, repsMax: 12, restSeconds: 120 },
        { entryId: 'fbk-press', exerciseId: 'lib-kettlebell-overhead-press', sets: 3, repsMin: 8, repsMax: 12, restSeconds: 120 },
        { entryId: 'fbk-swing', exerciseId: 'base-29', sets: 2, repsMin: 10, repsMax: 15, restSeconds: 90 }
      ]
    },
    {
      id: 'upper-hypertrophy', name: 'Upper Body · Muscle Growth', split: 'Upper',
      summary: 'A balanced upper-body session with pressing, pulling, and arm accessories.',
      goals: ['muscle-growth'], experience: ['beginner', 'experienced'],
      targetMuscles: ['Chest', 'Lats', 'Upper Back', 'Shoulders', 'Biceps', 'Triceps'], requiredEquipment: ['barbell', 'bench', 'cable', 'dumbbell'],
      sourceIds: ['acsm-2026', 'split-full-body-2024'],
      exercises: [
        { entryId: 'uh-bench', exerciseId: 'base-18', sets: 3, repsMin: 6, repsMax: 10, restSeconds: 150 },
        { entryId: 'uh-pulldown', exerciseId: 'base-0', sets: 3, repsMin: 8, repsMax: 12, restSeconds: 120 },
        { entryId: 'uh-row', exerciseId: 'base-2', sets: 3, repsMin: 8, repsMax: 12, restSeconds: 120 },
        { entryId: 'uh-lateral', exerciseId: 'base-12', sets: 2, repsMin: 10, repsMax: 15, restSeconds: 90 },
        { entryId: 'uh-curl', exerciseId: 'base-15', sets: 2, repsMin: 8, repsMax: 12, restSeconds: 90 },
        { entryId: 'uh-triceps', exerciseId: 'base-22', sets: 2, repsMin: 8, repsMax: 12, restSeconds: 90 }
      ]
    },
    {
      id: 'lower-hypertrophy', name: 'Lower Body · Muscle Growth', split: 'Lower',
      summary: 'A lower-body session covering knee-dominant, hip-dominant, and calf work.',
      goals: ['muscle-growth'], experience: ['beginner', 'experienced'],
      targetMuscles: ['Quads', 'Glutes', 'Hamstrings', 'Calves'], requiredEquipment: ['barbell', 'machine'],
      sourceIds: ['acsm-2026', 'split-full-body-2024'],
      exercises: [
        { entryId: 'lh-squat', exerciseId: 'base-5', sets: 3, repsMin: 6, repsMax: 10, restSeconds: 150 },
        { entryId: 'lh-rdl', exerciseId: 'base-6', sets: 3, repsMin: 8, repsMax: 12, restSeconds: 150 },
        { entryId: 'lh-press', exerciseId: 'base-7', sets: 2, repsMin: 10, repsMax: 15, restSeconds: 120 },
        { entryId: 'lh-curl', exerciseId: 'base-9', sets: 2, repsMin: 10, repsMax: 15, restSeconds: 90 },
        { entryId: 'lh-calf', exerciseId: 'base-10', sets: 2, repsMin: 10, repsMax: 15, restSeconds: 90 }
      ]
    },
    {
      id: 'push-hypertrophy', name: 'Push · Muscle Growth', split: 'Push',
      summary: 'A chest, shoulder, and triceps session with both compound and isolation work.',
      goals: ['muscle-growth'], experience: ['beginner', 'experienced'],
      targetMuscles: ['Chest', 'Front Delts', 'Side Delts', 'Triceps'], requiredEquipment: ['barbell', 'bench', 'dumbbell', 'cable'],
      sourceIds: ['acsm-2026', 'split-full-body-2024'],
      exercises: [
        { entryId: 'ph-bench', exerciseId: 'base-18', sets: 3, repsMin: 6, repsMax: 10, restSeconds: 150 },
        { entryId: 'ph-incline', exerciseId: 'base-19', sets: 3, repsMin: 8, repsMax: 12, restSeconds: 120 },
        { entryId: 'ph-fly', exerciseId: 'base-20', sets: 2, repsMin: 10, repsMax: 15, restSeconds: 90 },
        { entryId: 'ph-lateral', exerciseId: 'base-12', sets: 2, repsMin: 10, repsMax: 15, restSeconds: 90 },
        { entryId: 'ph-triceps', exerciseId: 'base-22', sets: 3, repsMin: 8, repsMax: 12, restSeconds: 90 }
      ]
    },
    {
      id: 'pull-hypertrophy', name: 'Pull · Muscle Growth', split: 'Pull',
      summary: 'A back and biceps session with horizontal and vertical pulling.',
      goals: ['muscle-growth'], experience: ['beginner', 'experienced'],
      targetMuscles: ['Lats', 'Upper Back', 'Rear Delts', 'Biceps'], requiredEquipment: ['barbell', 'cable', 'dumbbell'],
      sourceIds: ['acsm-2026', 'split-full-body-2024'],
      exercises: [
        { entryId: 'phl-pulldown', exerciseId: 'base-0', sets: 3, repsMin: 8, repsMax: 12, restSeconds: 120 },
        { entryId: 'phl-row', exerciseId: 'base-1', sets: 3, repsMin: 6, repsMax: 10, restSeconds: 150 },
        { entryId: 'phl-cable-row', exerciseId: 'base-2', sets: 2, repsMin: 10, repsMax: 15, restSeconds: 90 },
        { entryId: 'phl-rear-delt', exerciseId: 'base-14', sets: 2, repsMin: 10, repsMax: 15, restSeconds: 90 },
        { entryId: 'phl-curl', exerciseId: 'base-16', sets: 3, repsMin: 8, repsMax: 12, restSeconds: 90 }
      ]
    },
    {
      id: 'legs-hypertrophy', name: 'Legs · Muscle Growth', split: 'Legs',
      summary: 'A leg-focused session that combines squat, hinge, and machine exercises.',
      goals: ['muscle-growth'], experience: ['beginner', 'experienced'],
      targetMuscles: ['Quads', 'Glutes', 'Hamstrings', 'Calves'], requiredEquipment: ['barbell', 'machine'],
      sourceIds: ['acsm-2026', 'split-full-body-2024'],
      exercises: [
        { entryId: 'leg-squat', exerciseId: 'base-5', sets: 3, repsMin: 6, repsMax: 10, restSeconds: 150 },
        { entryId: 'leg-rdl', exerciseId: 'base-6', sets: 3, repsMin: 8, repsMax: 12, restSeconds: 150 },
        { entryId: 'leg-extension', exerciseId: 'base-8', sets: 2, repsMin: 10, repsMax: 15, restSeconds: 90 },
        { entryId: 'leg-curl', exerciseId: 'base-9', sets: 2, repsMin: 10, repsMax: 15, restSeconds: 90 },
        { entryId: 'leg-calf', exerciseId: 'base-10', sets: 2, repsMin: 10, repsMax: 15, restSeconds: 90 }
      ]
    }
  ];

  globalThis.LiftLabPremadeWorkouts = { sources, templates };
})();
