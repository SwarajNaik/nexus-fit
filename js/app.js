/**
 * NEXUS FIT — Main Application Module
 *
 * AngularJS Concepts:
 * - angular.module() creates the app module
 * - Dependencies: ngRoute (routing), ngAnimate (transition classes)
 * - $routeProvider maps URL paths to templates + controllers
 * - app.run() initializes data on first load
 */

var app = angular.module('nexusFit', ['ngRoute', 'ngAnimate']);

/* Route Configuration — maps URLs to views and controllers */
app.config(['$routeProvider', function($routeProvider) {
    $routeProvider
        .when('/dashboard', {
            templateUrl: 'views/dashboard.html',
            controller: 'DashboardController'
        })
        .when('/workout/new', {
            templateUrl: 'views/workout-log.html',
            controller: 'WorkoutController'
        })
        .when('/workout/active', {
            templateUrl: 'views/workout-log.html',
            controller: 'LogController'
        })
        .when('/exercises', {
            templateUrl: 'views/exercise-library.html',
            controller: 'ExerciseController'
        })
        .when('/exercises/:id', {
            templateUrl: 'views/exercise-detail.html',
            controller: 'ExerciseController'
        })
        .when('/routines', {
            templateUrl: 'views/routines.html',
            controller: 'RoutineController'
        })
        .when('/routines/edit/:id', {
            templateUrl: 'views/routine-editor.html',
            controller: 'RoutineController'
        })
        .when('/history', {
            templateUrl: 'views/history.html',
            controller: 'HistoryController'
        })
        .when('/stats', {
            templateUrl: 'views/stats.html',
            controller: 'StatsController'
        })
        .when('/profile', {
            templateUrl: 'views/profile.html',
            controller: 'ProfileController'
        })
        .when('/calendar', {
            templateUrl: 'views/calendar.html',
            controller: 'CalendarController'
        })
        .when('/settings', {
            templateUrl: 'views/settings.html',
            controller: 'ProfileController'
        })
        .otherwise({ redirectTo: '/dashboard' });
}]);

/* Run block — initialize default data on first launch */
app.run(['StorageService', function(StorageService) {
    StorageService.initDefaults();
}]);

/* Nav Controller — highlights active tab */
app.controller('NavController', ['$scope', '$location', function($scope, $location) {
    $scope.isActive = function(path) {
        return $location.path().indexOf(path) === 0;
    };
}]);

/* Chart.js global defaults */
if (typeof Chart !== 'undefined') {
    Chart.defaults.color = '#8E8E93';
    Chart.defaults.borderColor = 'rgba(56,56,58,0.5)';
    Chart.defaults.font.family = 'Inter, sans-serif';
}
