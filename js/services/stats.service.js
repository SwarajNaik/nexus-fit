/**
 * NEXUS FIT - Stats Service
 *
 * Read-only analytics service that computes workout metrics, streaks,
 * muscle distribution, exercise progress, and heatmap data.
 *
 * Depends on WorkoutService (getAll, getById, getRecent, getExerciseHistory)
 * and ExerciseService (getById). All methods gracefully handle null,
 * undefined, or empty data from those services.
 */

app.factory('StatsService', ['WorkoutService', 'ExerciseService',
function(WorkoutService, ExerciseService) {

    // ----- Private Helpers -----

    /**
     * Strip time component from a Date so comparisons are day-level only.
     */
    function normalizeDate(date) {
        var d = new Date(date);
        d.setHours(0, 0, 0, 0);
        return d;
    }

    /**
     * Short label like "Mar 3" for chart axes.
     */
    function formatShortDate(date) {
        var months = ['Jan','Feb','Mar','Apr','May','Jun',
                      'Jul','Aug','Sep','Oct','Nov','Dec'];
        return months[date.getMonth()] + ' ' + date.getDate();
    }

    /**
     * Safely retrieve all workouts as an array (never null).
     */
    function allWorkouts() {
        return WorkoutService.getAll() || [];
    }

    // ----- Public API -----

    var service = {

        // === Week Boundary Helper ===

        /**
         * getWeekStart(date, weekStartDay)
         * Returns midnight of the first day of the week containing `date`.
         *
         * @param  {Date|string} date         - any date in the target week
         * @param  {string}      weekStartDay - 'monday' or 'sunday'
         * @return {Date}
         */
        getWeekStart: function(date, weekStartDay) {
            var d = normalizeDate(new Date(date));
            var day = d.getDay(); // 0=Sun .. 6=Sat

            if (weekStartDay === 'monday') {
                // Monday-based: Sunday wraps to 6 days back
                var diff = (day === 0) ? 6 : day - 1;
                d.setDate(d.getDate() - diff);
            } else {
                // Sunday-based: just subtract the day index
                d.setDate(d.getDate() - day);
            }

            return d;
        },

        // === Overview Stats ===

        /**
         * Total number of workouts ever logged.
         */
        getTotalWorkouts: function() {
            return allWorkouts().length;
        },

        /**
         * Sum of workout.totalVolume across all workouts (weight * reps).
         */
        getTotalVolume: function() {
            return allWorkouts().reduce(function(sum, w) {
                return sum + (w.totalVolume || 0);
            }, 0);
        },

        /**
         * Sum of workout.duration (seconds) across all workouts.
         */
        getTotalDuration: function() {
            return allWorkouts().reduce(function(sum, w) {
                return sum + (w.duration || 0);
            }, 0);
        },

        /**
         * Average workout duration in seconds. Returns 0 when no workouts exist.
         */
        getAverageWorkoutDuration: function() {
            var workouts = allWorkouts();
            if (workouts.length === 0) return 0;

            var total = workouts.reduce(function(sum, w) {
                return sum + (w.duration || 0);
            }, 0);

            return Math.round(total / workouts.length);
        },

        // === Streak Calculations ===

        /**
         * getCurrentStreak(weekStartDay)
         * Consecutive weeks (ending with current or most-recent week) that
         * contain at least one workout. Walks backwards from the current week.
         * If the current week has no workout yet, it is skipped (grace period)
         * so the user's streak is not immediately broken on Monday morning.
         *
         * @param  {string} weekStartDay - 'monday' or 'sunday' (default 'monday')
         * @return {number} streak length in weeks
         */
        getCurrentStreak: function(weekStartDay) {
            weekStartDay = weekStartDay || 'monday';
            var workouts = allWorkouts();
            if (workouts.length === 0) return 0;

            var streak = 0;
            var weeksBack = 0;

            while (true) {
                var range = _weekRange(weeksBack, weekStartDay);

                var found = workouts.some(function(w) {
                    var d = new Date(w.date);
                    return d >= range.start && d <= range.end;
                });

                if (found) {
                    streak++;
                    weeksBack++;
                } else if (weeksBack === 0) {
                    // Current week empty - allow grace, keep checking
                    weeksBack++;
                } else {
                    break;
                }
            }

            return streak;
        },

        /**
         * getLongestStreak(weekStartDay)
         * Longest-ever run of consecutive weeks with >= 1 workout.
         * Scans every week from the earliest workout to the latest.
         *
         * @param  {string} weekStartDay - 'monday' or 'sunday' (default 'monday')
         * @return {number} longest streak in weeks
         */
        getLongestStreak: function(weekStartDay) {
            weekStartDay = weekStartDay || 'monday';
            var workouts = allWorkouts();
            if (workouts.length === 0) return 0;

            // Sort ascending by date to find the full range
            var sorted = workouts.slice().sort(function(a, b) {
                return new Date(a.date) - new Date(b.date);
            });

            var cursor = service.getWeekStart(new Date(sorted[0].date), weekStartDay);
            var lastWeek = service.getWeekStart(new Date(sorted[sorted.length - 1].date), weekStartDay);

            var current = 0;
            var longest = 0;

            while (cursor <= lastWeek) {
                var weekEnd = new Date(cursor);
                weekEnd.setDate(weekEnd.getDate() + 6);
                weekEnd.setHours(23, 59, 59, 999);

                var hasWorkout = workouts.some(function(w) {
                    var d = new Date(w.date);
                    return d >= cursor && d <= weekEnd;
                });

                if (hasWorkout) {
                    current++;
                    if (current > longest) longest = current;
                } else {
                    current = 0;
                }

                // Advance one week
                cursor = new Date(cursor);
                cursor.setDate(cursor.getDate() + 7);
            }

            return longest;
        },

        // === Weekly Time-Series ===

        /**
         * getWorkoutsPerWeek(numWeeks)
         * Returns [{label: 'Mar 3', count: N}] for the last numWeeks weeks
         * (default 12), ordered oldest to newest for chart display.
         */
        getWorkoutsPerWeek: function(numWeeks) {
            numWeeks = numWeeks || 12;
            var workouts = allWorkouts();
            var results = [];

            // Walk from oldest week to newest
            for (var i = numWeeks - 1; i >= 0; i--) {
                var range = _weekRange(i, 'monday');

                var count = workouts.filter(function(w) {
                    var d = new Date(w.date);
                    return d >= range.start && d <= range.end;
                }).length;

                results.push({
                    label: formatShortDate(range.start),
                    count: count
                });
            }

            return results;
        },

        /**
         * getVolumePerWeek(numWeeks)
         * Returns [{label: 'Mar 3', volume: N}] for the last numWeeks weeks
         * (default 12), ordered oldest to newest.
         */
        getVolumePerWeek: function(numWeeks) {
            numWeeks = numWeeks || 12;
            var workouts = allWorkouts();
            var results = [];

            for (var i = numWeeks - 1; i >= 0; i--) {
                var range = _weekRange(i, 'monday');

                var volume = workouts.reduce(function(sum, w) {
                    var d = new Date(w.date);
                    if (d >= range.start && d <= range.end) {
                        return sum + (w.totalVolume || 0);
                    }
                    return sum;
                }, 0);

                results.push({
                    label: formatShortDate(range.start),
                    volume: volume
                });
            }

            return results;
        },

        /**
         * getWorkoutsThisWeek(weekStartDay)
         * Number of workouts in the current week.
         */
        getWorkoutsThisWeek: function(weekStartDay) {
            weekStartDay = weekStartDay || 'monday';
            var workouts = allWorkouts();
            var range = _weekRange(0, weekStartDay);

            return workouts.filter(function(w) {
                var d = new Date(w.date);
                return d >= range.start && d <= range.end;
            }).length;
        },

        // === Muscle Distribution ===

        /**
         * getMuscleDistribution(days)
         * Counts sets per primaryMuscle over the last N days (default 30).
         * Looks up each exercise via ExerciseService.getById() to find its
         * primaryMuscle. Returns e.g. { chest: 24, back: 18 }.
         */
        getMuscleDistribution: function(days) {
            days = days || 30;
            var workouts = allWorkouts();
            var cutoff = new Date();
            cutoff.setDate(cutoff.getDate() - days);
            cutoff.setHours(0, 0, 0, 0);

            var distribution = {};

            workouts.forEach(function(workout) {
                if (new Date(workout.date) < cutoff) return;

                var exercises = workout.exercises || [];
                exercises.forEach(function(entry) {
                    // Look up exercise definition for its muscle group
                    var def = ExerciseService.getById(entry.exerciseId);
                    if (!def) return; // unknown exercise - skip

                    var muscle = def.primaryMuscle || 'Other';
                    var setCount = (entry.sets || []).length;
                    distribution[muscle] = (distribution[muscle] || 0) + setCount;
                });
            });

            return distribution;
        },

        // === Exercise Progress ===

        /**
         * getExerciseProgress(exerciseId)
         * Returns chronological array of per-workout bests:
         *   [{ date, weight, volume, estimated1RM }]
         *
         * Uses WorkoutService.getExerciseHistory() when available, otherwise
         * falls back to scanning all workouts manually.
         *
         * Estimated 1RM uses the Epley formula: weight * (1 + reps / 30)
         */
        getExerciseProgress: function(exerciseId) {
            // Try the dedicated history method first
            var history = WorkoutService.getExerciseHistory(exerciseId);

            // If getExerciseHistory returned something useful, use it
            if (history && history.length > 0) {
                return _buildProgressFromHistory(history);
            }

            // Fallback: scan all workouts manually
            return _buildProgressFromAll(exerciseId);
        },

        // === Heatmap ===

        /**
         * getHeatmapData(days)
         * Returns { muscle: intensity } where intensity is 0-5 based on
         * set counts over the last N days (default 7).
         *
         * Scale: 0 = none, 1 = 1-5 sets, 2 = 6-10, 3 = 11-15,
         *        4 = 16-20, 5 = 21+
         */
        getHeatmapData: function(days) {
            days = days || 7;
            var distribution = service.getMuscleDistribution(days);
            var heatmap = {};

            Object.keys(distribution).forEach(function(muscle) {
                var sets = distribution[muscle];
                if (sets === 0)       heatmap[muscle] = 0;
                else if (sets <= 5)   heatmap[muscle] = 1;
                else if (sets <= 10)  heatmap[muscle] = 2;
                else if (sets <= 15)  heatmap[muscle] = 3;
                else if (sets <= 20)  heatmap[muscle] = 4;
                else                  heatmap[muscle] = 5;
            });

            return heatmap;
        }
    };

    // ----- Internal Helpers (not on public API) -----

    /**
     * Build a { start, end } range for a week N weeks ago.
     */
    function _weekRange(weeksAgo, weekStartDay) {
        var now = new Date();
        var weekStart = service.getWeekStart(now, weekStartDay);

        var start = new Date(weekStart);
        start.setDate(start.getDate() - (weeksAgo * 7));

        var end = new Date(start);
        end.setDate(end.getDate() + 6);
        end.setHours(23, 59, 59, 999);

        return { start: start, end: end };
    }

    /**
     * Build progress array from getExerciseHistory() results.
     * Each history entry is expected to have: date, exercises[].sets[].
     */
    function _buildProgressFromHistory(history) {
        var progress = [];

        // Sort oldest first for chronological output
        var sorted = history.slice().sort(function(a, b) {
            return new Date(a.date) - new Date(b.date);
        });

        sorted.forEach(function(entry) {
            var result = _bestMetrics(entry.sets || []);
            if (result) {
                progress.push({
                    date: entry.date,
                    weight: result.weight,
                    volume: result.volume,
                    estimated1RM: result.estimated1RM
                });
            }
        });

        return progress;
    }

    /**
     * Fallback: scan all workouts to find entries for the given exercise.
     */
    function _buildProgressFromAll(exerciseId) {
        var workouts = allWorkouts();
        var progress = [];

        // Sort oldest first
        var sorted = workouts.slice().sort(function(a, b) {
            return new Date(a.date) - new Date(b.date);
        });

        sorted.forEach(function(workout) {
            var exercises = workout.exercises || [];

            // Find matching exercise entry
            var entry = null;
            for (var i = 0; i < exercises.length; i++) {
                if (exercises[i].exerciseId === exerciseId) {
                    entry = exercises[i];
                    break;
                }
            }

            if (!entry || !entry.sets || entry.sets.length === 0) return;

            var result = _bestMetrics(entry.sets);
            if (result) {
                progress.push({
                    date: workout.date,
                    weight: result.weight,
                    volume: result.volume,
                    estimated1RM: result.estimated1RM
                });
            }
        });

        return progress;
    }

    /**
     * From an array of sets, extract best weight, best single-set volume,
     * and best estimated 1RM (Epley: weight * (1 + reps/30)).
     * Returns null if sets is empty.
     */
    function _bestMetrics(sets) {
        if (!sets || sets.length === 0) return null;

        var bestWeight = 0;
        var bestVolume = 0;
        var best1RM = 0;

        sets.forEach(function(set) {
            var w = set.weight || 0;
            var r = set.reps || 0;
            var vol = w * r;

            if (w > bestWeight) bestWeight = w;
            if (vol > bestVolume) bestVolume = vol;

            // Epley formula
            if (w > 0 && r > 0) {
                var est = w * (1 + r / 30);
                if (est > best1RM) best1RM = est;
            }
        });

        return {
            weight: bestWeight,
            volume: bestVolume,
            estimated1RM: Math.round(best1RM * 10) / 10
        };
    }

    return service;

}]);
