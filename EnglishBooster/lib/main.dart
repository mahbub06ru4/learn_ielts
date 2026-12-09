import 'package:flutter/material.dart';

import 'core/services.dart';
import 'core/theme.dart';
import 'features/home/app_shell.dart';

Future<void> main() async {
  WidgetsFlutterBinding.ensureInitialized();
  await Services.create();
  runApp(const EnglishBoosterApp());
}

class EnglishBoosterApp extends StatelessWidget {
  const EnglishBoosterApp({super.key});

  @override
  Widget build(BuildContext context) {
    return ListenableBuilder(
      listenable: progress,
      builder: (context, _) => MaterialApp(
        title: 'English Booster',
        debugShowCheckedModeBanner: false,
        theme: buildTheme(),
        home: const AppShell(),
      ),
    );
  }
}
