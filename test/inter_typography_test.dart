import 'package:fitapp/main.dart' show buildFitAppTheme;
import 'package:fitapp/screens/login_screen.dart';
import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';

void main() {
  testWidgets('theme resolves Inter headlines at w700 and body at w400', (tester) async {
    late ThemeData theme;
    // Bundled font loading is real async work; let it finish inside the
    // test so no system-fonts callback outlives the widget tree.
    await tester.runAsync(() async {
      await tester.pumpWidget(
        MaterialApp(
          theme: buildFitAppTheme(),
          home: Builder(
            builder: (context) {
              theme = Theme.of(context);
              return const Scaffold(body: Text('Sign in'));
            },
          ),
        ),
      );
      await Future<void>.delayed(const Duration(milliseconds: 300));
      await tester.pump();
    });

    expect(theme.textTheme.headlineMedium!.fontFamily, contains('Inter'));
    expect(theme.textTheme.headlineMedium!.fontWeight, FontWeight.w700);
    expect(theme.textTheme.headlineLarge!.fontWeight, FontWeight.w700);
    expect(theme.textTheme.bodyMedium!.fontFamily, contains('Inter'));
    expect(theme.textTheme.bodyMedium!.fontWeight, FontWeight.w400);
    expect(theme.textTheme.bodyLarge!.fontWeight, FontWeight.w400);

    // Material 3 default sizes stay intact (the previous theme set none).
    expect(theme.textTheme.headlineMedium!.fontSize, 28.0);
    expect(theme.textTheme.bodyMedium!.fontSize, 14.0);

    // Flush the frame scheduled by the bundled font finishing loading.
    await tester.pumpAndSettle();
  });

  testWidgets('sign-in layout survives narrow width with enlarged text', (tester) async {
    tester.view.physicalSize = const Size(360, 640);
    tester.view.devicePixelRatio = 1.0;
    addTearDown(tester.view.reset);

    await tester.pumpWidget(
      MaterialApp(
        theme: buildFitAppTheme(),
        home: Builder(
          builder: (context) => MediaQuery(
            data: MediaQuery.of(context).copyWith(
              textScaler: const TextScaler.linear(2.0),
            ),
            child: const LoginScreen(),
          ),
        ),
      ),
    );
    await tester.pump();

    expect(find.byType(LoginScreen), findsOneWidget);
    expect(tester.takeException(), isNull);
  });
}
