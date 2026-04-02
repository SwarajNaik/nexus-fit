app.controller('StatsController', [
    '$scope', '$timeout', 'StatsService', 'ExerciseService', 'WorkoutService', 'StorageService',
    function($scope, $timeout, StatsService, ExerciseService, WorkoutService, StorageService) {

        // Overview stats
        $scope.totalWorkouts = StatsService.getTotalWorkouts();
        $scope.totalVolume = StatsService.getTotalVolume();
        $scope.totalDuration = StatsService.getTotalDuration();
        $scope.totalHours = Math.round($scope.totalDuration / 3600 * 10) / 10;
        $scope.avgDuration = StatsService.getAverageWorkoutDuration();

        // Exercise select
        $scope.exercises = ExerciseService.getAll();
        $scope.selectedExercise = '';

        // PRs
        $scope.allPRs = WorkoutService.getAllPRs();

        // Exercise name helper
        var nameCache = {};
        $scope.getExerciseName = function(id) {
            if (nameCache[id]) return nameCache[id];
            var ex = ExerciseService.getById(id);
            nameCache[id] = ex ? ex.name : 'Unknown';
            return nameCache[id];
        };

        // Chart refs (for cleanup)
        var workoutsChart = null;
        var volumeChart = null;
        var muscleChart = null;
        var exerciseChart = null;

        function destroyChart(ref) {
            if (ref) ref.destroy();
            return null;
        }

        // Chart theme
        var chartColors = {
            accent: '#4A90D9',
            accentBg: 'rgba(74, 144, 217, 0.2)',
            grid: 'rgba(56, 56, 58, 0.3)',
            text: '#8E8E93'
        };

        var muscleColors = [
            '#4A90D9', '#50C878', '#FF6B6B', '#FFD93D', '#C084FC',
            '#F97316', '#06B6D4', '#EC4899', '#84CC16', '#8B5CF6'
        ];

        // Init charts after DOM ready
        $timeout(function() {
            buildWorkoutsChart();
            buildVolumeChart();
            buildMuscleChart();
        }, 100);

        function buildWorkoutsChart() {
            var canvas = document.getElementById('workoutsChart');
            if (!canvas) return;
            workoutsChart = destroyChart(workoutsChart);

            var data = StatsService.getWorkoutsPerWeek(12);
            var labels = data.map(function(d) { return d.label; });
            var counts = data.map(function(d) { return d.count; });

            workoutsChart = new Chart(canvas.getContext('2d'), {
                type: 'bar',
                data: {
                    labels: labels,
                    datasets: [{
                        label: 'Workouts',
                        data: counts,
                        backgroundColor: chartColors.accentBg,
                        borderColor: chartColors.accent,
                        borderWidth: 1,
                        borderRadius: 4
                    }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: { legend: { display: false } },
                    scales: {
                        y: {
                            beginAtZero: true,
                            ticks: { stepSize: 1, color: chartColors.text },
                            grid: { color: chartColors.grid }
                        },
                        x: {
                            ticks: { color: chartColors.text, maxRotation: 45 },
                            grid: { display: false }
                        }
                    }
                }
            });
        }

        function buildVolumeChart() {
            var canvas = document.getElementById('volumeChart');
            if (!canvas) return;
            volumeChart = destroyChart(volumeChart);

            var data = StatsService.getVolumePerWeek(12);
            var labels = data.map(function(d) { return d.label; });
            var volumes = data.map(function(d) { return d.volume; });

            volumeChart = new Chart(canvas.getContext('2d'), {
                type: 'line',
                data: {
                    labels: labels,
                    datasets: [{
                        label: 'Volume (kg)',
                        data: volumes,
                        borderColor: chartColors.accent,
                        backgroundColor: chartColors.accentBg,
                        fill: true,
                        tension: 0.3,
                        pointRadius: 3,
                        pointBackgroundColor: chartColors.accent
                    }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: { legend: { display: false } },
                    scales: {
                        y: {
                            beginAtZero: true,
                            ticks: { color: chartColors.text },
                            grid: { color: chartColors.grid }
                        },
                        x: {
                            ticks: { color: chartColors.text, maxRotation: 45 },
                            grid: { display: false }
                        }
                    }
                }
            });
        }

        function buildMuscleChart() {
            var canvas = document.getElementById('muscleChart');
            if (!canvas) return;
            muscleChart = destroyChart(muscleChart);

            var dist = StatsService.getMuscleDistribution(30);
            var labels = Object.keys(dist);
            var values = labels.map(function(k) { return dist[k]; });

            if (labels.length === 0) return;

            muscleChart = new Chart(canvas.getContext('2d'), {
                type: 'doughnut',
                data: {
                    labels: labels.map(function(l) { return l.charAt(0).toUpperCase() + l.slice(1); }),
                    datasets: [{
                        data: values,
                        backgroundColor: muscleColors.slice(0, labels.length),
                        borderWidth: 0
                    }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: {
                        legend: {
                            position: 'bottom',
                            labels: { color: chartColors.text, padding: 12 }
                        }
                    }
                }
            });
        }

        // Exercise progress chart
        $scope.selectExercise = function() {
            var canvas = document.getElementById('exerciseChart');
            if (!canvas || !$scope.selectedExercise) return;
            exerciseChart = destroyChart(exerciseChart);

            var progress = StatsService.getExerciseProgress($scope.selectedExercise);
            if (!progress || progress.length === 0) return;

            var labels = progress.map(function(p) {
                var d = new Date(p.date);
                return (d.getMonth() + 1) + '/' + d.getDate();
            });
            var weights = progress.map(function(p) { return p.weight; });
            var est1rm = progress.map(function(p) { return p.estimated1RM; });

            exerciseChart = new Chart(canvas.getContext('2d'), {
                type: 'line',
                data: {
                    labels: labels,
                    datasets: [
                        {
                            label: 'Best Weight (kg)',
                            data: weights,
                            borderColor: chartColors.accent,
                            backgroundColor: 'transparent',
                            tension: 0.3,
                            pointRadius: 4,
                            pointBackgroundColor: chartColors.accent
                        },
                        {
                            label: 'Est. 1RM (kg)',
                            data: est1rm,
                            borderColor: '#50C878',
                            backgroundColor: 'transparent',
                            tension: 0.3,
                            pointRadius: 4,
                            pointBackgroundColor: '#50C878',
                            borderDash: [5, 5]
                        }
                    ]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: {
                        legend: {
                            labels: { color: chartColors.text }
                        }
                    },
                    scales: {
                        y: {
                            ticks: { color: chartColors.text },
                            grid: { color: chartColors.grid }
                        },
                        x: {
                            ticks: { color: chartColors.text },
                            grid: { display: false }
                        }
                    }
                }
            });
        };

        // Cleanup on destroy
        $scope.$on('$destroy', function() {
            workoutsChart = destroyChart(workoutsChart);
            volumeChart = destroyChart(volumeChart);
            muscleChart = destroyChart(muscleChart);
            exerciseChart = destroyChart(exerciseChart);
        });
    }
]);
