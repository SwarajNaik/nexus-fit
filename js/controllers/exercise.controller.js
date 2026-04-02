app.controller('ExerciseController', ['$scope', '$routeParams', '$location', '$timeout', 'ExerciseService', 'WorkoutService',
function($scope, $routeParams, $location, $timeout, ExerciseService, WorkoutService) {

    $scope.isDetailView = !!$routeParams.id;

    if ($scope.isDetailView) {
        // Detail mode
        $scope.exercise = ExerciseService.getById($routeParams.id);
        $scope.history = WorkoutService.getExerciseHistory($routeParams.id) || [];
        $scope.records = WorkoutService.getPersonalRecords($routeParams.id);

        $scope.goBack = function() {
            $location.path('/exercises');
        };

        // Build chart after DOM renders
        $timeout(function() {
            if ($scope.history.length === 0) return;
            var canvas = document.getElementById('progressChart');
            if (!canvas || typeof Chart === 'undefined') return;

            var labels = [];
            var weights = [];
            $scope.history.slice().reverse().forEach(function(h) {
                labels.push(new Date(h.date).toLocaleDateString('en', { month: 'short', day: 'numeric' }));
                var best = 0;
                (h.sets || []).forEach(function(s) {
                    if (s.completed && s.weight > best) best = s.weight;
                });
                weights.push(best);
            });

            new Chart(canvas, {
                type: 'line',
                data: {
                    labels: labels,
                    datasets: [{
                        label: 'Best Weight (kg)',
                        data: weights,
                        borderColor: '#4A90D9',
                        backgroundColor: 'rgba(74,144,217,0.1)',
                        fill: true,
                        tension: 0.3,
                        pointRadius: 4,
                        pointBackgroundColor: '#4A90D9'
                    }]
                },
                options: {
                    responsive: true,
                    plugins: { legend: { display: false } },
                    scales: {
                        x: { grid: { color: 'rgba(56,56,58,0.3)' } },
                        y: { grid: { color: 'rgba(56,56,58,0.3)' }, beginAtZero: false }
                    }
                }
            });
        }, 100);

    } else {
        // List mode
        $scope.exercises = ExerciseService.getAll();
        $scope.searchQuery = '';
        $scope.selectedMuscle = '';
        $scope.muscleGroups = ExerciseService.getMuscleGroups();
        $scope.equipmentTypes = ExerciseService.getEquipmentTypes();
        $scope.showCreateForm = false;
        $scope.newExercise = {};

        $scope.filteredExercises = function() {
            var list = $scope.exercises;
            if ($scope.searchQuery) {
                var q = $scope.searchQuery.toLowerCase();
                list = list.filter(function(e) {
                    return e.name.toLowerCase().indexOf(q) >= 0;
                });
            }
            if ($scope.selectedMuscle) {
                list = list.filter(function(e) {
                    return e.primaryMuscle === $scope.selectedMuscle;
                });
            }
            return list;
        };

        $scope.selectMuscle = function(m) {
            $scope.selectedMuscle = ($scope.selectedMuscle === m) ? '' : m;
        };

        $scope.viewExercise = function(ex) {
            $location.path('/exercises/' + ex.id);
        };

        $scope.getEquipmentIcon = function(equipment) {
            var icons = {
                'barbell': '\uD83C\uDFCB\uFE0F',
                'dumbbell': '\uD83D\uDCAA',
                'machine': '\uD83D\uDDA5\uFE0F',
                'cable': '\uD83D\uDD17',
                'bodyweight': '\uD83E\uDDD8',
                'kettlebell': '\uD83C\uDFCB\uFE0F',
                'band': '\u27B0',
                'other': '\u2B50'
            };
            return icons[(equipment || '').toLowerCase()] || '\uD83C\uDFCB\uFE0F';
        };

        $scope.createExercise = function() {
            if (!$scope.newExercise.name) return;
            $scope.newExercise.id = 'custom_' + Date.now();
            $scope.newExercise.type = $scope.newExercise.type || 'weight_reps';
            $scope.newExercise.category = 'isolation';
            $scope.newExercise.instructions = ['Perform the exercise with proper form'];
            $scope.newExercise.secondaryMuscles = [];
            ExerciseService.addCustomExercise($scope.newExercise);
            $scope.exercises = ExerciseService.getAll();
            $scope.newExercise = {};
            $scope.showCreateForm = false;
        };
    }
}]);
