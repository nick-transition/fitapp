/// Standalone comparison of one athlete's weigh-ins across mixed units.
///
/// A change of display unit must not read as a change of body mass, so every
/// observation is normalised to kilograms before the latest and earliest
/// distinct instants are compared. Pure Dart: no persistence, no UI.
library;

import 'dart:math' show max, min;

/// Kilograms per pound (exact, international avoirdupois pound).
const double kgPerLb = 0.45359237;

/// Readings at one instant may differ by at most this much (in kg) and still
/// count as equivalent.
const double weighInCollapseToleranceKg = 1e-9;

/// The unit a [WeighInObservation.mass] is expressed in.
enum WeighInUnit { kg, lb }

/// One weigh-in: an instant (any time zone), a raw mass and its unit.
class WeighInObservation {
  final DateTime instant;
  final double mass;
  final String unit;

  const WeighInObservation({
    required this.instant,
    required this.mass,
    required this.unit,
  });
}

/// Why [compareWeighIns] could not produce a change.
enum WeighInUnavailableReason {
  /// A unit other than `kg` or `lb` (case-insensitive, surrounding space
  /// allowed).
  unsupportedUnit,

  /// A mass that is NaN, infinite, zero or negative.
  invalidMass,

  /// Two readings at one instant disagree beyond the collapse tolerance.
  conflictingReadings,

  /// Fewer than two distinct instants after UTC normalisation.
  tooFewInstants,
}

/// The outcome of [compareWeighIns].
sealed class WeighInChange {
  const WeighInChange();
}

/// Latest minus earliest in kilograms: signed, unrounded, for display code.
class WeighInChangeAvailable extends WeighInChange {
  final double deltaKg;

  const WeighInChangeAvailable(this.deltaKg);
}

/// No comparable change: see [reason].
class WeighInChangeUnavailable extends WeighInChange {
  final WeighInUnavailableReason reason;

  const WeighInChangeUnavailable(this.reason);
}

/// Compares the latest and earliest distinct instants of [observations],
/// irrespective of input order.
///
/// Instants are normalised to UTC, so `00:00 UTC` and `08:00 at UTC+08` on
/// the same day are one instant. Readings at one instant collapse when they
/// agree within [weighInCollapseToleranceKg] (the collapsed value is their
/// mean, keeping the result independent of input order) and are contradictory
/// otherwise.
WeighInChange compareWeighIns(List<WeighInObservation> observations) {
  // Group normalised kilograms by instant; refuse unusable input first.
  final Map<int, List<double>> byInstant = {};
  for (final obs in observations) {
    final unit = _parseUnit(obs.unit);
    if (unit == null) {
      return const WeighInChangeUnavailable(WeighInUnavailableReason.unsupportedUnit);
    }
    if (!obs.mass.isFinite || obs.mass <= 0) {
      return const WeighInChangeUnavailable(WeighInUnavailableReason.invalidMass);
    }
    final key = obs.instant.toUtc().microsecondsSinceEpoch;
    byInstant.putIfAbsent(key, () => <double>[]).add(
      unit == WeighInUnit.lb ? obs.mass * kgPerLb : obs.mass,
    );
  }

  // Contradictory readings at a single instant block the comparison.
  for (final readings in byInstant.values) {
    if (readings.reduce(max) - readings.reduce(min) > weighInCollapseToleranceKg) {
      return const WeighInChangeUnavailable(WeighInUnavailableReason.conflictingReadings);
    }
  }

  // A change needs two distinct instants.
  if (byInstant.length < 2) {
    return const WeighInChangeUnavailable(WeighInUnavailableReason.tooFewInstants);
  }

  final keys = byInstant.keys.toList()..sort();
  final earliestKg = _mean(byInstant[keys.first]!);
  final latestKg = _mean(byInstant[keys.last]!);
  return WeighInChangeAvailable(latestKg - earliestKg);
}

WeighInUnit? _parseUnit(String raw) {
  switch (raw.trim().toLowerCase()) {
    case 'kg':
      return WeighInUnit.kg;
    case 'lb':
      return WeighInUnit.lb;
    default:
      return null;
  }
}

double _mean(List<double> values) =>
    values.reduce((a, b) => a + b) / values.length;