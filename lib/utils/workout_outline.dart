/// Plain-text outline of a workout, ready for the clipboard.
///
/// An athlete can send a routine to a training partner without sharing
/// screenshots or giving them access to the app: the title comes first,
/// then one numbered line per exercise in display order (repeated
/// exercises keep their own line). Each line carries the exercise name,
/// its sets, and reps or duration when present. Notes, weights, links,
/// IDs and schedule metadata are omitted; missing fields produce no
/// placeholders.
library;

import '../models/workout.dart';

/// Formats [workout] as a plain-text outline (title line plus one
/// numbered exercise line per entry).
String formatWorkoutOutline(Workout workout) {
  final lines = <String>[workout.name];
  for (final entry in workout.exercises.asMap().entries) {
    final number = entry.key + 1;
    final exercise = entry.value;
    final parts = <String>[exercise.name, '${exercise.sets} sets'];
    if (exercise.reps != null) parts.add('${exercise.reps} reps');
    if (exercise.durationSeconds != null) {
      parts.add('${exercise.durationSeconds} s');
    }
    lines.add('$number. ${parts.join(' | ')}');
  }
  return lines.join('\n');
}