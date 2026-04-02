app.controller('RoutineController', [
    '$scope', '$routeParams', '$location', 'RoutineService', 'ExerciseService',
    function($scope, $routeParams, $location, RoutineService, ExerciseService) {

    $scope.isEditorView = !!$routeParams.id;

    $scope.getExerciseName = function(id) {
        var ex = ExerciseService.getById(id);
        return ex ? ex.name : 'Unknown Exercise';
    };

    // ── LIST MODE (/routines) ──────────────────────────────────────────

    if (!$scope.isEditorView) {
        $scope.routines = RoutineService.getAll();
        $scope.folders = RoutineService.getFolders();
        $scope.selectedFolder = '';

        $scope.filteredRoutines = function() {
            if (!$scope.selectedFolder) return $scope.routines;
            return $scope.routines.filter(function(r) {
                return r.folder === $scope.selectedFolder;
            });
        };

        $scope.selectFolder = function(f) {
            $scope.selectedFolder = ($scope.selectedFolder === f) ? '' : f;
        };

        $scope.createNew = function() {
            $location.path('/routines/edit/new');
        };

        $scope.editRoutine = function(r) {
            $location.path('/routines/edit/' + r.id);
        };

        $scope.deleteRoutine = function(r, $event) {
            $event.stopPropagation();
            if (confirm('Delete "' + r.name + '"?')) {
                RoutineService.delete(r.id);
                $scope.routines = RoutineService.getAll();
                $scope.folders = RoutineService.getFolders();
            }
        };

        $scope.startRoutine = function(routine, $event) {
            $event.stopPropagation();
            var workoutExercises = routine.exercises.map(function(entry) {
                var sets = [];
                for (var i = 0; i < (entry.targetSets || 3); i++) {
                    sets.push({
                        setNumber: i + 1,
                        type: 'normal',
                        weight: entry.targetWeight || null,
                        reps: entry.targetReps || null,
                        completed: false,
                        isPersonalRecord: false
                    });
                }
                return {
                    exerciseId: entry.exerciseId,
                    notes: entry.notes || '',
                    restTimerSeconds: entry.restTimerSeconds || 90,
                    sets: sets
                };
            });

            var workout = {
                id: 'wrk_' + Date.now(),
                routineId: routine.id,
                routineName: routine.name,
                startedAt: new Date().toISOString(),
                exercises: workoutExercises
            };

            RoutineService.updateLastUsed(routine.id);
            sessionStorage.setItem('nexusfit_active_workout', JSON.stringify(workout));
            $location.path('/workout/active');
        };
    }

    // ── EDITOR MODE (/routines/edit/:id) ───────────────────────────────

    if ($scope.isEditorView) {
        if ($routeParams.id === 'new') {
            $scope.routine = { name: '', folder: '', exercises: [], notes: '' };
            $scope.pageTitle = 'New Routine';
        } else {
            var existing = RoutineService.getById($routeParams.id);
            if (existing) {
                $scope.routine = angular.copy(existing);
                $scope.pageTitle = 'Edit Routine';
            } else {
                $location.path('/routines');
                return;
            }
        }

        $scope.folders = RoutineService.getFolders();
        $scope.showExercisePicker = false;
        $scope.exerciseSearch = '';
        $scope.pickerMuscleFilter = '';
        $scope.muscleGroups = ExerciseService.getMuscleGroups();
        $scope.saveError = '';

        $scope.openExercisePicker = function() {
            $scope.showExercisePicker = true;
            $scope.exerciseSearch = '';
            $scope.pickerMuscleFilter = '';
        };

        $scope.closePicker = function() {
            $scope.showExercisePicker = false;
        };

        $scope.selectPickerMuscle = function(m) {
            $scope.pickerMuscleFilter = ($scope.pickerMuscleFilter === m) ? '' : m;
        };

        $scope.getFilteredExercises = function() {
            var results = ExerciseService.search($scope.exerciseSearch);
            if ($scope.pickerMuscleFilter) {
                results = results.filter(function(ex) {
                    return ex.primaryMuscle === $scope.pickerMuscleFilter;
                });
            }
            return results;
        };

        $scope.addExercise = function(ex) {
            $scope.routine.exercises.push({
                exerciseId: ex.id,
                targetSets: 3,
                targetReps: 10,
                targetWeight: 0,
                restTimerSeconds: 90,
                notes: ''
            });
            $scope.closePicker();
        };

        $scope.removeExercise = function(idx) {
            $scope.routine.exercises.splice(idx, 1);
        };

        $scope.moveExercise = function(idx, dir) {
            var newIdx = idx + dir;
            if (newIdx < 0 || newIdx >= $scope.routine.exercises.length) return;
            var temp = $scope.routine.exercises[idx];
            $scope.routine.exercises[idx] = $scope.routine.exercises[newIdx];
            $scope.routine.exercises[newIdx] = temp;
        };

        $scope.saveRoutine = function() {
            if (!$scope.routine.name || !$scope.routine.name.trim()) {
                $scope.saveError = 'Please enter a routine name.';
                return;
            }
            if (!$scope.routine.exercises.length) {
                $scope.saveError = 'Add at least one exercise.';
                return;
            }
            $scope.saveError = '';
            $scope.routine.name = $scope.routine.name.trim();
            RoutineService.save($scope.routine);
            $location.path('/routines');
        };

        $scope.cancel = function() {
            $location.path('/routines');
        };
    }
}]);
