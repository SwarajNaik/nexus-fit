/**
 * NEXUS FIT - Duration Filters
 *
 * duration     : seconds -> compact string like '1h 23m' or '45m' or '30s'
 * durationLong : seconds -> verbose string like '1 hour 23 minutes'
 */

// Compact duration: 3723 -> '1h 2m', 45 -> '45s', 0 -> '0s'
app.filter('duration', function () {
    return function (seconds) {
        // Treat null, undefined, NaN, 0 as '0s'
        if (!seconds || isNaN(seconds)) {
            return '0s';
        }

        seconds = Math.round(Number(seconds));

        var h = Math.floor(seconds / 3600);
        var m = Math.floor((seconds % 3600) / 60);
        var s = seconds % 60;

        // Build only non-zero parts
        var parts = [];
        if (h) { parts.push(h + 'h'); }
        if (m) { parts.push(m + 'm'); }

        // Show seconds only when there are no larger units
        if (s && !h && !m) {
            parts.push(s + 's');
        }

        return parts.length ? parts.join(' ') : '0s';
    };
});

// Verbose duration: 3723 -> '1 hour 2 minutes', 0 -> '0 seconds'
app.filter('durationLong', function () {
    // Helper for singular/plural
    function pluralize(n, word) {
        return n + ' ' + word + (n === 1 ? '' : 's');
    }

    return function (seconds) {
        if (!seconds || isNaN(seconds)) {
            return '0 seconds';
        }

        seconds = Math.round(Number(seconds));

        var h = Math.floor(seconds / 3600);
        var m = Math.floor((seconds % 3600) / 60);
        var s = seconds % 60;

        var parts = [];
        if (h) { parts.push(pluralize(h, 'hour')); }
        if (m) { parts.push(pluralize(m, 'minute')); }

        // Only show seconds when there are no larger units
        if (s && !h && !m) {
            parts.push(pluralize(s, 'second'));
        }

        return parts.length ? parts.join(' ') : '0 seconds';
    };
});
