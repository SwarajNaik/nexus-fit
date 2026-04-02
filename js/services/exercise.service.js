/**
 * NEXUS FIT - Exercise Service
 *
 * AngularJS Concept: FACTORY with DEPENDENCY INJECTION
 * -----------------------------------------------------
 * This factory depends on 'StorageService'. AngularJS's injector sees
 * the array annotation ['StorageService', function(StorageService) {...}]
 * and automatically provides the StorageService singleton. This is how
 * services communicate in AngularJS -- through injection, not imports.
 *
 * AngularJS Concept: SEPARATION OF CONCERNS
 * ------------------------------------------
 * All exercise data and logic lives here, keeping controllers thin.
 * Controllers call ExerciseService.getAll() instead of managing a
 * giant array themselves. This makes the code easier to test and maintain.
 *
 * AngularJS Concept: MINIFICATION-SAFE DI
 * ----------------------------------------
 * The string 'StorageService' in the array ensures the injector can
 * find the right dependency even after minification renames the
 * function parameter from "StorageService" to something like "a".
 */

/* global app */

app.factory('ExerciseService', ['StorageService', function (StorageService) {

    // ===============================================================
    //  BUILT-IN EXERCISE DATABASE
    // ===============================================================
    // This array is the core exercise library. It lives in memory (not
    // localStorage) because it never changes. Custom user exercises are
    // stored separately in localStorage via StorageService.

    var EXERCISES = [

        // -----------------------------------------------------------
        //  CHEST  (9 exercises)
        // -----------------------------------------------------------
        {
            id: 'bench_press_barbell',
            name: 'Bench Press (Barbell)',
            primaryMuscle: 'chest',
            secondaryMuscles: ['shoulders', 'arms'],
            equipment: 'barbell',
            type: 'weight_reps',
            instructions: [
                'Lie flat on the bench with feet on the floor and grip the bar slightly wider than shoulder width.',
                'Unrack the bar and lower it to your mid-chest with elbows at about 45 degrees.',
                'Press the bar back up to full lockout while keeping your back flat on the bench.'
            ],
            category: 'compound'
        },
        {
            id: 'bench_press_dumbbell',
            name: 'Bench Press (Dumbbell)',
            primaryMuscle: 'chest',
            secondaryMuscles: ['shoulders', 'arms'],
            equipment: 'dumbbell',
            type: 'weight_reps',
            instructions: [
                'Sit on a flat bench with a dumbbell in each hand resting on your thighs, then lie back.',
                'Press the dumbbells up until your arms are extended, palms facing forward.',
                'Lower the dumbbells slowly to chest level, then press back up.'
            ],
            category: 'compound'
        },
        {
            id: 'incline_bench_press_barbell',
            name: 'Incline Bench Press (Barbell)',
            primaryMuscle: 'chest',
            secondaryMuscles: ['shoulders', 'arms'],
            equipment: 'barbell',
            type: 'weight_reps',
            instructions: [
                'Set the bench to a 30-45 degree incline and lie back with feet flat on the floor.',
                'Unrack the bar and lower it to your upper chest with controlled speed.',
                'Press the bar up to full arm extension, keeping your back against the bench.'
            ],
            category: 'compound'
        },
        {
            id: 'incline_bench_press_dumbbell',
            name: 'Incline Bench Press (Dumbbell)',
            primaryMuscle: 'chest',
            secondaryMuscles: ['shoulders', 'arms'],
            equipment: 'dumbbell',
            type: 'weight_reps',
            instructions: [
                'Set the bench to 30-45 degrees and sit back with a dumbbell in each hand.',
                'Press the dumbbells up from shoulder level until your arms are fully extended.',
                'Lower the weights slowly to shoulder level and repeat.'
            ],
            category: 'compound'
        },
        {
            id: 'decline_bench_press',
            name: 'Decline Bench Press',
            primaryMuscle: 'chest',
            secondaryMuscles: ['shoulders', 'arms'],
            equipment: 'barbell',
            type: 'weight_reps',
            instructions: [
                'Set the bench to a decline angle and secure your legs under the pads.',
                'Unrack the bar and lower it to your lower chest with elbows at 45 degrees.',
                'Press the bar back up to full lockout while keeping your body stable.'
            ],
            category: 'compound'
        },
        {
            id: 'chest_fly_dumbbell',
            name: 'Chest Fly (Dumbbell)',
            primaryMuscle: 'chest',
            secondaryMuscles: ['shoulders'],
            equipment: 'dumbbell',
            type: 'weight_reps',
            instructions: [
                'Lie flat on a bench holding dumbbells above your chest with a slight bend in your elbows.',
                'Lower the dumbbells out to the sides in a wide arc until you feel a stretch in your chest.',
                'Squeeze your chest to bring the dumbbells back together above you.'
            ],
            category: 'isolation'
        },
        {
            id: 'cable_crossover',
            name: 'Cable Crossover',
            primaryMuscle: 'chest',
            secondaryMuscles: ['shoulders'],
            equipment: 'cable',
            type: 'weight_reps',
            instructions: [
                'Stand in the centre of a cable station with pulleys set to the high position.',
                'Step forward and pull the handles down and together in front of your chest.',
                'Slowly return to the starting position with arms wide, feeling the stretch.'
            ],
            category: 'isolation'
        },
        {
            id: 'push_up',
            name: 'Push Up',
            primaryMuscle: 'chest',
            secondaryMuscles: ['shoulders', 'arms', 'core'],
            equipment: 'bodyweight',
            type: 'bodyweight_reps',
            instructions: [
                'Start in a plank position with hands slightly wider than shoulder width.',
                'Lower your body until your chest nearly touches the floor, keeping your core tight.',
                'Push back up to the starting position by fully extending your arms.'
            ],
            category: 'compound'
        },
        {
            id: 'chest_dip',
            name: 'Chest Dip',
            primaryMuscle: 'chest',
            secondaryMuscles: ['shoulders', 'arms'],
            equipment: 'bodyweight',
            type: 'bodyweight_reps',
            instructions: [
                'Grip the parallel bars and lift yourself up with arms fully extended.',
                'Lean your torso forward and lower your body until your upper arms are parallel to the floor.',
                'Press back up to the starting position while maintaining the forward lean.'
            ],
            category: 'compound'
        },

        // -----------------------------------------------------------
        //  BACK  (9 exercises)
        // -----------------------------------------------------------
        {
            id: 'deadlift_barbell',
            name: 'Deadlift',
            primaryMuscle: 'back',
            secondaryMuscles: ['legs', 'core'],
            equipment: 'barbell',
            type: 'weight_reps',
            instructions: [
                'Stand with feet hip-width apart, barbell over mid-foot, and grip the bar just outside your knees.',
                'Drive through your heels, extend your hips and knees simultaneously to lift the bar.',
                'Stand tall at the top, then reverse the movement to lower the bar back to the floor.'
            ],
            category: 'compound'
        },
        {
            id: 'bent_over_row_barbell',
            name: 'Bent Over Row (Barbell)',
            primaryMuscle: 'back',
            secondaryMuscles: ['arms'],
            equipment: 'barbell',
            type: 'weight_reps',
            instructions: [
                'Hinge at the hips with a slight knee bend, keeping your back flat and nearly parallel to the floor.',
                'Pull the barbell to your lower chest by driving your elbows back.',
                'Lower the bar under control back to arm\'s length and repeat.'
            ],
            category: 'compound'
        },
        {
            id: 'bent_over_row_dumbbell',
            name: 'Bent Over Row (Dumbbell)',
            primaryMuscle: 'back',
            secondaryMuscles: ['arms'],
            equipment: 'dumbbell',
            type: 'weight_reps',
            instructions: [
                'Place one knee and hand on a bench, holding a dumbbell in the other hand.',
                'Pull the dumbbell up to your hip by squeezing your shoulder blade back.',
                'Lower the weight slowly and repeat for all reps before switching sides.'
            ],
            category: 'compound'
        },
        {
            id: 'lat_pulldown',
            name: 'Lat Pulldown',
            primaryMuscle: 'back',
            secondaryMuscles: ['arms'],
            equipment: 'cable',
            type: 'weight_reps',
            instructions: [
                'Sit at the lat pulldown machine and grip the bar wider than shoulder width.',
                'Pull the bar down to your upper chest while squeezing your shoulder blades together.',
                'Slowly return the bar to the top with arms fully extended and repeat.'
            ],
            category: 'compound'
        },
        {
            id: 'seated_cable_row',
            name: 'Seated Cable Row',
            primaryMuscle: 'back',
            secondaryMuscles: ['arms'],
            equipment: 'cable',
            type: 'weight_reps',
            instructions: [
                'Sit upright at the cable row station with feet on the footplate and knees slightly bent.',
                'Pull the handle to your abdomen by driving your elbows straight back.',
                'Extend your arms back to the starting position with control and repeat.'
            ],
            category: 'compound'
        },
        {
            id: 't_bar_row',
            name: 'T-Bar Row',
            primaryMuscle: 'back',
            secondaryMuscles: ['arms', 'shoulders'],
            equipment: 'barbell',
            type: 'weight_reps',
            instructions: [
                'Straddle the T-bar or landmine bar and grip the handles with both hands.',
                'Hinge forward at the hips and pull the weight up toward your chest.',
                'Lower the weight under control and repeat, keeping your back flat throughout.'
            ],
            category: 'compound'
        },
        {
            id: 'pull_up',
            name: 'Pull Up',
            primaryMuscle: 'back',
            secondaryMuscles: ['arms'],
            equipment: 'bodyweight',
            type: 'bodyweight_reps',
            instructions: [
                'Hang from a pull-up bar with an overhand grip slightly wider than shoulder width.',
                'Pull yourself up until your chin is above the bar by engaging your back muscles.',
                'Lower yourself slowly back to a dead hang and repeat.'
            ],
            category: 'compound'
        },
        {
            id: 'chin_up',
            name: 'Chin Up',
            primaryMuscle: 'back',
            secondaryMuscles: ['arms'],
            equipment: 'bodyweight',
            type: 'bodyweight_reps',
            instructions: [
                'Hang from a pull-up bar with an underhand (supinated) grip at shoulder width.',
                'Pull yourself up until your chin clears the bar, engaging biceps and back.',
                'Lower yourself under control to a full hang and repeat.'
            ],
            category: 'compound'
        },
        {
            id: 'face_pull',
            name: 'Face Pull',
            primaryMuscle: 'shoulders',
            secondaryMuscles: ['back'],
            equipment: 'cable',
            type: 'weight_reps',
            instructions: [
                'Set a cable pulley to upper chest height and attach a rope handle.',
                'Pull the rope toward your face, separating your hands and squeezing your rear delts.',
                'Slowly return to the starting position with arms extended and repeat.'
            ],
            category: 'isolation'
        },

        // -----------------------------------------------------------
        //  SHOULDERS  (9 exercises)
        // -----------------------------------------------------------
        {
            id: 'overhead_press_barbell',
            name: 'Overhead Press (Barbell)',
            primaryMuscle: 'shoulders',
            secondaryMuscles: ['arms', 'core'],
            equipment: 'barbell',
            type: 'weight_reps',
            instructions: [
                'Stand with feet shoulder-width apart and unrack the bar at shoulder height.',
                'Press the bar straight overhead until your arms are fully locked out.',
                'Lower the bar back to shoulder height under control and repeat.'
            ],
            category: 'compound'
        },
        {
            id: 'overhead_press_dumbbell',
            name: 'Overhead Press (Dumbbell)',
            primaryMuscle: 'shoulders',
            secondaryMuscles: ['arms', 'core'],
            equipment: 'dumbbell',
            type: 'weight_reps',
            instructions: [
                'Sit or stand holding dumbbells at shoulder height with palms facing forward.',
                'Press the dumbbells overhead until your arms are fully extended.',
                'Lower the dumbbells back to shoulder level and repeat.'
            ],
            category: 'compound'
        },
        {
            id: 'lateral_raise_dumbbell',
            name: 'Lateral Raise',
            primaryMuscle: 'shoulders',
            secondaryMuscles: [],
            equipment: 'dumbbell',
            type: 'weight_reps',
            instructions: [
                'Stand with a dumbbell in each hand at your sides, palms facing inward.',
                'Raise the dumbbells out to the sides until your arms are parallel to the floor.',
                'Lower the weights slowly back to your sides and repeat.'
            ],
            category: 'isolation'
        },
        {
            id: 'front_raise',
            name: 'Front Raise',
            primaryMuscle: 'shoulders',
            secondaryMuscles: [],
            equipment: 'dumbbell',
            type: 'weight_reps',
            instructions: [
                'Stand holding dumbbells in front of your thighs with palms facing your body.',
                'Raise one or both dumbbells in front of you to shoulder height with a slight elbow bend.',
                'Lower the weight slowly and repeat, alternating arms if desired.'
            ],
            category: 'isolation'
        },
        {
            id: 'rear_delt_fly',
            name: 'Rear Delt Fly',
            primaryMuscle: 'shoulders',
            secondaryMuscles: ['back'],
            equipment: 'dumbbell',
            type: 'weight_reps',
            instructions: [
                'Bend at the hips with a flat back, holding dumbbells below your chest.',
                'Raise the dumbbells out to the sides by squeezing your shoulder blades together.',
                'Lower the dumbbells slowly back to the starting position and repeat.'
            ],
            category: 'isolation'
        },
        {
            id: 'arnold_press',
            name: 'Arnold Press',
            primaryMuscle: 'shoulders',
            secondaryMuscles: ['arms'],
            equipment: 'dumbbell',
            type: 'weight_reps',
            instructions: [
                'Hold dumbbells in front of you at shoulder height with palms facing your body.',
                'Rotate your palms outward as you press the dumbbells overhead.',
                'Reverse the motion back to the starting position and repeat.'
            ],
            category: 'compound'
        },
        {
            id: 'upright_row',
            name: 'Upright Row',
            primaryMuscle: 'shoulders',
            secondaryMuscles: ['arms'],
            equipment: 'barbell',
            type: 'weight_reps',
            instructions: [
                'Stand holding a barbell with a narrow overhand grip in front of your thighs.',
                'Pull the bar straight up along your body to chin height, leading with your elbows.',
                'Lower the bar slowly back to the starting position and repeat.'
            ],
            category: 'compound'
        },
        {
            id: 'shrug_barbell',
            name: 'Shrug (Barbell)',
            primaryMuscle: 'shoulders',
            secondaryMuscles: [],
            equipment: 'barbell',
            type: 'weight_reps',
            instructions: [
                'Stand holding a barbell at arm\'s length with an overhand grip.',
                'Shrug your shoulders straight up toward your ears as high as possible.',
                'Hold briefly at the top, then lower your shoulders back down and repeat.'
            ],
            category: 'isolation'
        },
        {
            id: 'shrug_dumbbell',
            name: 'Shrug (Dumbbell)',
            primaryMuscle: 'shoulders',
            secondaryMuscles: [],
            equipment: 'dumbbell',
            type: 'weight_reps',
            instructions: [
                'Stand holding a dumbbell in each hand at your sides.',
                'Shrug your shoulders straight up toward your ears as high as possible.',
                'Lower your shoulders slowly and repeat for the desired number of reps.'
            ],
            category: 'isolation'
        },

        // -----------------------------------------------------------
        //  LEGS  (12 exercises)
        // -----------------------------------------------------------
        {
            id: 'squat_barbell',
            name: 'Squat (Barbell)',
            primaryMuscle: 'legs',
            secondaryMuscles: ['core'],
            equipment: 'barbell',
            type: 'weight_reps',
            instructions: [
                'Position the barbell on your upper traps, unrack it, and step back with feet shoulder-width apart.',
                'Bend your knees and hips to lower your body until your thighs are at least parallel to the floor.',
                'Drive through your heels to stand back up to the starting position.'
            ],
            category: 'compound'
        },
        {
            id: 'front_squat',
            name: 'Front Squat',
            primaryMuscle: 'legs',
            secondaryMuscles: ['core'],
            equipment: 'barbell',
            type: 'weight_reps',
            instructions: [
                'Rest the barbell on the front of your shoulders with elbows high and upper arms parallel to the floor.',
                'Squat down while keeping your torso as upright as possible.',
                'Drive through your heels to return to standing and repeat.'
            ],
            category: 'compound'
        },
        {
            id: 'leg_press',
            name: 'Leg Press',
            primaryMuscle: 'legs',
            secondaryMuscles: [],
            equipment: 'machine',
            type: 'weight_reps',
            instructions: [
                'Sit in the leg press machine with your back flat against the pad and feet shoulder-width on the platform.',
                'Release the safety and lower the platform by bending your knees toward your chest.',
                'Press the platform back up by extending your legs, stopping just short of locking your knees.'
            ],
            category: 'compound'
        },
        {
            id: 'lunges',
            name: 'Lunges',
            primaryMuscle: 'legs',
            secondaryMuscles: ['core'],
            equipment: 'dumbbell',
            type: 'weight_reps',
            instructions: [
                'Stand upright holding dumbbells at your sides with feet together.',
                'Step forward with one leg and lower your hips until both knees are bent at 90 degrees.',
                'Push off the front foot to return to the starting position and alternate legs.'
            ],
            category: 'compound'
        },
        {
            id: 'romanian_deadlift',
            name: 'Romanian Deadlift',
            primaryMuscle: 'legs',
            secondaryMuscles: ['back'],
            equipment: 'barbell',
            type: 'weight_reps',
            instructions: [
                'Stand with feet hip-width apart holding a barbell at hip height with an overhand grip.',
                'Hinge at the hips and push them back, lowering the bar along your legs with a slight knee bend.',
                'Return to standing by driving your hips forward, squeezing your glutes at the top.'
            ],
            category: 'compound'
        },
        {
            id: 'leg_extension',
            name: 'Leg Extension',
            primaryMuscle: 'legs',
            secondaryMuscles: [],
            equipment: 'machine',
            type: 'weight_reps',
            instructions: [
                'Sit in the leg extension machine with the pad resting on your lower shins.',
                'Extend your legs fully by contracting your quadriceps.',
                'Lower the weight slowly back to the starting position and repeat.'
            ],
            category: 'isolation'
        },
        {
            id: 'leg_curl',
            name: 'Leg Curl',
            primaryMuscle: 'legs',
            secondaryMuscles: [],
            equipment: 'machine',
            type: 'weight_reps',
            instructions: [
                'Lie face down on the leg curl machine with the pad just above your heels.',
                'Curl your legs up toward your glutes by contracting your hamstrings.',
                'Lower the weight slowly back to the starting position and repeat.'
            ],
            category: 'isolation'
        },
        {
            id: 'calf_raise_standing',
            name: 'Calf Raise (Standing)',
            primaryMuscle: 'legs',
            secondaryMuscles: [],
            equipment: 'machine',
            type: 'weight_reps',
            instructions: [
                'Stand on the calf raise machine with the balls of your feet on the platform edge.',
                'Rise up on your toes as high as possible, squeezing your calves at the top.',
                'Lower your heels below the platform to get a full stretch, then repeat.'
            ],
            category: 'isolation'
        },
        {
            id: 'calf_raise_seated',
            name: 'Calf Raise (Seated)',
            primaryMuscle: 'legs',
            secondaryMuscles: [],
            equipment: 'machine',
            type: 'weight_reps',
            instructions: [
                'Sit in the seated calf raise machine with the pads on your lower thighs.',
                'Press up on your toes as high as possible, squeezing your calves.',
                'Lower your heels slowly to get a deep stretch and repeat.'
            ],
            category: 'isolation'
        },
        {
            id: 'bulgarian_split_squat',
            name: 'Bulgarian Split Squat',
            primaryMuscle: 'legs',
            secondaryMuscles: ['core'],
            equipment: 'dumbbell',
            type: 'weight_reps',
            instructions: [
                'Stand a few feet in front of a bench and place one foot on the bench behind you.',
                'Lower your body by bending your front knee until your thigh is parallel to the floor.',
                'Drive through your front heel to return to the starting position and repeat.'
            ],
            category: 'compound'
        },
        {
            id: 'hip_thrust',
            name: 'Hip Thrust',
            primaryMuscle: 'legs',
            secondaryMuscles: ['core'],
            equipment: 'barbell',
            type: 'weight_reps',
            instructions: [
                'Sit on the floor with your upper back against a bench and a barbell across your hips.',
                'Drive through your heels to thrust your hips upward until your body forms a straight line.',
                'Lower your hips back down slowly and repeat, squeezing your glutes at the top.'
            ],
            category: 'compound'
        },
        {
            id: 'goblet_squat',
            name: 'Goblet Squat',
            primaryMuscle: 'legs',
            secondaryMuscles: ['core'],
            equipment: 'dumbbell',
            type: 'weight_reps',
            instructions: [
                'Hold a dumbbell vertically at chest height with both hands cupping the top end.',
                'Squat down by pushing your hips back and bending your knees, keeping your chest up.',
                'Drive through your heels to stand back up and repeat.'
            ],
            category: 'compound'
        },

        // -----------------------------------------------------------
        //  ARMS  (10 exercises)
        // -----------------------------------------------------------
        {
            id: 'bicep_curl_barbell',
            name: 'Bicep Curl (Barbell)',
            primaryMuscle: 'arms',
            secondaryMuscles: [],
            equipment: 'barbell',
            type: 'weight_reps',
            instructions: [
                'Stand with feet shoulder-width apart holding a barbell with an underhand grip.',
                'Curl the bar up to shoulder height by contracting your biceps, keeping your elbows pinned to your sides.',
                'Lower the bar slowly back to the starting position and repeat.'
            ],
            category: 'isolation'
        },
        {
            id: 'bicep_curl_dumbbell',
            name: 'Bicep Curl (Dumbbell)',
            primaryMuscle: 'arms',
            secondaryMuscles: [],
            equipment: 'dumbbell',
            type: 'weight_reps',
            instructions: [
                'Stand holding a dumbbell in each hand at your sides with palms facing forward.',
                'Curl both dumbbells up toward your shoulders while keeping your elbows stationary.',
                'Lower the weights back down under control and repeat.'
            ],
            category: 'isolation'
        },
        {
            id: 'hammer_curl',
            name: 'Hammer Curl',
            primaryMuscle: 'arms',
            secondaryMuscles: [],
            equipment: 'dumbbell',
            type: 'weight_reps',
            instructions: [
                'Stand holding dumbbells at your sides with palms facing each other (neutral grip).',
                'Curl the dumbbells up to shoulder level without rotating your wrists.',
                'Lower the weights slowly back to the starting position and repeat.'
            ],
            category: 'isolation'
        },
        {
            id: 'preacher_curl',
            name: 'Preacher Curl',
            primaryMuscle: 'arms',
            secondaryMuscles: [],
            equipment: 'barbell',
            type: 'weight_reps',
            instructions: [
                'Sit at a preacher bench with your upper arms resting flat on the pad.',
                'Curl the bar up toward your shoulders, squeezing your biceps at the top.',
                'Lower the bar slowly until your arms are nearly straight and repeat.'
            ],
            category: 'isolation'
        },
        {
            id: 'concentration_curl',
            name: 'Concentration Curl',
            primaryMuscle: 'arms',
            secondaryMuscles: [],
            equipment: 'dumbbell',
            type: 'weight_reps',
            instructions: [
                'Sit on a bench with legs apart and brace the back of your arm against your inner thigh.',
                'Curl the dumbbell up toward your shoulder while keeping your upper arm stationary.',
                'Lower the dumbbell slowly and repeat for all reps before switching arms.'
            ],
            category: 'isolation'
        },
        {
            id: 'tricep_pushdown',
            name: 'Tricep Pushdown',
            primaryMuscle: 'arms',
            secondaryMuscles: [],
            equipment: 'cable',
            type: 'weight_reps',
            instructions: [
                'Stand at a cable machine with a straight or V-bar attached to the high pulley.',
                'Push the bar down by extending your arms fully, keeping your elbows pinned to your sides.',
                'Slowly let the bar come back up to chest height and repeat.'
            ],
            category: 'isolation'
        },
        {
            id: 'overhead_tricep_extension',
            name: 'Overhead Tricep Extension',
            primaryMuscle: 'arms',
            secondaryMuscles: [],
            equipment: 'dumbbell',
            type: 'weight_reps',
            instructions: [
                'Hold a dumbbell with both hands overhead, arms fully extended.',
                'Lower the dumbbell behind your head by bending your elbows, keeping your upper arms still.',
                'Extend your arms to press the dumbbell back overhead and repeat.'
            ],
            category: 'isolation'
        },
        {
            id: 'skull_crusher',
            name: 'Skull Crusher',
            primaryMuscle: 'arms',
            secondaryMuscles: [],
            equipment: 'barbell',
            type: 'weight_reps',
            instructions: [
                'Lie on a flat bench holding an EZ-bar or barbell with arms extended over your chest.',
                'Lower the bar toward your forehead by bending only at the elbows.',
                'Extend your arms to push the bar back to the starting position and repeat.'
            ],
            category: 'isolation'
        },
        {
            id: 'close_grip_bench',
            name: 'Close Grip Bench Press',
            primaryMuscle: 'arms',
            secondaryMuscles: ['chest'],
            equipment: 'barbell',
            type: 'weight_reps',
            instructions: [
                'Lie on a flat bench and grip the bar with hands about shoulder-width apart.',
                'Lower the bar to your lower chest, keeping your elbows close to your body.',
                'Press the bar back up to full lockout, focusing on your triceps.'
            ],
            category: 'compound'
        },
        {
            id: 'dip',
            name: 'Dip',
            primaryMuscle: 'arms',
            secondaryMuscles: ['chest', 'shoulders'],
            equipment: 'bodyweight',
            type: 'bodyweight_reps',
            instructions: [
                'Grip the parallel bars and lift yourself up with arms fully extended.',
                'Lower your body by bending your elbows until your upper arms are parallel to the floor.',
                'Push yourself back up to the starting position, keeping your torso upright for tricep emphasis.'
            ],
            category: 'compound'
        },

        // -----------------------------------------------------------
        //  CORE  (8 exercises)
        // -----------------------------------------------------------
        {
            id: 'plank',
            name: 'Plank',
            primaryMuscle: 'core',
            secondaryMuscles: ['shoulders'],
            equipment: 'bodyweight',
            type: 'duration',
            instructions: [
                'Start in a forearm plank position with elbows under your shoulders and body in a straight line.',
                'Engage your core, glutes, and quads to keep your hips from sagging or piking.',
                'Hold the position for the target duration, breathing steadily throughout.'
            ],
            category: 'isolation'
        },
        {
            id: 'crunch',
            name: 'Crunch',
            primaryMuscle: 'core',
            secondaryMuscles: [],
            equipment: 'bodyweight',
            type: 'bodyweight_reps',
            instructions: [
                'Lie on your back with knees bent, feet flat on the floor, and hands behind your head.',
                'Curl your upper body toward your knees by contracting your abs.',
                'Lower back down slowly without letting your shoulders fully rest on the floor.'
            ],
            category: 'isolation'
        },
        {
            id: 'hanging_leg_raise',
            name: 'Hanging Leg Raise',
            primaryMuscle: 'core',
            secondaryMuscles: [],
            equipment: 'bodyweight',
            type: 'bodyweight_reps',
            instructions: [
                'Hang from a pull-up bar with arms fully extended and legs straight.',
                'Raise your legs together until they are parallel to the floor or higher.',
                'Lower your legs slowly back to the starting position without swinging.'
            ],
            category: 'isolation'
        },
        {
            id: 'cable_crunch',
            name: 'Cable Crunch',
            primaryMuscle: 'core',
            secondaryMuscles: [],
            equipment: 'cable',
            type: 'weight_reps',
            instructions: [
                'Kneel in front of a cable machine with a rope attachment at the high pulley.',
                'Hold the rope at your forehead and crunch down by flexing your spine.',
                'Return slowly to the upright kneeling position and repeat.'
            ],
            category: 'isolation'
        },
        {
            id: 'ab_wheel_rollout',
            name: 'Ab Wheel Rollout',
            primaryMuscle: 'core',
            secondaryMuscles: ['shoulders'],
            equipment: 'other',
            type: 'bodyweight_reps',
            instructions: [
                'Kneel on the floor holding an ab wheel with both hands.',
                'Roll the wheel forward, extending your body as far as you can while keeping your core tight.',
                'Pull the wheel back toward your knees by contracting your abs and return to the start.'
            ],
            category: 'isolation'
        },
        {
            id: 'russian_twist',
            name: 'Russian Twist',
            primaryMuscle: 'core',
            secondaryMuscles: [],
            equipment: 'bodyweight',
            type: 'bodyweight_reps',
            instructions: [
                'Sit on the floor with knees bent, lean back slightly, and lift your feet off the ground.',
                'Twist your torso to one side, touching the floor beside your hip.',
                'Twist to the other side to complete one rep, keeping your core engaged throughout.'
            ],
            category: 'isolation'
        },
        {
            id: 'bicycle_crunch',
            name: 'Bicycle Crunch',
            primaryMuscle: 'core',
            secondaryMuscles: [],
            equipment: 'bodyweight',
            type: 'bodyweight_reps',
            instructions: [
                'Lie on your back with hands behind your head and legs lifted with knees bent at 90 degrees.',
                'Bring your right elbow to your left knee while extending your right leg.',
                'Alternate sides in a pedaling motion, keeping your core engaged the entire time.'
            ],
            category: 'isolation'
        },
        {
            id: 'mountain_climber',
            name: 'Mountain Climber',
            primaryMuscle: 'core',
            secondaryMuscles: ['legs', 'shoulders'],
            equipment: 'bodyweight',
            type: 'bodyweight_reps',
            instructions: [
                'Start in a push-up position with arms extended and body in a straight line.',
                'Drive one knee toward your chest, then quickly switch legs.',
                'Continue alternating legs at a fast pace while keeping your hips level.'
            ],
            category: 'cardio'
        },

        // -----------------------------------------------------------
        //  CARDIO  (6 exercises)
        // -----------------------------------------------------------
        {
            id: 'treadmill',
            name: 'Treadmill',
            primaryMuscle: 'cardio',
            secondaryMuscles: ['legs'],
            equipment: 'machine',
            type: 'cardio',
            instructions: [
                'Step on the treadmill and select your desired speed and incline.',
                'Walk, jog, or run at a steady pace while maintaining good posture.',
                'Cool down by gradually reducing speed before stepping off.'
            ],
            category: 'cardio'
        },
        {
            id: 'cycling',
            name: 'Cycling',
            primaryMuscle: 'cardio',
            secondaryMuscles: ['legs'],
            equipment: 'machine',
            type: 'cardio',
            instructions: [
                'Adjust the seat height so your legs have a slight bend at the bottom of each pedal stroke.',
                'Pedal at a steady cadence, adjusting resistance to match your desired intensity.',
                'Maintain an upright posture and keep a relaxed grip on the handlebars.'
            ],
            category: 'cardio'
        },
        {
            id: 'rowing',
            name: 'Rowing',
            primaryMuscle: 'cardio',
            secondaryMuscles: ['back', 'legs', 'arms'],
            equipment: 'machine',
            type: 'cardio',
            instructions: [
                'Sit on the rowing machine with feet strapped in and grip the handle with both hands.',
                'Push off with your legs first, then lean back slightly and pull the handle to your lower chest.',
                'Reverse the motion by extending arms, leaning forward, and bending your knees to return.'
            ],
            category: 'cardio'
        },
        {
            id: 'elliptical',
            name: 'Elliptical',
            primaryMuscle: 'cardio',
            secondaryMuscles: ['legs'],
            equipment: 'machine',
            type: 'cardio',
            instructions: [
                'Step onto the elliptical and grip the handles or moving arms.',
                'Begin pedaling in a smooth, controlled motion at your desired resistance.',
                'Maintain an upright posture and steady rhythm for the duration of your workout.'
            ],
            category: 'cardio'
        },
        {
            id: 'jump_rope',
            name: 'Jump Rope',
            primaryMuscle: 'cardio',
            secondaryMuscles: ['legs', 'arms'],
            equipment: 'other',
            type: 'cardio',
            instructions: [
                'Hold the rope handles at hip height with elbows close to your sides.',
                'Swing the rope over your head and jump just high enough to clear it.',
                'Land softly on the balls of your feet and maintain a steady rhythm.'
            ],
            category: 'cardio'
        },
        {
            id: 'stairmaster',
            name: 'Stairmaster',
            primaryMuscle: 'cardio',
            secondaryMuscles: ['legs'],
            equipment: 'machine',
            type: 'cardio',
            instructions: [
                'Step onto the Stairmaster and grip the handrails lightly for balance.',
                'Begin stepping at a moderate pace, pushing through your whole foot on each step.',
                'Maintain an upright posture and avoid leaning on the rails throughout the session.'
            ],
            category: 'cardio'
        }
    ];

    // ===============================================================
    //  SERVICE METHODS
    // ===============================================================

    /**
     * getAll() - Returns the full exercise list: built-in + any custom
     * exercises the user has added. Custom exercises are stored in
     * localStorage via StorageService.
     */
    function getAll() {
        try {
            var custom = StorageService.get('customExercises') || [];
            return EXERCISES.concat(custom);
        } catch (e) {
            console.warn('ExerciseService.getAll error:', e);
            return EXERCISES;
        }
    }

    /**
     * getById(id) - Find a single exercise by its unique ID.
     * Returns null if not found.
     */
    function getById(id) {
        try {
            if (!id) { return null; }
            var all = getAll();
            for (var i = 0; i < all.length; i++) {
                if (all[i].id === id) { return all[i]; }
            }
            return null;
        } catch (e) {
            console.warn('ExerciseService.getById error:', e);
            return null;
        }
    }

    /**
     * getByMuscle(muscle) - Filter exercises by primary muscle group.
     * Example: getByMuscle('chest') returns all chest exercises.
     */
    function getByMuscle(muscle) {
        try {
            if (!muscle) { return []; }
            var all = getAll();
            var results = [];
            for (var i = 0; i < all.length; i++) {
                if (all[i].primaryMuscle === muscle) { results.push(all[i]); }
            }
            return results;
        } catch (e) {
            console.warn('ExerciseService.getByMuscle error:', e);
            return [];
        }
    }

    /**
     * getByEquipment(eq) - Filter exercises by equipment type.
     * Example: getByEquipment('barbell') returns all barbell exercises.
     */
    function getByEquipment(eq) {
        try {
            if (!eq) { return []; }
            var all = getAll();
            var results = [];
            for (var i = 0; i < all.length; i++) {
                if (all[i].equipment === eq) { results.push(all[i]); }
            }
            return results;
        } catch (e) {
            console.warn('ExerciseService.getByEquipment error:', e);
            return [];
        }
    }

    /**
     * search(query) - Case-insensitive name search across all exercises.
     * Returns exercises whose name contains the query string.
     */
    function search(query) {
        try {
            if (!query) { return getAll(); }
            var q = query.toLowerCase();
            var all = getAll();
            var results = [];
            for (var i = 0; i < all.length; i++) {
                if (all[i].name.toLowerCase().indexOf(q) !== -1) {
                    results.push(all[i]);
                }
            }
            return results;
        } catch (e) {
            console.warn('ExerciseService.search error:', e);
            return [];
        }
    }

    /**
     * getMuscleGroups() - Returns the list of valid primary muscle group
     * strings. Useful for building filter dropdowns in the UI.
     */
    function getMuscleGroups() {
        return ['chest', 'back', 'shoulders', 'legs', 'arms', 'core', 'cardio'];
    }

    /**
     * getEquipmentTypes() - Returns the list of valid equipment strings.
     * Useful for building filter dropdowns in the UI.
     */
    function getEquipmentTypes() {
        return ['barbell', 'dumbbell', 'machine', 'cable', 'bodyweight'];
    }

    /**
     * addCustomExercise(exercise) - Save a user-created exercise to
     * localStorage. The exercise object should follow the same schema
     * as the built-in exercises above.
     */
    function addCustomExercise(exercise) {
        try {
            if (!exercise || !exercise.id) { return false; }
            var custom = StorageService.get('customExercises') || [];
            custom.push(exercise);
            StorageService.set('customExercises', custom);
            return true;
        } catch (e) {
            console.warn('ExerciseService.addCustomExercise error:', e);
            return false;
        }
    }

    /**
     * deleteCustomExercise(id) - Remove a custom exercise from storage
     * by its ID. Built-in exercises cannot be deleted.
     */
    function deleteCustomExercise(id) {
        try {
            if (!id) { return false; }
            var custom = StorageService.get('customExercises') || [];
            var filtered = [];
            for (var i = 0; i < custom.length; i++) {
                if (custom[i].id !== id) { filtered.push(custom[i]); }
            }
            StorageService.set('customExercises', filtered);
            return true;
        } catch (e) {
            console.warn('ExerciseService.deleteCustomExercise error:', e);
            return false;
        }
    }

    // ===============================================================
    //  PUBLIC API
    // ===============================================================
    // This returned object is the singleton that AngularJS caches and
    // injects wherever 'ExerciseService' is requested.

    return {
        getAll:               getAll,
        getById:              getById,
        getByMuscle:          getByMuscle,
        getByEquipment:       getByEquipment,
        search:               search,
        getMuscleGroups:       getMuscleGroups,
        getEquipmentTypes:    getEquipmentTypes,
        addCustomExercise:    addCustomExercise,
        deleteCustomExercise: deleteCustomExercise
    };

}]);
