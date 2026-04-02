app.controller('ProfileController', [
    '$scope', '$location', '$window', 'StorageService', 'BodyService', 'StatsService',
    function($scope, $location, $window, StorageService, BodyService, StatsService) {

        // Detect settings vs profile route
        $scope.isSettings = ($location.path() === '/settings');

        // Profile data
        $scope.profile = StorageService.get('profile') || {};
        $scope.savedMessage = '';

        // Stats
        $scope.totalWorkouts = StatsService.getTotalWorkouts();
        $scope.currentStreak = StatsService.getCurrentStreak($scope.profile.weekStartDay);
        $scope.totalVolume = StatsService.getTotalVolume();

        // Initials
        $scope.getInitials = function() {
            var name = $scope.profile.name || '';
            var parts = name.trim().split(/\s+/);
            if (parts.length === 0 || !parts[0]) return '?';
            if (parts.length === 1) return parts[0].charAt(0).toUpperCase();
            return (parts[0].charAt(0) + parts[parts.length - 1].charAt(0)).toUpperCase();
        };

        // Save profile
        $scope.saveProfile = function() {
            StorageService.set('profile', $scope.profile);
            $scope.savedMessage = 'Saved!';
            setTimeout(function() {
                $scope.$apply(function() {
                    $scope.savedMessage = '';
                });
            }, 2000);
        };

        // Body measurements
        $scope.measurements = BodyService.getAll() || [];
        $scope.latestMeasurement = BodyService.getLatest();
        $scope.showMeasurementForm = false;
        $scope.newMeasurement = { date: new Date().toISOString().split('T')[0] };

        function refreshMeasurements() {
            $scope.measurements = BodyService.getAll() || [];
            $scope.latestMeasurement = BodyService.getLatest();
        }

        $scope.addMeasurement = function() {
            if (!$scope.newMeasurement.date) return;
            BodyService.save(angular.copy($scope.newMeasurement));
            $scope.newMeasurement = { date: new Date().toISOString().split('T')[0] };
            $scope.showMeasurementForm = false;
            refreshMeasurements();
        };

        $scope.deleteMeasurement = function(id) {
            if (!confirm('Delete this measurement?')) return;
            BodyService.delete(id);
            refreshMeasurements();
        };

        // Export data
        $scope.exportData = function() {
            var json = StorageService.exportData();
            var blob = new Blob([json], { type: 'application/json' });
            var url = URL.createObjectURL(blob);
            var a = document.createElement('a');
            a.href = url;
            a.download = 'nexus-fit-backup-' + new Date().toISOString().split('T')[0] + '.json';
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            URL.revokeObjectURL(url);
        };

        // Clear all data
        $scope.clearAllData = function() {
            if (!confirm('Are you sure you want to delete ALL data? This cannot be undone.')) return;
            if (!confirm('This is your last chance. All workouts, routines, and measurements will be permanently deleted.')) return;
            StorageService.clear();
            $window.location.reload();
        };

        // Storage size
        $scope.storageSize = StorageService.getStorageSize();

        // Navigation helpers
        $scope.goTo = function(path) {
            $location.path(path);
        };
    }
]);
