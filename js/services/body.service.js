/**
 * NEXUS FIT - Body Service
 *
 * Manages body measurements (weight, body fat, circumferences) stored
 * via StorageService. Provides CRUD operations and time-series data
 * for charting measurement trends.
 *
 * Measurement schema:
 *   { id, date, bodyWeight, bodyFat, chest, waist, hips,
 *     bicepLeft, bicepRight, thighLeft, thighRight, calf, neck }
 */

app.factory('BodyService', ['StorageService', function(StorageService) {

    // Storage key - StorageService adds its own prefix automatically
    var STORAGE_KEY = 'measurements';

    // ----- Private Helpers -----

    /**
     * Load measurements array from storage. Always returns an array.
     */
    function _load() {
        return StorageService.get(STORAGE_KEY) || [];
    }

    /**
     * Persist the full measurements array to storage.
     */
    function _save(measurements) {
        StorageService.set(STORAGE_KEY, measurements);
    }

    // ----- Public API -----

    var service = {

        /**
         * getAll()
         * Returns all measurements sorted by date, newest first.
         * ISO date strings ('YYYY-MM-DD') sort correctly with localeCompare.
         */
        getAll: function() {
            var measurements = _load();

            measurements.sort(function(a, b) {
                // Descending: newest first
                return (b.date || '').localeCompare(a.date || '');
            });

            return measurements;
        },

        /**
         * save(measurement)
         * Creates a new measurement or updates an existing one (matched by id).
         * Generates 'msr_<timestamp>' id if none is present.
         *
         * @param  {Object} measurement - the measurement data
         * @return {Object} the saved measurement (with id)
         */
        save: function(measurement) {
            if (!measurement) return null;

            var measurements = _load();

            // Generate id for new entries
            if (!measurement.id) {
                measurement.id = 'msr_' + Date.now();
            }

            // Look for existing entry to update
            var found = false;
            for (var i = 0; i < measurements.length; i++) {
                if (measurements[i].id === measurement.id) {
                    measurements[i] = measurement;
                    found = true;
                    break;
                }
            }

            // New entry - append
            if (!found) {
                measurements.push(measurement);
            }

            _save(measurements);
            return measurement;
        },

        /**
         * delete(id)
         * Removes the measurement with the given id.
         * No-op if id is not found.
         */
        delete: function(id) {
            if (!id) return;

            var measurements = _load();

            measurements = measurements.filter(function(m) {
                return m.id !== id;
            });

            _save(measurements);
        },

        /**
         * getLatest()
         * Returns the most recent measurement, or null if none exist.
         */
        getLatest: function() {
            var all = service.getAll(); // sorted newest first
            return all.length > 0 ? all[0] : null;
        },

        /**
         * getMeasurementHistory(field)
         * Returns [{date, value}] for the given field name (e.g. 'bodyWeight',
         * 'chest'), sorted oldest first for chart display.
         * Skips entries where the field is null, undefined, or missing.
         */
        getMeasurementHistory: function(field) {
            if (!field) return [];

            var measurements = _load();
            var history = [];

            measurements.forEach(function(m) {
                // Include only entries that have a meaningful value for this field
                if (m[field] != null && m[field] !== '') {
                    history.push({
                        date: m.date,
                        value: m[field]
                    });
                }
            });

            // Sort ascending by date (oldest first) for charts
            history.sort(function(a, b) {
                return (a.date || '').localeCompare(b.date || '');
            });

            return history;
        }
    };

    return service;

}]);
