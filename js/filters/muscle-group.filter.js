/**
 * NEXUS FIT - Muscle Group Filters
 *
 * muscleGroup      : key -> display name with first letter capitalised
 * muscleGroupClass : key -> CSS class for color-coded tags
 */

// Display name: 'chest' -> 'Chest', 'triceps' -> 'Triceps'
app.filter('muscleGroup', function () {
    return function (key) {
        if (!key || typeof key !== 'string') {
            return '';
        }

        // Capitalise first letter, lowercase the rest
        return key.charAt(0).toUpperCase() + key.slice(1).toLowerCase();
    };
});

// CSS class: maps muscle keys to parent-group tag classes for color coding
app.filter('muscleGroupClass', function () {

    // Sub-groups mapped to their parent CSS tag class
    var classMap = {
        // Chest
        chest:      'tag-chest',

        // Shoulders
        shoulders:  'tag-shoulders',

        // Arms (parent group for sub-muscles)
        arms:       'tag-arms',
        triceps:    'tag-arms',
        biceps:     'tag-arms',
        forearms:   'tag-arms',

        // Back
        back:       'tag-back',
        lats:       'tag-back',
        traps:      'tag-back',

        // Legs (parent group for sub-muscles)
        legs:       'tag-legs',
        quads:      'tag-legs',
        hamstrings: 'tag-legs',
        glutes:     'tag-legs',
        calves:     'tag-legs',

        // Core
        abs:        'tag-core',
        core:       'tag-core',
        obliques:   'tag-core'
    };

    return function (key) {
        if (!key || typeof key !== 'string') {
            return 'tag-chest'; // default fallback
        }

        // Look up class, fall back to 'tag-chest' for unknown groups
        return classMap[key.toLowerCase()] || 'tag-chest';
    };
});
