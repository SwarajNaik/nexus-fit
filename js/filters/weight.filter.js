/**
 * NEXUS FIT - Weight & Volume Filters
 *
 * weight : (value, unit) -> formatted weight string, e.g. '80 kg' or '176.4 lbs'
 * volume : number -> comma-formatted string, e.g. 12500 -> '12,500'
 */

// Weight filter: assumes input is in kg, converts to lbs if unit='lbs'
app.filter('weight', function () {
    return function (value, unit) {
        // Missing or non-numeric -> dash placeholder
        if (value === null || value === undefined || isNaN(value)) {
            return '--';
        }

        var num = Number(value);

        // Convert kg -> lbs if requested
        if (unit === 'lbs') {
            num = num * 2.20462;
            return num.toFixed(1) + ' lbs';
        }

        // Default: kg — show decimals only when needed
        var formatted = (num % 1 === 0) ? num.toString() : num.toFixed(1);
        return formatted + ' kg';
    };
});

// Volume filter: adds thousand-separator commas (12500 -> '12,500')
app.filter('volume', function () {
    return function (value) {
        // Null / undefined / NaN -> '0'
        if (value === null || value === undefined || isNaN(value)) {
            return '0';
        }

        // Split on decimal, add commas to integer part via regex
        var parts = Number(value).toString().split('.');
        parts[0] = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, ',');
        return parts.join('.');
    };
});
