app.controller('LogController', [
    '$scope', '$location',
    'WorkoutService', 'ExerciseService', 'TimerService', 'StorageService',
    function($scope, $location,
             WorkoutService, ExerciseService, TimerService, StorageService) {

    // --- View flag ---
    $scope.isActiveWorkout = true;

    // --- Load or create workout ---
    var saved = sessionStorage.getItem('nexusfit_active_workout');
    if (saved) {
        try { $scope.workout = JSON.parse(saved); } catch (e) { $scope.workout = null; }
    }
    if (!$scope.workout) {
        $scope.workout = {
            title: 'Workout',
            exercises: [],
            startTime: new Date().toISOString(),
            notes: ''
        };
    }

    // --- Duration stopwatch ---
    $scope.workoutDuration = 0;
    var durationTimer = TimerService.startStopwatch(function(elapsed) {
        $scope.workoutDuration = elapsed;
    });

    // --- UI state ---
    $scope.showExercisePicker = false;
    $scope.showRestTimer = false;

    var profile = StorageService.get('profile');
    $scope.restTimerDuration = (profile && profile.defaultRestTimer) || 90;
    $scope.restTimerRemaining = 0;

    // --- Exercise picker state ---
    $scope.exerciseSearch = '';
    $scope.filterMuscle = '';
    $scope.muscleGroups = ExerciseService.getMuscleGroups();

    // --- Helpers ---
    $scope.formatTime = function(s) {
        return TimerService.formatTime(s);
    };

    $scope.getExerciseName = function(id) {
        var ex = ExerciseService.getById(id);
        return ex ? ex.name : id;
    };

    $scope.getExerciseData = function(id) {
        return ExerciseService.getById(id);
    };

    // --- Exercise management ---
    $scope.addExercise = function(exercise) {
        if (!exercise || !exercise.id) return;
        $scope.workout.exercises.push({
            exerciseId: exercise.id,
            notes: '',
            restTimerSeconds: 90,
            sets: [{
                setNumber: 1,
                type: 'normal',
                weight: null,
                reps: null,
                completed: false,
                isPersonalRecord: false
            }]
        });
        $scope.showExercisePicker = false;
    };

    $scope.removeExercise = function(idx) {
        var name = $scope.getExerciseName($scope.workout.exercises[idx].exerciseId);
        if (confirm('Remove ' + name + '?')) {
            $scope.workout.exercises.splice(idx, 1);
        }
    };

    // --- Set management ---
    $scope.addSet = function(exIdx) {
        var exercise = $scope.workout.exercises[exIdx];
        if (!exercise) return;
        var lastSet = exercise.sets[exercise.sets.length - 1];
        exercise.sets.push({
            setNumber: exercise.sets.length + 1,
            type: 'normal',
            weight: lastSet ? lastSet.weight : null,
            reps: null,
            completed: false,
            isPersonalRecord: false
        });
    };

    $scope.removeSet = function(exIdx, setIdx) {
        var exercise = $scope.workout.exercises[exIdx];
        if (!exercise || exercise.sets.length <= 1) return;
        exercise.sets.splice(setIdx, 1);
    };

    $scope.completeSet = function(exIdx, setIdx) {
        var set = $scope.workout.exercises[exIdx].sets[setIdx];
        set.completed = !set.completed;
        if (set.completed) {
            $scope.startRestTimer();
        }
    };

    $scope.toggleSetType = function(exIdx, setIdx) {
        var types = ['normal', 'warmup', 'drop', 'failure'];
        var set = $scope.workout.exercises[exIdx].sets[setIdx];
        var i = types.indexOf(set.type);
        set.type = types[(i + 1) % types.length];
    };

    $scope.getSetTypeLabel = function(type) {
        return { warmup: 'W', drop: 'D', failure: 'F' }[type] || '';
    };

    // --- Exercise picker ---
    $scope.openExercisePicker = function() {
        $scope.exerciseSearch = '';
        $scope.filterMuscle = '';
        $scope.showExercisePicker = true;
    };

    $scope.closeExercisePicker = function() {
        $scope.showExercisePicker = false;
    };

    $scope.getFilteredExercises = function() {
        var all = ExerciseService.getAll();
        var q = ($scope.exerciseSearch || '').toLowerCase();
        var muscle = $scope.filterMuscle;

        // Build set of exercise IDs already in workout
        var inWorkout = {};
        $scope.workout.exercises.forEach(function(e) { inWorkout[e.exerciseId] = true; });

        return all.filter(function(ex) {
            if (inWorkout[ex.id]) return false;
            if (q && ex.name.toLowerCase().indexOf(q) === -1) return false;
            if (muscle && ex.primaryMuscle !== muscle) return false;
            return true;
        });
    };

    $scope.selectMuscleFilter = function(m) {
        $scope.filterMuscle = ($scope.filterMuscle === m) ? '' : m;
    };

    // --- Previous data ---
    $scope.getPreviousData = function(exerciseId, setIdx) {
        var history = WorkoutService.getExerciseHistory(exerciseId);
        if (!history || history.length === 0) return null;
        var last = history[0];
        if (last.sets && last.sets[setIdx]) {
            return last.sets[setIdx];
        }
        return null;
    };

    $scope.formatPreviousData = function(exerciseId, setIdx) {
        var prev = $scope.getPreviousData(exerciseId, setIdx);
        if (!prev) return '-';
        return (prev.weight || 0) + ' x ' + (prev.reps || 0);
    };

    // --- Rest timer ---
    var restTimer = null;

    $scope.startRestTimer = function() {
        $scope.restTimerRemaining = $scope.restTimerDuration;
        $scope.showRestTimer = true;
        if (restTimer) TimerService.stop(restTimer);
        restTimer = TimerService.startCountdown($scope.restTimerDuration,
            function(remaining) {
                $scope.restTimerRemaining = remaining;
            },
            function() {
                $scope.onRestComplete();
            }
        );
    };

    $scope.skipRestTimer = function() {
        if (restTimer) TimerService.stop(restTimer);
        restTimer = null;
        $scope.showRestTimer = false;
    };

    $scope.onRestComplete = function() {
        TimerService.playBeep();
        restTimer = null;
        $scope.showRestTimer = false;
    };

    // --- Finish / discard ---
    $scope.finishWorkout = function() {
        TimerService.stop(durationTimer);
        if (restTimer) TimerService.stop(restTimer);

        $scope.workout.duration = $scope.workoutDuration;
        $scope.workout.date = $scope.workout.startTime;

        WorkoutService.save($scope.workout);
        sessionStorage.removeItem('nexusfit_active_workout');
        $location.path('/dashboard');
    };

    $scope.discardWorkout = function() {
        if (confirm('Discard workout?')) {
            TimerService.stop(durationTimer);
            if (restTimer) TimerService.stop(restTimer);
            sessionStorage.removeItem('nexusfit_active_workout');
            $location.path('/dashboard');
        }
    };

    // --- Auto-save ---
    $scope.$watch('workout', function() {
        sessionStorage.setItem('nexusfit_active_workout', JSON.stringify($scope.workout));
    }, true);

    // --- Cleanup ---
    $scope.$on('$destroy', function() {
        if (durationTimer) TimerService.stop(durationTimer);
        if (restTimer) TimerService.stop(restTimer);
    });

}]);
