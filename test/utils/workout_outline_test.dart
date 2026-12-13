import 'package:flutter_test/flutter_test.dart';
import 'package:fitapp/models/exercise.dart';
import 'package:fitapp/models/workout.dart';
import 'package:fitapp/utils/workout_outline.dart';

void main() {
  Workout buildWorkout({
    String name = 'Push Day',
    String? description,
    List<Exercise> exercises = const [],
    String? schedule,
    String? programId,
  }) {
    return Workout(
      id: 'workout-1',
      programId: programId,
      name: name,
      description: description,
      type: 'strength',
      schedule: schedule,
      exercises: exercises,
    );
  }

  group('formatWorkoutOutline', () {
    test('mixed routine previews as plain text with exact rows', () {
      final workout = buildWorkout(
        exercises: [
          Exercise(
            id: 'ex-1',
            name: 'Plank',
            sets: 3,
            durationSeconds: 30,
            order: 0,
          ),
          Exercise(id: 'ex-2', name: 'Row', sets: 3, reps: 8, order: 1),
        ],
      );

      final outline = formatWorkoutOutline(workout);

      expect(
        outline,
        'Push Day\n'
        '1. Plank | 3 sets | 30 s\n'
        '2. Row | 3 sets | 8 reps',
      );
    });

    test('title comes first, one numbered line per exercise', () {
      final outline = formatWorkoutOutline(buildWorkout(
        name: 'Leg Day',
        exercises: [
          Exercise(id: 'ex-1', name: 'Squat', sets: 5, reps: 5, order: 0),
        ],
      ));

      final lines = outline.split('\n');
      expect(lines.first, 'Leg Day');
      expect(lines.length, 2);
      expect(lines[1], '1. Squat | 5 sets | 5 reps');
    });

    test('repeated exercises keep their own line', () {
      final plank = Exercise(
        id: 'ex-1',
        name: 'Plank',
        sets: 3,
        durationSeconds: 30,
        order: 0,
      );
      final workout = buildWorkout(exercises: [
        plank,
        Exercise(id: 'ex-2', name: 'Row', sets: 3, reps: 8, order: 1),
        Exercise(
          id: 'ex-1-copy',
          name: 'Plank',
          sets: 3,
          durationSeconds: 45,
          order: 2,
        ),
      ]);

      final lines = formatWorkoutOutline(workout).split('\n');

      expect(lines, [
        'Push Day',
        '1. Plank | 3 sets | 30 s',
        '2. Row | 3 sets | 8 reps',
        '3. Plank | 3 sets | 45 s',
      ]);
    });

    test('missing fields produce no placeholders', () {
      final outline = formatWorkoutOutline(buildWorkout(exercises: [
        Exercise(id: 'ex-1', name: 'Squat', sets: 3, order: 0),
      ]));

      expect(outline.split('\n')[1], '1. Squat | 3 sets');
      expect(outline, isNot(contains('—')));
      expect(outline, isNot(contains('null')));
    });

    test('reps and duration together render in sets, reps, duration order',
        () {
      final outline = formatWorkoutOutline(buildWorkout(exercises: [
        Exercise(
          id: 'ex-1',
          name: 'Burpee',
          sets: 4,
          reps: 12,
          durationSeconds: 60,
          order: 0,
        ),
      ]));

      expect(outline.split('\n')[1], '1. Burpee | 4 sets | 12 reps | 60 s');
    });

    test('notes, weights, links, IDs and schedule metadata are excluded', () {
      final outline = formatWorkoutOutline(buildWorkout(
        description: 'desc-secret',
        schedule: 'Mon/Wed/Fri',
        programId: 'prog-9',
        exercises: [
          Exercise(
            id: 'ex-secret',
            name: 'Deadlift',
            sets: 3,
            reps: 5,
            weight: '140 kg',
            durationSeconds: 45,
            restSeconds: 120,
            notes: 'brace hard',
            order: 0,
            tags: ['posterior', 'heavy'],
            videoUrl: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
            libraryExerciseId: 'lib-3',
          ),
        ],
      ));

      expect(outline.split('\n')[1], '1. Deadlift | 3 sets | 5 reps | 45 s');
      for (final excluded in [
        'brace hard',
        '140 kg',
        'dQw4w9WgXcQ',
        'ex-secret',
        'Mon/Wed/Fri',
        'prog-9',
        'desc-secret',
        '120',
        'posterior',
        'lib-3',
      ]) {
        expect(outline, isNot(contains(excluded)), reason: '$excluded leaked');
      }
    });

    test('empty exercise list yields just the title', () {
      expect(formatWorkoutOutline(buildWorkout()), 'Push Day');
    });
  });
}