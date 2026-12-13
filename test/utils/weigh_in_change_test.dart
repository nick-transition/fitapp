import 'package:flutter_test/flutter_test.dart';
import 'package:fitapp/utils/weigh_in_change.dart';

void main() {
  // 2026-12-13T00:00:00Z and 2026-12-13T08:00:00+08:00 are one instant.
  final midnightUtc = DateTime.parse('2026-12-13T00:00:00Z');
  final eightAmPlus8 = DateTime.parse('2026-12-13T08:00:00+08:00');

  group('compareWeighIns mixed units', () {
    test('100 lb followed by 46 kg gives +0.640763 kg', () {
      final early = WeighInObservation(
        instant: DateTime.utc(2026, 12, 1),
        mass: 100,
        unit: 'lb',
      );
      final late = WeighInObservation(
        instant: DateTime.utc(2026, 12, 8),
        mass: 46,
        unit: 'kg',
      );

      final result = compareWeighIns([early, late]);

      expect(result, isA<WeighInChangeAvailable>());
      expect(
        (result as WeighInChangeAvailable).deltaKg,
        closeTo(0.640763, 1e-9),
        reason: '46 kg - 100 lb must normalise to +0.640763 kg',
      );
    });

    test('reversed input order gives the same signed difference', () {
      final early = WeighInObservation(
        instant: DateTime.utc(2026, 12, 1),
        mass: 100,
        unit: 'lb',
      );
      final late = WeighInObservation(
        instant: DateTime.utc(2026, 12, 8),
        mass: 46,
        unit: 'kg',
      );

      final result = compareWeighIns([late, early]);

      expect(result, isA<WeighInChangeAvailable>());
      expect(
        (result as WeighInChangeAvailable).deltaKg,
        closeTo(0.640763, 1e-9),
      );
    });

    test('lb-to-kg normalisation uses 0.45359237 kg per lb', () {
      final day1 = WeighInObservation(
        instant: DateTime.utc(2026, 12, 1),
        mass: 1,
        unit: 'lb',
      );
      final day2 = WeighInObservation(
        instant: DateTime.utc(2026, 12, 2),
        mass: 1.5,
        unit: 'lb',
      );

      final result = compareWeighIns([day1, day2]);

      expect(result, isA<WeighInChangeAvailable>());
      expect(
        (result as WeighInChangeAvailable).deltaKg,
        closeTo(0.5 * kgPerLb, 1e-12),
      );
    });
  });

  group('compareWeighIns instant normalisation', () {
    test('00:00 UTC and 08:00 at UTC+08 are one instant; equivalent '
        'readings collapse', () {
      final a = WeighInObservation(
        instant: midnightUtc,
        mass: 45,
        unit: 'kg',
      );
      final b = WeighInObservation(
        instant: eightAmPlus8,
        mass: 45.0000000005, // within the 1e-9 kg collapse tolerance
        unit: 'kg',
      );
      final c = WeighInObservation(
        instant: DateTime.utc(2026, 12, 14),
        mass: 46,
        unit: 'kg',
      );

      final result = compareWeighIns([a, b, c]);

      expect(result, isA<WeighInChangeAvailable>());
      expect((result as WeighInChangeAvailable).deltaKg, closeTo(1.0, 1e-9));
    });

    test('contradictory readings at one instant return unavailable', () {
      final a = WeighInObservation(
        instant: midnightUtc,
        mass: 45,
        unit: 'kg',
      );
      final b = WeighInObservation(
        instant: eightAmPlus8, // same instant, 1 kg apart
        mass: 46,
        unit: 'kg',
      );
      final c = WeighInObservation(
        instant: DateTime.utc(2026, 12, 14),
        mass: 47,
        unit: 'kg',
      );

      final result = compareWeighIns([a, b, c]);

      expect(result, isA<WeighInChangeUnavailable>());
      expect(
        (result as WeighInChangeUnavailable).reason,
        WeighInUnavailableReason.conflictingReadings,
      );
    });
  });

  group('compareWeighIns unchanged mass', () {
    test('equal masses on separate days give zero, distinct from '
        'unavailable', () {
      final day1 = WeighInObservation(
        instant: DateTime.utc(2026, 12, 1),
        mass: 45,
        unit: 'kg',
      );
      final day2 = WeighInObservation(
        instant: DateTime.utc(2026, 12, 8),
        mass: 45,
        unit: 'kg',
      );

      final result = compareWeighIns([day1, day2]);

      expect(result, isA<WeighInChangeAvailable>());
      expect((result as WeighInChangeAvailable).deltaKg, 0.0);
    });
  });

  group('compareWeighIns invalid input', () {
    WeighInObservation obs({
      DateTime? instant,
      double mass = 45,
      String unit = 'kg',
    }) {
      return WeighInObservation(
        instant: instant ?? DateTime.utc(2026, 12, 1),
        mass: mass,
        unit: unit,
      );
    }

    test('empty list is unavailable', () {
      final result = compareWeighIns([]);
      expect(result, isA<WeighInChangeUnavailable>());
      expect(
        (result as WeighInChangeUnavailable).reason,
        WeighInUnavailableReason.tooFewInstants,
      );
    });

    test('fewer than two distinct instants is unavailable', () {
      final single = compareWeighIns([obs()]);
      expect(single, isA<WeighInChangeUnavailable>());
      expect(
        (single as WeighInChangeUnavailable).reason,
        WeighInUnavailableReason.tooFewInstants,
      );

      // Same instant twice (equivalent, collapsed) still leaves one instant.
      final collapsed = compareWeighIns([
        obs(instant: midnightUtc, mass: 45),
        obs(instant: eightAmPlus8, mass: 45.0000000005),
      ]);
      expect(collapsed, isA<WeighInChangeUnavailable>());
      expect(
        (collapsed as WeighInChangeUnavailable).reason,
        WeighInUnavailableReason.tooFewInstants,
      );
    });

    test('nonpositive or nonfinite masses are unavailable', () {
      for (final bad in [0.0, -5.0, double.nan, double.infinity, double.negativeInfinity]) {
        final result = compareWeighIns([
          obs(mass: bad),
          obs(instant: DateTime.utc(2026, 12, 8)),
        ]);
        expect(result, isA<WeighInChangeUnavailable>(), reason: 'mass=$bad');
        expect(
          (result as WeighInChangeUnavailable).reason,
          WeighInUnavailableReason.invalidMass,
          reason: 'mass=$bad',
        );
      }
    });

    test('unsupported units are unavailable', () {
      for (final bad in ['st', '', 'lbs', 'kgg', 'Kilograms']) {
        final result = compareWeighIns([
          obs(unit: bad),
          obs(instant: DateTime.utc(2026, 12, 8)),
        ]);
        expect(result, isA<WeighInChangeUnavailable>(), reason: 'unit=$bad');
        expect(
          (result as WeighInChangeUnavailable).reason,
          WeighInUnavailableReason.unsupportedUnit,
          reason: 'unit=$bad',
        );
      }
    });

    test('case-insensitive kg/lb with surrounding space are supported', () {
      final result = compareWeighIns([
        obs(instant: DateTime.utc(2026, 12, 1), mass: 100, unit: ' LB '),
        obs(instant: DateTime.utc(2026, 12, 8), mass: 46, unit: 'Kg'),
      ]);
      expect(result, isA<WeighInChangeAvailable>());
      expect((result as WeighInChangeAvailable).deltaKg, closeTo(0.640763, 1e-9));
    });
  });
}