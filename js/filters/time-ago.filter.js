/**
 * NEXUS FIT - Time Ago Filter
 *
 * timeAgo : ISO date string -> human-readable relative time
 *           'just now', '5m ago', '2h ago', 'yesterday', '3d ago', '2w ago', '1mo ago', '1y ago'
 */

app.filter('timeAgo', function () {
    return function (isoString) {
        // Null / undefined / empty -> empty string
        if (!isoString) {
            return '';
        }

        var then = new Date(isoString).getTime();

        // Invalid date -> empty string
        if (isNaN(then)) {
            return '';
        }

        var diffSec = Math.floor((Date.now() - then) / 1000);

        // Future dates or just happened
        if (diffSec < 60) {
            return 'just now';
        }

        var mins   = Math.floor(diffSec / 60);
        var hours  = Math.floor(mins / 60);
        var days   = Math.floor(hours / 24);
        var weeks  = Math.floor(days / 7);
        var months = Math.floor(days / 30);
        var years  = Math.floor(days / 365);

        // Pick the most appropriate unit
        if (mins < 60)    { return mins + 'm ago'; }
        if (hours < 24)   { return hours + 'h ago'; }
        if (days === 1)   { return 'yesterday'; }
        if (days < 7)     { return days + 'd ago'; }
        if (weeks < 4)    { return weeks + 'w ago'; }
        if (months < 12)  { return months + 'mo ago'; }

        return years + 'y ago';
    };
});
