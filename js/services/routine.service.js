/**
 * NEXUS FIT - Routine Service
 *
 * Manages workout routine templates (reusable workout blueprints).
 * A routine defines which exercises to do, target sets/reps/weight,
 * and rest timer durations. Persists data via StorageService.
 */
app.factory('RoutineService', ['StorageService', function(StorageService) {

  var STORAGE_KEY = 'routines';

  // -- Private helpers --

  /** Load all routines from localStorage (or empty array). */
  function loadRoutines() {
    return StorageService.get(STORAGE_KEY) || [];
  }

  /** Save the full routines array to localStorage. */
  function saveRoutines(routines) {
    StorageService.set(STORAGE_KEY, routines);
  }

  // -- Public API --

  var service = {

    /**
     * getAll - Returns all saved routines.
     */
    getAll: function() {
      return loadRoutines();
    },

    /**
     * getById - Find a single routine by ID.
     */
    getById: function(id) {
      var routines = loadRoutines();
      for (var i = 0; i < routines.length; i++) {
        if (routines[i].id === id) return routines[i];
      }
      return null;
    },

    /**
     * save - Create or update a routine.
     * New routines get an auto-generated ID and createdAt timestamp.
     *
     * Routine shape:
     * {
     *   id, name, folder, createdAt, lastUsed,
     *   exercises: [{ exerciseId, targetSets, targetReps,
     *                 targetWeight, restTimerSeconds, notes }]
     * }
     */
    save: function(routine) {
      var routines = loadRoutines();

      // Generate ID and timestamp for new routines
      if (!routine.id) {
        routine.id = 'rtn_' + Date.now();
        routine.createdAt = new Date().toISOString();
      }

      // Upsert: update existing or push new
      var found = false;
      for (var i = 0; i < routines.length; i++) {
        if (routines[i].id === routine.id) {
          routines[i] = routine;
          found = true;
          break;
        }
      }
      if (!found) {
        routines.push(routine);
      }

      saveRoutines(routines);
      return routine;
    },

    /**
     * delete - Remove a routine by ID.
     */
    delete: function(id) {
      var routines = loadRoutines();
      var filtered = routines.filter(function(r) { return r.id !== id; });
      saveRoutines(filtered);
      return filtered.length < routines.length;
    },

    /**
     * getFolders - Extract unique folder names from all routines.
     */
    getFolders: function() {
      var routines = loadRoutines();
      var folders = [];

      routines.forEach(function(r) {
        if (r.folder && folders.indexOf(r.folder) === -1) {
          folders.push(r.folder);
        }
      });

      return folders.sort();
    },

    /**
     * getByFolder - Return all routines in a specific folder.
     */
    getByFolder: function(folder) {
      return loadRoutines().filter(function(r) {
        return r.folder === folder;
      });
    },

    /**
     * updateLastUsed - Set lastUsed timestamp to now for a routine.
     * Called when the user starts a workout from this routine.
     */
    updateLastUsed: function(id) {
      var routines = loadRoutines();

      for (var i = 0; i < routines.length; i++) {
        if (routines[i].id === id) {
          routines[i].lastUsed = new Date().toISOString();
          saveRoutines(routines);
          return routines[i];
        }
      }

      return null;
    }
  };

  return service;
}]);
