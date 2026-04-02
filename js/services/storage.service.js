/**
 * NEXUS FIT - Storage Service
 *
 * AngularJS Concept: FACTORY
 * --------------------------
 * A factory is a design pattern in AngularJS for creating reusable services.
 * We call app.factory('ServiceName', [...]) to register it with the module.
 * The factory function runs ONCE (singleton pattern) and returns an object
 * whose methods are available everywhere the service is injected.
 *
 * AngularJS Concept: DEPENDENCY INJECTION (DI)
 * ---------------------------------------------
 * The array syntax ['$window', function($window) { ... }] is called
 * "inline array annotation". It tells AngularJS's injector which
 * dependencies to provide. $window is Angular's wrapper around the
 * browser's window object -- we use it instead of accessing window
 * directly so the code is testable and consistent.
 *
 * AngularJS Concept: SINGLETON
 * ----------------------------
 * Once this factory function executes, the returned object is cached.
 * Every controller/service that injects 'StorageService' gets the
 * exact same instance. This is perfect for shared state like storage.
 */

/* global app */

app.factory('StorageService', ['$window', function ($window) {

    // ---------------------------------------------------------------
    // All keys in localStorage are prefixed to avoid collisions with
    // other apps that might share the same domain (e.g. localhost).
    // ---------------------------------------------------------------
    var PREFIX = 'nexusfit_';

    // ===============================================================
    //  CORE CRUD HELPERS
    // ===============================================================

    /**
     * get(key) - Retrieve and parse a value from localStorage.
     * Returns null if the key doesn't exist or if parsing fails.
     */
    function get(key) {
        try {
            var raw = $window.localStorage.getItem(PREFIX + key);
            if (raw === null || raw === undefined) { return null; }
            return JSON.parse(raw);
        } catch (e) {
            console.warn('StorageService.get error for key "' + key + '":', e);
            return null;
        }
    }

    /**
     * set(key, data) - Stringify and save data to localStorage.
     * Returns true on success, false on failure (e.g. quota exceeded).
     */
    function set(key, data) {
        try {
            $window.localStorage.setItem(PREFIX + key, JSON.stringify(data));
            return true;
        } catch (e) {
            console.warn('StorageService.set error for key "' + key + '":', e);
            return false;
        }
    }

    /**
     * remove(key) - Delete a single key from localStorage.
     */
    function remove(key) {
        try {
            $window.localStorage.removeItem(PREFIX + key);
            return true;
        } catch (e) {
            console.warn('StorageService.remove error for key "' + key + '":', e);
            return false;
        }
    }

    // ===============================================================
    //  DATE HELPERS  (used only inside this service)
    // ===============================================================

    /** Return an ISO date string for N days ago from today. */
    function daysAgo(n) {
        var d = new Date();
        d.setDate(d.getDate() - n);
        return d.toISOString();
    }

    /** Today as YYYY-MM-DD */
    function todayStr() {
        return new Date().toISOString().split('T')[0];
    }

    // ===============================================================
    //  SEED: DEMO WORKOUTS
    // ===============================================================

    /**
     * Build a single workout object.
     *  - title       : human-readable name
     *  - daysBack    : how many days ago this workout happened
     *  - exerciseList: array of { id, sets: [[weight, reps], ...] }
     */
    function buildWorkout(title, daysBack, exerciseList) {
        try {
            var ts = Date.now() - daysBack * 86400000 + Math.floor(Math.random() * 3600000);
            var exercises = [];
            var totalVolume = 0;
            var totalSets = 0;

            for (var i = 0; i < exerciseList.length; i++) {
                var ex = exerciseList[i];
                var sets = [];
                for (var s = 0; s < ex.sets.length; s++) {
                    var w = ex.sets[s][0];
                    var r = ex.sets[s][1];
                    totalVolume += w * r;
                    totalSets += 1;
                    sets.push({
                        setNumber: s + 1,
                        type: 'normal',
                        weight: w,
                        reps: r,
                        completed: true,
                        isPersonalRecord: false
                    });
                }
                exercises.push({
                    exerciseId: ex.id,
                    notes: '',
                    restTimerSeconds: 90,
                    sets: sets
                });
            }

            // Duration between 2700 and 4800 seconds (45-80 min)
            var duration = 2700 + Math.floor(Math.random() * 2100);

            // Derive muscle groups from exercise IDs
            var muscleMap = {
                bench_press_barbell: 'chest',
                incline_bench_press_dumbbell: 'chest',
                overhead_press_barbell: 'shoulders',
                lateral_raise_dumbbell: 'shoulders',
                tricep_pushdown: 'arms',
                deadlift_barbell: 'back',
                pull_up: 'back',
                bent_over_row_barbell: 'back',
                bicep_curl_barbell: 'arms',
                face_pull: 'shoulders',
                squat_barbell: 'legs',
                romanian_deadlift: 'legs',
                leg_press: 'legs',
                leg_curl: 'legs',
                calf_raise_standing: 'legs'
            };

            var muscleSet = {};
            for (var m = 0; m < exerciseList.length; m++) {
                var mg = muscleMap[exerciseList[m].id];
                if (mg) { muscleSet[mg] = true; }
            }
            var muscleGroups = Object.keys(muscleSet);

            return {
                id: 'wkt_' + ts,
                title: title,
                date: daysAgo(daysBack),
                duration: duration,
                notes: '',
                exercises: exercises,
                muscleGroups: muscleGroups,
                totalVolume: totalVolume,
                totalSets: totalSets
            };
        } catch (e) {
            console.warn('StorageService.buildWorkout error:', e);
            return null;
        }
    }

    /**
     * seedDemoData() - Populate storage with realistic demo workouts,
     * routines, and body measurements so the app isn't empty on first load.
     * Only runs when the workouts array is empty.
     */
    function seedDemoData() {
        try {
            var existingWorkouts = get('workouts');
            if (existingWorkouts && existingWorkouts.length > 0) { return; }

            // ----------------------------------------------------------
            //  PUSH DAY template
            // ----------------------------------------------------------
            var pushExercises = [
                { id: 'bench_press_barbell',          sets: [[80, 10], [85, 8], [90, 6], [85, 8]] },
                { id: 'incline_bench_press_dumbbell',  sets: [[30, 10], [32, 9], [34, 8]] },
                { id: 'overhead_press_barbell',        sets: [[50, 10], [55, 8], [55, 7]] },
                { id: 'lateral_raise_dumbbell',        sets: [[12, 12], [12, 12], [14, 10]] },
                { id: 'tricep_pushdown',               sets: [[25, 12], [27, 11], [30, 10]] }
            ];

            // ----------------------------------------------------------
            //  PULL DAY template
            // ----------------------------------------------------------
            var pullExercises = [
                { id: 'deadlift_barbell',       sets: [[100, 8], [110, 6], [120, 5], [110, 6]] },
                { id: 'pull_up',                sets: [[0, 10], [0, 9], [0, 8]] },
                { id: 'bent_over_row_barbell',  sets: [[60, 10], [65, 8], [70, 7]] },
                { id: 'bicep_curl_barbell',     sets: [[25, 12], [27, 10], [30, 8]] },
                { id: 'face_pull',              sets: [[15, 15], [17, 12], [17, 12]] }
            ];

            // ----------------------------------------------------------
            //  LEG DAY template
            // ----------------------------------------------------------
            var legExercises = [
                { id: 'squat_barbell',       sets: [[80, 10], [90, 8], [100, 6], [90, 8]] },
                { id: 'romanian_deadlift',   sets: [[70, 10], [75, 9], [80, 8]] },
                { id: 'leg_press',           sets: [[140, 12], [160, 10], [180, 8]] },
                { id: 'leg_curl',            sets: [[35, 12], [40, 10], [40, 10]] },
                { id: 'calf_raise_standing', sets: [[60, 15], [65, 12], [70, 12]] }
            ];

            // ----------------------------------------------------------
            //  Build 12 workouts spread across 3 weeks (21 days)
            // ----------------------------------------------------------
            var workouts = [
                // Week 1  (18-21 days ago)
                buildWorkout('Push Day',  20, pushExercises),
                buildWorkout('Pull Day',  19, pullExercises),
                buildWorkout('Leg Day',   17, legExercises),
                buildWorkout('Push Day',  16, pushExercises),

                // Week 2  (10-14 days ago)
                buildWorkout('Pull Day',  13, pullExercises),
                buildWorkout('Leg Day',   12, legExercises),
                buildWorkout('Push Day',  10, pushExercises),
                buildWorkout('Pull Day',   9, pullExercises),

                // Week 3  (1-7 days ago -- recent)
                buildWorkout('Leg Day',    6, legExercises),
                buildWorkout('Push Day',   4, pushExercises),
                buildWorkout('Pull Day',   3, pullExercises),
                buildWorkout('Leg Day',    1, legExercises)
            ];

            set('workouts', workouts);

            // ----------------------------------------------------------
            //  ROUTINES  (Push / Pull / Legs inside a "PPL" folder)
            // ----------------------------------------------------------
            var now = new Date().toISOString();
            var routines = [
                {
                    id: 'rtn_' + (Date.now()),
                    name: 'Push Day',
                    folder: 'PPL',
                    createdAt: now,
                    lastUsed: now,
                    exercises: [
                        { exerciseId: 'bench_press_barbell',         targetSets: 4, targetReps: 10, targetWeight: 80,  restTimerSeconds: 90, notes: '' },
                        { exerciseId: 'incline_bench_press_dumbbell', targetSets: 3, targetReps: 10, targetWeight: 30,  restTimerSeconds: 90, notes: '' },
                        { exerciseId: 'overhead_press_barbell',       targetSets: 3, targetReps: 10, targetWeight: 50,  restTimerSeconds: 90, notes: '' },
                        { exerciseId: 'lateral_raise_dumbbell',       targetSets: 3, targetReps: 12, targetWeight: 12,  restTimerSeconds: 60, notes: '' },
                        { exerciseId: 'tricep_pushdown',              targetSets: 3, targetReps: 12, targetWeight: 25,  restTimerSeconds: 60, notes: '' }
                    ]
                },
                {
                    id: 'rtn_' + (Date.now() + 1),
                    name: 'Pull Day',
                    folder: 'PPL',
                    createdAt: now,
                    lastUsed: now,
                    exercises: [
                        { exerciseId: 'deadlift_barbell',       targetSets: 4, targetReps: 8,  targetWeight: 100, restTimerSeconds: 120, notes: '' },
                        { exerciseId: 'pull_up',                targetSets: 3, targetReps: 10, targetWeight: 0,   restTimerSeconds: 90,  notes: '' },
                        { exerciseId: 'bent_over_row_barbell',  targetSets: 3, targetReps: 10, targetWeight: 60,  restTimerSeconds: 90,  notes: '' },
                        { exerciseId: 'bicep_curl_barbell',     targetSets: 3, targetReps: 12, targetWeight: 25,  restTimerSeconds: 60,  notes: '' },
                        { exerciseId: 'face_pull',              targetSets: 3, targetReps: 15, targetWeight: 15,  restTimerSeconds: 60,  notes: '' }
                    ]
                },
                {
                    id: 'rtn_' + (Date.now() + 2),
                    name: 'Leg Day',
                    folder: 'PPL',
                    createdAt: now,
                    lastUsed: null,
                    exercises: [
                        { exerciseId: 'squat_barbell',       targetSets: 4, targetReps: 10, targetWeight: 80,  restTimerSeconds: 120, notes: '' },
                        { exerciseId: 'romanian_deadlift',   targetSets: 3, targetReps: 10, targetWeight: 70,  restTimerSeconds: 90,  notes: '' },
                        { exerciseId: 'leg_press',           targetSets: 3, targetReps: 12, targetWeight: 140, restTimerSeconds: 90,  notes: '' },
                        { exerciseId: 'leg_curl',            targetSets: 3, targetReps: 12, targetWeight: 35,  restTimerSeconds: 60,  notes: '' },
                        { exerciseId: 'calf_raise_standing', targetSets: 3, targetReps: 15, targetWeight: 60,  restTimerSeconds: 60,  notes: '' }
                    ]
                }
            ];

            set('routines', routines);

            // ----------------------------------------------------------
            //  BODY MEASUREMENTS  (3 entries across 3 weeks)
            // ----------------------------------------------------------
            var measurements = [
                {
                    id: 'msr_' + (Date.now() - 1814400000),
                    date: daysAgo(21),
                    weight: 78.5,
                    bodyFat: 16.2,
                    chest: 101,
                    waist: 83,
                    hips: 97,
                    bicepLeft: 35,
                    bicepRight: 35.5,
                    thighLeft: 58,
                    thighRight: 58.5,
                    notes: 'Starting measurements'
                },
                {
                    id: 'msr_' + (Date.now() - 907200000),
                    date: daysAgo(10),
                    weight: 78.0,
                    bodyFat: 15.8,
                    chest: 101.5,
                    waist: 82.5,
                    hips: 97,
                    bicepLeft: 35.2,
                    bicepRight: 35.7,
                    thighLeft: 58.2,
                    thighRight: 58.7,
                    notes: ''
                },
                {
                    id: 'msr_' + Date.now(),
                    date: daysAgo(1),
                    weight: 77.4,
                    bodyFat: 15.5,
                    chest: 102,
                    waist: 82,
                    hips: 96.5,
                    bicepLeft: 35.5,
                    bicepRight: 36,
                    thighLeft: 58.5,
                    thighRight: 59,
                    notes: 'Good progress this month'
                }
            ];

            set('measurements', measurements);

        } catch (e) {
            console.warn('StorageService.seedDemoData error:', e);
        }
    }

    // ===============================================================
    //  INITIALIZATION
    // ===============================================================

    /**
     * initDefaults() - Set default values for every key the app needs.
     * Uses a "set only if missing" approach so existing user data is
     * never overwritten. If everything was freshly created (first load),
     * we also seed demo data so the app looks populated.
     */
    function initDefaults() {
        try {
            if (get('profile') === null) {
                set('profile', {
                    name: 'Nexus User',
                    joinDate: todayStr(),
                    bio: '',
                    units: 'kg',
                    weekStartDay: 'monday',
                    defaultRestTimer: 90,
                    accentColor: 'blue',
                    weeklyGoal: 4
                });
            }

            if (get('workouts') === null)        { set('workouts', []); }
            if (get('routines') === null)         { set('routines', []); }
            if (get('measurements') === null)     { set('measurements', []); }
            if (get('customExercises') === null)  { set('customExercises', []); }

            // Seed demo data on fresh installs so the app isn't empty
            seedDemoData();
        } catch (e) {
            console.warn('StorageService.initDefaults error:', e);
        }
    }

    // ===============================================================
    //  IMPORT / EXPORT / UTILITY
    // ===============================================================

    /**
     * exportData() - Collect all nexusfit_ data into a single JSON string
     * suitable for backup / download.
     */
    function exportData() {
        try {
            var data = {
                profile:         get('profile'),
                workouts:        get('workouts'),
                routines:        get('routines'),
                measurements:    get('measurements'),
                customExercises: get('customExercises')
            };
            return JSON.stringify(data);
        } catch (e) {
            console.warn('StorageService.exportData error:', e);
            return '{}';
        }
    }

    /**
     * importData(jsonStr) - Parse a JSON backup string and restore all
     * keys into localStorage. Returns true on success, false on failure.
     */
    function importData(jsonStr) {
        try {
            var data = JSON.parse(jsonStr);
            if (data.profile)         { set('profile', data.profile); }
            if (data.workouts)        { set('workouts', data.workouts); }
            if (data.routines)        { set('routines', data.routines); }
            if (data.measurements)    { set('measurements', data.measurements); }
            if (data.customExercises) { set('customExercises', data.customExercises); }
            return true;
        } catch (e) {
            console.warn('StorageService.importData error:', e);
            return false;
        }
    }

    /**
     * getStorageSize() - Calculate approximate KB used by all nexusfit_
     * keys in localStorage.
     */
    function getStorageSize() {
        try {
            var total = 0;
            for (var i = 0; i < $window.localStorage.length; i++) {
                var key = $window.localStorage.key(i);
                if (key && key.indexOf(PREFIX) === 0) {
                    var val = $window.localStorage.getItem(key) || '';
                    total += key.length + val.length;
                }
            }
            // Return KB rounded to 2 decimal places
            return Math.round(total / 1024 * 100) / 100;
        } catch (e) {
            console.warn('StorageService.getStorageSize error:', e);
            return 0;
        }
    }

    /**
     * clear() - Remove ALL nexusfit_ keys from localStorage.
     * Useful for a "reset app" feature.
     */
    function clear() {
        try {
            // Collect keys first, then remove -- avoids index shifting
            // during iteration which would cause skipped keys.
            var keysToRemove = [];
            for (var i = 0; i < $window.localStorage.length; i++) {
                var key = $window.localStorage.key(i);
                if (key && key.indexOf(PREFIX) === 0) {
                    keysToRemove.push(key);
                }
            }
            for (var j = 0; j < keysToRemove.length; j++) {
                $window.localStorage.removeItem(keysToRemove[j]);
            }
            return true;
        } catch (e) {
            console.warn('StorageService.clear error:', e);
            return false;
        }
    }

    // ===============================================================
    //  PUBLIC API
    // ===============================================================
    // The object returned here becomes the 'StorageService' singleton.
    // Any controller or service that injects StorageService can call
    // these methods, e.g. StorageService.get('workouts').

    return {
        get:            get,
        set:            set,
        remove:         remove,
        initDefaults:   initDefaults,
        seedDemoData:   seedDemoData,
        exportData:     exportData,
        importData:     importData,
        getStorageSize: getStorageSize,
        clear:          clear
    };

}]);
