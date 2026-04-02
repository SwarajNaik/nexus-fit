/**
 * NEXUS FIT - Workout Service
 *
 * Handles all workout CRUD, volume calculations, exercise history,
 * and personal record (PR) detection. Persists data via StorageService.
 */
app.factory('WorkoutService', ['StorageService', 'ExerciseService',
  function(StorageService, ExerciseService) {

    var STORAGE_KEY = 'workouts';

    // -- Private helpers --

    /** Load all workouts from localStorage (or empty array). */
    function loadWorkouts() {
      return StorageService.get(STORAGE_KEY) || [];
    }

    /** Save the full workouts array to localStorage. */
    function saveWorkouts(workouts) {
      StorageService.set(STORAGE_KEY, workouts);
    }

    /**
     * Epley formula for estimated 1-rep max.
     * 1RM = weight * (1 + reps / 30)
     */
    function calcEpley1RM(weight, reps) {
      if (reps <= 0 || weight <= 0) return 0;
      if (reps === 1) return weight;
      return Math.round(weight * (1 + reps / 30) * 100) / 100;
    }

    // -- Public API --

    var service = {

      /**
       * getAll - Returns all workouts sorted newest-first by date.
       */
      getAll: function() {
        var workouts = loadWorkouts();
        workouts.sort(function(a, b) {
          return new Date(b.date) - new Date(a.date);
        });
        return workouts;
      },

      /**
       * getById - Find a single workout by ID.
       */
      getById: function(id) {
        var all = service.getAll();
        for (var i = 0; i < all.length; i++) {
          if (all[i].id === id) return all[i];
        }
        return undefined;
      },

      /**
       * save - Create or update a workout.
       * Auto-calculates totalVolume, totalSets, and muscleGroups.
       * Runs PR detection before saving.
       */
      save: function(workout) {
        var workouts = loadWorkouts();

        // Generate ID for new workouts
        if (!workout.id) {
          workout.id = 'wkt_' + Date.now();
        }

        // Default date to now
        if (!workout.date) {
          workout.date = new Date().toISOString();
        }

        // Calculate totalVolume: sum of weight * reps for completed sets
        var totalVolume = 0;
        var totalSets = 0;
        var muscleMap = {};

        if (workout.exercises) {
          workout.exercises.forEach(function(ex) {
            if (!ex.sets) return;

            // Look up exercise info for muscle groups
            var info = ExerciseService.getById(ex.exerciseId);
            if (info) {
              if (info.primaryMuscle) { muscleMap[info.primaryMuscle] = true; }
              (info.secondaryMuscles || []).forEach(function(m) { muscleMap[m] = true; });
            }

            ex.sets.forEach(function(set) {
              if (set.completed) {
                totalSets++;
                if (set.weight && set.reps) {
                  totalVolume += set.weight * set.reps;
                }
              }
            });
          });
        }

        workout.totalVolume = totalVolume;
        workout.totalSets = totalSets;
        workout.muscleGroups = Object.keys(muscleMap);

        // Detect and mark personal records
        var prs = service.detectPRs(workout, workouts);
        if (prs && prs.length > 0) {
          prs.forEach(function(pr) {
            var ex = workout.exercises.filter(function(e) {
              return e.exerciseId === pr.exerciseId;
            })[0];
            if (ex && ex.sets[pr.setIndex]) {
              ex.sets[pr.setIndex].isPersonalRecord = true;
            }
          });
        }

        // Upsert: update existing or push new
        var found = false;
        for (var i = 0; i < workouts.length; i++) {
          if (workouts[i].id === workout.id) {
            workouts[i] = workout;
            found = true;
            break;
          }
        }
        if (!found) {
          workouts.push(workout);
        }

        saveWorkouts(workouts);
        return workout;
      },

      /**
       * delete - Remove a workout by ID.
       */
      delete: function(id) {
        var workouts = loadWorkouts();
        var filtered = workouts.filter(function(w) { return w.id !== id; });
        saveWorkouts(filtered);
        return filtered.length < workouts.length;
      },

      /**
       * getRecent - Returns the N most recent workouts (default 5).
       */
      getRecent: function(n) {
        return service.getAll().slice(0, n || 5);
      },

      /**
       * getByDateRange - Filter workouts between start and end dates (inclusive).
       */
      getByDateRange: function(start, end) {
        var startMs = new Date(start).getTime();
        var endMs = new Date(end).getTime();

        return service.getAll().filter(function(w) {
          var t = new Date(w.date).getTime();
          return t >= startMs && t <= endMs;
        });
      },

      /**
       * getExerciseHistory - Collect {date, sets} for a given exerciseId
       * across all workouts. Sorted newest-first.
       */
      getExerciseHistory: function(exerciseId) {
        var workouts = service.getAll(); // already newest-first
        var history = [];

        workouts.forEach(function(workout) {
          if (!workout.exercises) return;
          workout.exercises.forEach(function(ex) {
            if (ex.exerciseId === exerciseId) {
              history.push({
                date: workout.date,
                workoutId: workout.id,
                workoutTitle: workout.title,
                sets: ex.sets || []
              });
            }
          });
        });

        return history;
      },

      /**
       * getPersonalRecords - Find all-time bests for a specific exercise.
       * Returns { weight, volume, reps, estimated1RM } each with value/date.
       */
      getPersonalRecords: function(exerciseId) {
        var workouts = loadWorkouts();
        var records = {
          weight: null,
          volume: null,
          reps: null,
          estimated1RM: null
        };

        workouts.forEach(function(workout) {
          if (!workout.exercises) return;
          workout.exercises.forEach(function(ex) {
            if (ex.exerciseId !== exerciseId || !ex.sets) return;

            ex.sets.forEach(function(set) {
              if (!set.completed) return;
              var w = set.weight || 0;
              var r = set.reps || 0;

              // Best weight (heaviest with at least 1 rep)
              if (w > 0 && r >= 1 && (!records.weight || w > records.weight.value)) {
                records.weight = { value: w, reps: r, date: workout.date, workoutId: workout.id };
              }

              // Best single-set volume (weight * reps)
              var vol = w * r;
              if (vol > 0 && (!records.volume || vol > records.volume.value)) {
                records.volume = { value: vol, weight: w, reps: r, date: workout.date, workoutId: workout.id };
              }

              // Most reps in a single set
              if (r > 0 && (!records.reps || r > records.reps.value)) {
                records.reps = { value: r, weight: w, date: workout.date, workoutId: workout.id };
              }

              // Best estimated 1RM (Epley)
              var est = calcEpley1RM(w, r);
              if (est > 0 && (!records.estimated1RM || est > records.estimated1RM.value)) {
                records.estimated1RM = { value: est, weight: w, reps: r, date: workout.date, workoutId: workout.id };
              }
            });
          });
        });

        return records;
      },

      /**
       * getAllPRs - Loop all workouts, find sets with isPersonalRecord:true.
       * Returns array with exercise info attached.
       */
      getAllPRs: function() {
        var workouts = loadWorkouts();
        var allPRs = [];

        workouts.forEach(function(workout) {
          if (!workout.exercises) return;
          workout.exercises.forEach(function(ex) {
            if (!ex.sets) return;
            ex.sets.forEach(function(set, setIndex) {
              if (set.isPersonalRecord) {
                var info = ExerciseService.getById(ex.exerciseId);
                allPRs.push({
                  exerciseId: ex.exerciseId,
                  exerciseName: info ? info.name : ex.exerciseId,
                  setIndex: setIndex,
                  weight: set.weight,
                  reps: set.reps,
                  date: workout.date,
                  workoutId: workout.id,
                  workoutTitle: workout.title
                });
              }
            });
          });
        });

        // Sort newest-first
        allPRs.sort(function(a, b) {
          return new Date(b.date) - new Date(a.date);
        });

        return allPRs;
      },

      /**
       * detectPRs - For each exercise in workout, compare sets against
       * all previous workouts. Mark isPersonalRecord:true if weight PR,
       * volume PR, or 1RM PR.
       *
       * Returns array of { exerciseId, setIndex, type, value, previousBest }.
       */
      detectPRs: function(workout, existingWorkouts) {
        if (!workout || !workout.exercises) return [];

        // Use provided workouts or load from storage
        var previous = (existingWorkouts || loadWorkouts()).filter(function(w) {
          return w.id !== workout.id; // exclude current workout
        });

        var prs = [];

        workout.exercises.forEach(function(exercise) {
          if (!exercise.sets) return;

          // Step 1: Build historical bests for this exercise
          var bestWeight = 0;
          var bestVolume = 0;
          var best1RM = 0;

          previous.forEach(function(prevW) {
            if (!prevW.exercises) return;
            prevW.exercises.forEach(function(prevEx) {
              if (prevEx.exerciseId !== exercise.exerciseId || !prevEx.sets) return;
              prevEx.sets.forEach(function(s) {
                if (!s.completed) return;
                var w = s.weight || 0;
                var r = s.reps || 0;

                if (w > bestWeight && r >= 1) bestWeight = w;

                var vol = w * r;
                if (vol > bestVolume) bestVolume = vol;

                var est = calcEpley1RM(w, r);
                if (est > best1RM) best1RM = est;
              });
            });
          });

          // Step 2: Check each set in current workout against bests
          exercise.sets.forEach(function(set, setIndex) {
            if (!set.completed) return;
            var w = set.weight || 0;
            var r = set.reps || 0;

            // Weight PR
            if (w > bestWeight && r >= 1 && w > 0) {
              prs.push({ exerciseId: exercise.exerciseId, setIndex: setIndex, type: 'weight', value: w, previousBest: bestWeight, date: workout.date });
              bestWeight = w; // update so next set doesn't also count
            }

            // Volume PR (single set)
            var vol = w * r;
            if (vol > bestVolume && vol > 0) {
              prs.push({ exerciseId: exercise.exerciseId, setIndex: setIndex, type: 'volume', value: vol, previousBest: bestVolume, date: workout.date });
              bestVolume = vol;
            }

            // 1RM PR (Epley)
            var est = calcEpley1RM(w, r);
            if (est > best1RM && est > 0) {
              prs.push({ exerciseId: exercise.exerciseId, setIndex: setIndex, type: '1rm', value: est, previousBest: best1RM, date: workout.date });
              best1RM = est;
            }
          });
        });

        return prs;
      }
    };

    return service;
}]);
