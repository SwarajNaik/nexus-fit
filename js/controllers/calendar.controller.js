app.controller('CalendarController', [
    '$scope', 'WorkoutService', 'ExerciseService', 'StorageService',
    function($scope, WorkoutService, ExerciseService, StorageService) {

        $scope.currentMonth = new Date();
        $scope.calendarDays = [];
        $scope.selectedDay = null;

        // Day name headers
        $scope.getDayNames = function() {
            return ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
        };

        // Month display name
        $scope.getMonthName = function() {
            var months = ['January', 'February', 'March', 'April', 'May', 'June',
                          'July', 'August', 'September', 'October', 'November', 'December'];
            return months[$scope.currentMonth.getMonth()] + ' ' + $scope.currentMonth.getFullYear();
        };

        // Exercise name helper
        var nameCache = {};
        $scope.getExerciseName = function(id) {
            if (nameCache[id]) return nameCache[id];
            var ex = ExerciseService.getById(id);
            nameCache[id] = ex ? ex.name : 'Unknown';
            return nameCache[id];
        };

        // Navigate months
        $scope.prevMonth = function() {
            $scope.currentMonth = new Date(
                $scope.currentMonth.getFullYear(),
                $scope.currentMonth.getMonth() - 1, 1
            );
            $scope.selectedDay = null;
            generateCalendar();
        };

        $scope.nextMonth = function() {
            $scope.currentMonth = new Date(
                $scope.currentMonth.getFullYear(),
                $scope.currentMonth.getMonth() + 1, 1
            );
            $scope.selectedDay = null;
            generateCalendar();
        };

        // Select a day
        $scope.selectDay = function(day) {
            if (!day.isCurrentMonth) return;
            $scope.selectedDay = ($scope.selectedDay === day) ? null : day;
        };

        // Build calendar grid
        function generateCalendar() {
            var year = $scope.currentMonth.getFullYear();
            var month = $scope.currentMonth.getMonth();

            var firstDay = new Date(year, month, 1);
            var lastDay = new Date(year, month + 1, 0);

            // Monday = 0 based offset
            var startOffset = firstDay.getDay() === 0 ? 6 : firstDay.getDay() - 1;

            var today = new Date();
            today.setHours(0, 0, 0, 0);

            // Load all workouts and index by date string
            var allWorkouts = WorkoutService.getAll();
            var workoutsByDate = {};
            allWorkouts.forEach(function(w) {
                var d = new Date(w.date);
                var key = d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate();
                if (!workoutsByDate[key]) workoutsByDate[key] = [];
                workoutsByDate[key].push(w);
            });

            var days = [];

            // Previous month padding
            var prevMonthLast = new Date(year, month, 0);
            for (var p = startOffset - 1; p >= 0; p--) {
                days.push({
                    dayNum: prevMonthLast.getDate() - p,
                    isCurrentMonth: false,
                    isToday: false,
                    hasWorkout: false,
                    workouts: [],
                    date: null
                });
            }

            // Current month days
            for (var d = 1; d <= lastDay.getDate(); d++) {
                var thisDate = new Date(year, month, d);
                thisDate.setHours(0, 0, 0, 0);
                var key = year + '-' + (month + 1) + '-' + d;
                var dayWorkouts = workoutsByDate[key] || [];

                days.push({
                    dayNum: d,
                    date: thisDate,
                    isCurrentMonth: true,
                    isToday: thisDate.getTime() === today.getTime(),
                    hasWorkout: dayWorkouts.length > 0,
                    workouts: dayWorkouts
                });
            }

            // Next month padding (fill to complete rows of 7)
            var remaining = (7 - (days.length % 7)) % 7;
            for (var n = 1; n <= remaining; n++) {
                days.push({
                    dayNum: n,
                    isCurrentMonth: false,
                    isToday: false,
                    hasWorkout: false,
                    workouts: [],
                    date: null
                });
            }

            $scope.calendarDays = days;
        }

        // Init
        generateCalendar();
    }
]);
