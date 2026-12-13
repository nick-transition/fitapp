import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:fitapp/models/exercise.dart';
import 'package:fitapp/models/workout.dart';
import 'package:fitapp/screens/workout_detail_screen.dart';
import 'package:fitapp/utils/workout_outline.dart';

void main() {
  Workout buildWorkout() => Workout(
        id: 'workout-1',
        name: 'Push Day',
        type: 'strength',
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

  String? copiedText;

  /// Mocks the platform clipboard channel and records the text set on it.
  /// With [fail], `Clipboard.setData` completes with a PlatformException.
  void mockClipboard(WidgetTester tester, {bool fail = false}) {
    copiedText = null;
    tester.binding.defaultBinaryMessenger.setMockMethodCallHandler(
      SystemChannels.platform,
      (call) async {
        if (call.method == 'Clipboard.setData') {
          if (fail) {
            throw PlatformException(code: 'clipboard-failure');
          }
          copiedText = (call.arguments as Map)['text'] as String;
        }
        return null;
      },
    );
  }

  group('WorkoutDetailScreen copy workout', () {
    testWidgets('editable mode shows Copy workout next to Edit workout',
        (tester) async {
      await tester.pumpWidget(
        MaterialApp(home: WorkoutDetailScreen(workout: buildWorkout())),
      );

      expect(find.byTooltip('Copy workout'), findsOneWidget);
      expect(find.byTooltip('Edit workout'), findsOneWidget);
    });

    testWidgets('read-only view hides the copy action', (tester) async {
      await tester.pumpWidget(
        MaterialApp(
          home: WorkoutDetailScreen(workout: buildWorkout(), readOnly: true),
        ),
      );

      expect(find.byTooltip('Copy workout'), findsNothing);
      expect(find.byTooltip('Edit workout'), findsNothing);
    });

    testWidgets('Copy opens a scrollable preview of the exact outline',
        (tester) async {
      mockClipboard(tester);
      await tester.pumpWidget(
        MaterialApp(home: WorkoutDetailScreen(workout: buildWorkout())),
      );

      await tester.tap(find.byTooltip('Copy workout'));
      await tester.pumpAndSettle();

      expect(find.text('Workout outline'), findsOneWidget);
      expect(find.text(formatWorkoutOutline(buildWorkout())), findsOneWidget);
      expect(find.text('Cancel'), findsOneWidget);
      expect(find.text('Copy'), findsOneWidget);
    });

    testWidgets('Cancel leaves the clipboard untouched', (tester) async {
      mockClipboard(tester);
      await tester.pumpWidget(
        MaterialApp(home: WorkoutDetailScreen(workout: buildWorkout())),
      );

      await tester.tap(find.byTooltip('Copy workout'));
      await tester.pumpAndSettle();
      await tester.tap(find.text('Cancel'));
      await tester.pumpAndSettle();

      expect(find.text('Workout outline'), findsNothing);
      expect(copiedText, isNull);
    });

    testWidgets('Copy writes the exact preview and closes the dialog',
        (tester) async {
      mockClipboard(tester);
      await tester.pumpWidget(
        MaterialApp(home: WorkoutDetailScreen(workout: buildWorkout())),
      );

      await tester.tap(find.byTooltip('Copy workout'));
      await tester.pumpAndSettle();
      await tester.tap(find.text('Copy'));
      await tester.pumpAndSettle();

      expect(copiedText, formatWorkoutOutline(buildWorkout()));
      expect(find.text('Workout outline'), findsNothing);
    });

    testWidgets('copy failure keeps the preview open', (tester) async {
      mockClipboard(tester, fail: true);
      await tester.pumpWidget(
        MaterialApp(home: WorkoutDetailScreen(workout: buildWorkout())),
      );

      await tester.tap(find.byTooltip('Copy workout'));
      await tester.pumpAndSettle();
      await tester.tap(find.text('Copy'));
      await tester.pumpAndSettle();

      // The dialog stays open and the user gets feedback.
      expect(find.text('Workout outline'), findsOneWidget);
      expect(
        find.text('Copy failed — please try again.'),
        findsOneWidget,
      );
      expect(copiedText, isNull);

      // Drain the SnackBar dismiss timer so the test ends cleanly.
      await tester.pump(const Duration(seconds: 5));
      await tester.pumpAndSettle();
    });
  });
}