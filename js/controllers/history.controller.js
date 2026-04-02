app.controller('HistoryController', [
    '$scope', '$location', 'WorkoutService', 'ExerciseService',
    function($scope, $location, WorkoutService, ExerciseService) {

        // Data
        $scope.workouts = [];
        $scope.searchQuery = '';
        $scope.filterMuscle = '';
        $scope.muscleGroups = ExerciseService.getMuscleGroups();

        function loadWorkouts() {
            $scope.workouts = WorkoutService.getAll();
        }
        loadWorkouts();

        // Exercise name cache
        var nameCache = {};
        $scope.getExerciseName = function(id) {
            if (nameCache[id]) return nameCache[id];
            var ex = ExerciseService.getById(id);
            nameCache[id] = ex ? ex.name : 'Unknown Exercise';
            return nameCache[id];
        };

        // Filtered workouts
        $scope.filteredWorkouts = function() {
            var query = ($scope.searchQuery || '').toLowerCase();
            var muscle = $scope.filterMuscle || '';

            return $scope.workouts.filter(function(w) {
                if (query) {
                    var title = (w.title || '').toLowerCase();
                    if (title.indexOf(query) === -1) return false;
                }
                if (muscle) {
                    var muscles = w.muscleGroups || [];
                    if (muscles.indexOf(muscle) === -1) return false;
                }
                return true;
            });
        };

        // Toggle expand
        $scope.toggleExpand = function(w) {
            w.expanded = !w.expanded;
        };

        // Delete workout
        $scope.deleteWorkout = function(w, $event) {
            if ($event) $event.stopPropagation();
            if (!confirm('Delete "' + (w.title || 'Workout') + '"? This cannot be undone.')) return;
            WorkoutService.delete(w.id);
            loadWorkouts();
        };

        // Repeat workout
        $scope.repeatWorkout = function(w) {
            var template = {
                title: w.title || 'Repeated Workout',
                exercises: []
            };

            (w.exercises || []).forEach(function(ex) {
                var setCount = (ex.sets && ex.sets.length) ? ex.sets.length : 3;
                var blankSets = [];
                for (var i = 0; i < setCount; i++) {
                    blankSets.push({ weight: 0, reps: 0, completed: false });
                }
                template.exercises.push({
                    exerciseId: ex.exerciseId,
                    sets: blankSets
                });
            });

            sessionStorage.setItem('nexusfit_repeatWorkout', JSON.stringify(template));
            $location.path('/workout/active');
        };

        // Set muscle filter
        $scope.setFilter = function(muscle) {
            $scope.filterMuscle = ($scope.filterMuscle === muscle) ? '' : muscle;
        };

        // Exercise summary for compact view
        $scope.getExerciseSummary = function(workout) {
            if (!workout.exercises || !workout.exercises.length) return '';
            return workout.exercises.map(function(ex) {
                var name = $scope.getExerciseName(ex.exerciseId);
                var sets = (ex.sets || []).filter(function(s) { return s.completed; }).length;
                return sets + ' \u00d7 ' + name;
            }).join(', ');
        };

        // Check if workout has any PRs
        $scope.hasPRs = function(workout) {
            if (!workout || !workout.exercises) return false;
            return workout.exercises.some(function(ex) {
                if (!ex.sets) return false;
                return ex.sets.some(function(s) { return s.isPersonalRecord === true; });
            });
        };
    }
]);
