import '../models/workout_session.dart';

/// Pure helpers for the coach's athlete calendar (issue #106).
///
/// The coach calendar combines two Firestore queries:
///
///  * the pre-existing recent-started-workout query, which orders by
///    `startedAt` and therefore — per Firestore semantics — excludes any
///    document that has no `startedAt` field, and
///  * a `scheduledAt` range query for the displayed month.
///
/// These helpers contain the merge / grouping / range logic so it can be
/// regression-tested without Firestore.
class CoachCalendarSessions {
  CoachCalendarSessions._();

  /// The half-open `scheduledAt` range for [month]: from the first local
  /// midnight of the month up to (but not including) the first local
  /// midnight of the following month.
  ///
  /// A workout scheduled exactly at midnight on the first of the following
  /// month is therefore *not* in this month's range; it appears when the
  /// coach navigates to that following month.
  static ({DateTime start, DateTime end}) scheduledRangeForMonth(
    DateTime month,
  ) {
    final start = DateTime(month.year, month.month);
    final end = DateTime(month.year, month.month + 1);
    return (start: start, end: end);
  }

  /// Whether [session]'s `scheduledAt` falls in the `scheduledAt` range
  /// for [month], mirroring the Firestore range query
  /// (`scheduledAt >= start && scheduledAt < end`).
  static bool isScheduledInMonth(WorkoutSession session, DateTime month) {
    final scheduledAt = session.scheduledAt;
    if (scheduledAt == null) return false;
    final range = scheduledRangeForMonth(month);
    return !scheduledAt.isBefore(range.start) &&
        scheduledAt.isBefore(range.end);
  }

  /// Merges the results of the started and scheduled queries by document
  /// ID. A workout carrying both timestamps appears in both query results
  /// but is returned exactly once.
  static List<WorkoutSession> mergeById(
    Iterable<WorkoutSession> started,
    Iterable<WorkoutSession> scheduled,
  ) {
    final byId = <String, WorkoutSession>{};
    for (final session in started) {
      byId[session.id] = session;
    }
    for (final session in scheduled) {
      byId.putIfAbsent(session.id, () => session);
    }
    return byId.values.toList();
  }

  /// Groups [sessions] by [WorkoutSession.calendarDate]
  /// (`scheduledAt ?? startedAt`), keyed by local calendar day — exactly
  /// the grouping the athlete's own calendar performs, so a scheduled-only
  /// workout lands on the same date for the coach and the athlete.
  static Map<DateTime, List<WorkoutSession>> groupByCalendarDate(
    Iterable<WorkoutSession> sessions,
  ) {
    final sessionsByDate = <DateTime, List<WorkoutSession>>{};
    for (final session in sessions) {
      final date = session.calendarDate;
      if (date == null) continue;
      final key = DateTime(date.year, date.month, date.day);
      sessionsByDate.putIfAbsent(key, () => []).add(session);
    }
    return sessionsByDate;
  }
}
