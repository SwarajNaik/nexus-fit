app.controller('DashboardController', [
    '$scope', '$location', 'WorkoutService', 'StatsService', 'ExerciseService', 'StorageService',
    function($scope, $location, WorkoutService, StatsService, ExerciseService, StorageService) {

        // Profile
        var profile = StorageService.get('profile') || {};
        $scope.userName = profile.name || 'User';
        $scope.weeklyGoal = profile.weeklyGoal || 4;
        var weekStart = profile.weekStartDay || 'monday';

        // Current date
        $scope.currentDate = new Date().toLocaleDateString('en-US', {
            weekday: 'long', year: 'numeric', month: 'long', day: 'numeric'
        });

        // Stats
        $scope.totalWorkouts = StatsService.getTotalWorkouts();
        $scope.currentStreak = StatsService.getCurrentStreak(weekStart);
        $scope.workoutsThisWeek = StatsService.getWorkoutsThisWeek(weekStart);

        var volData = StatsService.getVolumePerWeek(1);
        $scope.weekVolume = (volData && volData.length > 0) ? volData[volData.length - 1].volume : 0;

        // Recent workouts
        $scope.recentWorkouts = WorkoutService.getRecent(5);

        // Exercise name cache
        var nameCache = {};
        $scope.getExerciseName = function(exerciseId) {
            if (nameCache[exerciseId]) return nameCache[exerciseId];
            var ex = ExerciseService.getById(exerciseId);
            nameCache[exerciseId] = ex ? ex.name : 'Unknown Exercise';
            return nameCache[exerciseId];
        };

        // Exercise summary for a workout card
        $scope.getExerciseSummary = function(workout) {
            if (!workout.exercises || !workout.exercises.length) return '';
            return workout.exercises.map(function(ex) {
                var name = $scope.getExerciseName(ex.exerciseId);
                var sets = (ex.sets || []).filter(function(s) { return s.completed; }).length;
                return sets + ' \u00d7 ' + name;
            }).join(', ');
        };

        // Get unique muscle groups for a workout
        $scope.getMuscleGroups = function(workout) {
            return workout.muscleGroups || [];
        };

        // Navigation
        $scope.startWorkout = function() { $location.path('/workout/new'); };
        $scope.goToHistory = function() { $location.path('/history'); };
        $scope.goToExercises = function() { $location.path('/exercises'); };
    }
]);
