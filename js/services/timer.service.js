/**
 * NEXUS FIT - Timer Service
 *
 * Provides stopwatch (count up) and countdown timers for workouts.
 * Uses AngularJS $interval so the UI auto-updates on each tick.
 * Includes a beep sound via Web Audio API (no external files needed).
 */
app.factory('TimerService', ['$interval', function($interval) {

  // Lazily-created AudioContext for beep sounds
  var audioCtx = null;

  // -- Public API --

  var service = {

    /**
     * startStopwatch - Counts up from 0.
     * Returns a timer object. Calls onTick(elapsed) each second.
     */
    startStopwatch: function(onTick) {
      var timer = {
        elapsed: 0,
        running: true,
        promise: null
      };

      // $interval is AngularJS's setInterval wrapper that triggers digest cycles
      timer.promise = $interval(function() {
        timer.elapsed++;
        if (typeof onTick === 'function') {
          onTick(timer.elapsed);
        }
      }, 1000);

      return timer;
    },

    /**
     * startCountdown - Counts down from the given seconds.
     * Returns a timer object. Calls onTick(remaining) each second.
     * Calls onComplete() when it reaches zero.
     */
    startCountdown: function(seconds, onTick, onComplete) {
      var timer = {
        remaining: seconds,
        running: true,
        promise: null
      };

      timer.promise = $interval(function() {
        if (timer.remaining > 0) {
          timer.remaining--;

          if (typeof onTick === 'function') {
            onTick(timer.remaining);
          }

          // Timer finished
          if (timer.remaining === 0) {
            service.stop(timer);
            if (typeof onComplete === 'function') {
              onComplete();
            }
          }
        }
      }, 1000);

      return timer;
    },

    /**
     * pause - Pause a running timer. Preserves current value.
     */
    pause: function(timer) {
      if (timer && timer.promise && timer.running) {
        $interval.cancel(timer.promise);
        timer.promise = null;
        timer.running = false;
      }
    },

    /**
     * resume - Resume a paused timer from its current value.
     * Detects type by checking which property exists (elapsed vs remaining).
     */
    resume: function(timer) {
      if (!timer || timer.running) return;

      timer.running = true;

      if (typeof timer.remaining === 'number') {
        // Resume as countdown
        timer.promise = $interval(function() {
          if (timer.remaining > 0) {
            timer.remaining--;
            if (timer.remaining === 0) {
              service.stop(timer);
            }
          }
        }, 1000);
      } else {
        // Resume as stopwatch
        timer.promise = $interval(function() {
          timer.elapsed++;
        }, 1000);
      }
    },

    /**
     * stop - Stop and clean up a timer. Cancel the $interval to prevent leaks.
     */
    stop: function(timer) {
      if (!timer) return;
      if (timer.promise) {
        $interval.cancel(timer.promise);
        timer.promise = null;
      }
      timer.running = false;
    },

    /**
     * adjustTime - Add or subtract seconds from a countdown timer.
     * Clamps to minimum of 0.
     */
    adjustTime: function(timer, delta) {
      if (!timer || typeof timer.remaining !== 'number') return;
      timer.remaining = Math.max(0, timer.remaining + delta);
    },

    /**
     * formatTime - Convert total seconds to a display string.
     * Returns 'HH:MM:SS' if >= 1 hour, otherwise 'MM:SS'.
     */
    formatTime: function(seconds) {
      if (typeof seconds !== 'number' || seconds < 0) return '00:00';

      var h = Math.floor(seconds / 3600);
      var m = Math.floor((seconds % 3600) / 60);
      var s = Math.floor(seconds % 60);

      // Pad to 2 digits
      var mm = (m < 10 ? '0' : '') + m;
      var ss = (s < 10 ? '0' : '') + s;

      if (h > 0) {
        var hh = (h < 10 ? '0' : '') + h;
        return hh + ':' + mm + ':' + ss;
      }
      return mm + ':' + ss;
    },

    /**
     * playBeep - Generate a short double-beep using Web Audio API.
     * First beep at 880 Hz (A5), second at 1100 Hz, ~200ms each.
     */
    playBeep: function() {
      try {
        // Lazily create AudioContext
        if (!audioCtx) {
          var Ctx = window.AudioContext || window.webkitAudioContext;
          if (!Ctx) return;
          audioCtx = new Ctx();
        }

        // Resume if browser suspended it (autoplay policy)
        if (audioCtx.state === 'suspended') {
          audioCtx.resume();
        }

        var now = audioCtx.currentTime;

        // -- First beep: 880 Hz --
        var osc1 = audioCtx.createOscillator();
        var gain1 = audioCtx.createGain();
        osc1.type = 'sine';
        osc1.frequency.value = 880;
        osc1.connect(gain1);
        gain1.connect(audioCtx.destination);

        // Fade in/out to avoid clicks
        gain1.gain.setValueAtTime(0, now);
        gain1.gain.linearRampToValueAtTime(0.3, now + 0.01);
        gain1.gain.linearRampToValueAtTime(0, now + 0.2);
        osc1.start(now);
        osc1.stop(now + 0.25);

        // -- Second beep: 1100 Hz --
        var osc2 = audioCtx.createOscillator();
        var gain2 = audioCtx.createGain();
        osc2.type = 'sine';
        osc2.frequency.value = 1100;
        osc2.connect(gain2);
        gain2.connect(audioCtx.destination);

        gain2.gain.setValueAtTime(0, now + 0.3);
        gain2.gain.linearRampToValueAtTime(0.3, now + 0.31);
        gain2.gain.linearRampToValueAtTime(0, now + 0.5);
        osc2.start(now + 0.3);
        osc2.stop(now + 0.55);

      } catch (e) {
        // Audio not available - fail silently
      }
    }
  };

  return service;
}]);
