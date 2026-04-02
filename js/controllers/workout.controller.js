app.controller('WorkoutController', [
    '$scope', '$location', 'RoutineService', 'ExerciseService',
    function($scope, $location, RoutineService, ExerciseService) {

    $scope.isActiveWorkout = false;
    $scope.routines = RoutineService.getAll();

    $scope.getExerciseName = function(id) {
        var ex = ExerciseService.getById(id);
        return ex ? ex.name : id;
    };

    $scope.startEmptyWorkout = function() {
        var workout = {
            title: 'Workout',
            exercises: [],
            startTime: new Date().toISOString(),
            notes: ''
        };
        sessionStorage.setItem('nexusfit_active_workout', JSON.stringify(workout));
        $location.path('/workout/active');
    };

    $scope.startFromRoutine = function(routine) {
        if (!routine || !routine.exercises) return;

        var exercises = routine.exercises.map(function(re) {
            var sets = [];
            for (var i = 0; i < (re.targetSets || 3); i++) {
                sets.push({
                    setNumber: i + 1,
                    type: 'normal',
                    weight: re.targetWeight || null,
                    reps: re.targetReps || null,
                    completed: false,
                    isPersonalRecord: false
                });
            }
            return {
                exerciseId: re.exerciseId,
                notes: '',
                restTimerSeconds: re.restTimerSeconds || 90,
                sets: sets
            };
        });

        var workout = {
            title: routine.name,
            exercises: exercises,
            startTime: new Date().toISOString(),
            notes: '',
            routineId: routine.id
        };

        sessionStorage.setItem('nexusfit_active_workout', JSON.stringify(workout));
        RoutineService.updateLastUsed(routine.id);
        $location.path('/workout/active');
    };

}]);
