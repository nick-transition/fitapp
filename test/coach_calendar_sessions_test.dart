import 'package:flutter_test/flutter_test.dart';
import 'package:fitapp/models/workout_session.dart';
import 'package:fitapp/utils/coach_calendar_sessions.dart';

/// Regression tests for issue #106: scheduled-only workouts were invisible
/// on the coach's athlete calendar because its query ordered by
/// `startedAt`, which excludes documents without that field in Firestore.
///
/// The four fixtures mirror the issue's offline reproduction:
/// scheduled-only, started-only, both timestamps, and midnight Jan 1.
void main() {
  final december = DateTime(2026, 12);
  final january = DateTime(2027, 1);

  // Fixtures ---------------------------------------------------------------
  final scheduledOnly = WorkoutSession(
    id: 'scheduled-only',
    planName: 'Scheduled Only',
    scheduledAt: DateTime(2026, 12, 10, 9, 30),
  );
  final startedOnly = WorkoutSession(
    id: 'started-only',
    planName: 'Started Only',
    startedAt: DateTime(2026, 12, 12, 7, 0),
    completedAt: DateTime(2026, 12, 12, 8, 0),
  );
  final bothTimestamps = WorkoutSession(
    id: 'both',
    planName: 'Both Timestamps',
    startedAt: DateTime(2026, 12, 14, 7, 0),
    scheduledAt: DateTime(2026, 12, 15, 7, 0),
  );
  final midnightJan1 = WorkoutSession(
    id: 'midnight-jan-1',
    planName: 'New Year',
    scheduledAt: DateTime(2027, 1, 1),
  );

  /// Simulates Firestore: the startedAt-ordered query returns only docs
  /// that have startedAt; the scheduledAt range query returns only docs
  /// whose scheduledAt falls in [month]'s half-open range.
  List<WorkoutSession> startedQuery(Iterable<WorkoutSession> all) =>
      all.where((s) => s.startedAt != null).toList();

  List<WorkoutSession> scheduledQuery(
    Iterable<WorkoutSession> all,
    DateTime month,
  ) =>
      all
          .where((s) => CoachCalendarSessions.isScheduledInMonth(s, month))
          .toList();

  final all = [scheduledOnly, startedOnly, bothTimestamps, midnightJan1];

  group('scheduled range for month', () {
    test('is first local midnight up to first midnight of next month', () {
      final range = CoachCalendarSessions.scheduledRangeForMonth(december);
      expect(range.start, DateTime(2026, 12, 1));
      expect(range.end, DateTime(2027, 1, 1));
    });

    test('December range excludes midnight on Jan 1; January includes it', () {
      expect(
        CoachCalendarSessions.isScheduledInMonth(midnightJan1, december),
        isFalse,
      );
      expect(
        CoachCalendarSessions.isScheduledInMonth(midnightJan1, january),
        isTrue,
      );
    });

    test('a 12:30 AM workout stays on its own date, not the previous day', () {
      final early = WorkoutSession(
        id: 'early',
        scheduledAt: DateTime(2026, 12, 10, 0, 30),
      );
      expect(CoachCalendarSessions.isScheduledInMonth(early, december), isTrue);
      final byDate = CoachCalendarSessions.groupByCalendarDate([early]);
      expect(byDate.keys, [DateTime(2026, 12, 10)]);
    });
  });

  group('coach calendar merge (December view)', () {
    late List<WorkoutSession> merged;
    late Map<DateTime, List<WorkoutSession>> byDate;

    setUp(() {
      merged = CoachCalendarSessions.mergeById(
        startedQuery(all),
        scheduledQuery(all, december),
      );
      byDate = CoachCalendarSessions.groupByCalendarDate(merged);
    });

    test('existing started query alone misses the scheduled-only workout', () {
      // Reproduces the bug: 2 docs, no scheduled-only workout.
      expect(
        startedQuery(all).map((s) => s.id),
        unorderedEquals(['started-only', 'both']),
      );
    });

    test('scheduled-only workout appears, on the same date as the athlete', () {
      expect(merged.map((s) => s.id), contains('scheduled-only'));
      expect(byDate[DateTime(2026, 12, 10)]?.map((s) => s.id), [
        'scheduled-only',
      ]);
      // Same grouping rule the athlete calendar uses: calendarDate.
      expect(scheduledOnly.calendarDate, DateTime(2026, 12, 10, 9, 30));
    });

    test('workout with both timestamps appears once, on scheduled date', () {
      expect(merged.where((s) => s.id == 'both'), hasLength(1));
      expect(byDate[DateTime(2026, 12, 15)]?.map((s) => s.id), ['both']);
      expect(byDate[DateTime(2026, 12, 14)], isNull);
    });

    test('started-only workouts still appear', () {
      expect(byDate[DateTime(2026, 12, 12)]?.map((s) => s.id), [
        'started-only',
      ]);
    });

    test('December view returns all three December workouts exactly once', () {
      expect(merged, hasLength(3));
      expect(byDate[DateTime(2027, 1, 1)], isNull);
    });
  });

  group('coach calendar merge (January view)', () {
    test('midnight Jan 1 workout appears when coach navigates to January', () {
      final merged = CoachCalendarSessions.mergeById(
        startedQuery(all),
        scheduledQuery(all, january),
      );
      final byDate = CoachCalendarSessions.groupByCalendarDate(merged);
      expect(byDate[DateTime(2027, 1, 1)]?.map((s) => s.id), [
        'midnight-jan-1',
      ]);
    });
  });
}
