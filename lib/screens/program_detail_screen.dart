import 'package:flutter/material.dart';
import 'package:cloud_firestore/cloud_firestore.dart';
import 'package:firebase_auth/firebase_auth.dart';
import '../models/workout_program.dart';
import '../models/workout_plan.dart';
import '../widgets/plan_card.dart';

class ProgramDetailScreen extends StatefulWidget {
  final WorkoutProgram program;

  const ProgramDetailScreen({super.key, required this.program});

  @override
  State<ProgramDetailScreen> createState() => _ProgramDetailScreenState();
}

class _ProgramDetailScreenState extends State<ProgramDetailScreen> {
  // Re-subscribes the StreamBuilder when rotated; onRetry rotates it to refresh after an error.
  Key _streamKey = UniqueKey();

  void _retry() => setState(() => _streamKey = UniqueKey());

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    final user = FirebaseAuth.instance.currentUser;
    if (user == null) return const Scaffold(body: Center(child: Text('Not authenticated')));
    final uid = user.uid;

    return Scaffold(
      appBar: AppBar(title: Text(widget.program.name)),
      body: StreamBuilder<QuerySnapshot>(
        key: _streamKey,
        stream: FirebaseFirestore.instance
            .collection('users')
            .doc(uid)
            .collection('plans')
            .where('programId', isEqualTo: widget.program.id)
            .snapshots(),
        builder: (context, snapshot) {
          if (snapshot.connectionState == ConnectionState.waiting) {
            return const Center(child: CircularProgressIndicator());
          }

          // Handle error state with retry action
          if (snapshot.hasError) {
            return _ErrorRetryView(
              program: widget.program,
              error: snapshot.error.toString(),
              onRetry: _retry,
            );
          }

          final docs = snapshot.data?.docs ?? [];
          final hasDescription = widget.program.description != null && widget.program.description!.isNotEmpty;

          return ListView.separated(
            padding: const EdgeInsets.all(16),
            itemCount: docs.length + (hasDescription ? 1 : 0),
            separatorBuilder: (_, __) => const SizedBox(height: 12),
            itemBuilder: (context, index) {
              if (hasDescription && index == 0) {
                return Padding(
                  padding: const EdgeInsets.symmetric(vertical: 8),
                  child: Text(
                    widget.program.description!,
                    style: theme.textTheme.bodyMedium,
                  ),
                );
              }
              if (docs.isEmpty) {
                return Center(
                  child: Padding(
                    padding: const EdgeInsets.all(32),
                    child: Text(
                      'No workouts yet â€” ask your AI coach to create one.',
                      style: theme.textTheme.bodySmall?.copyWith(color: Colors.grey),
                    ),
                  ),
                );
              }
              final listIndex = hasDescription ? index - 1 : index;
              final doc = docs[listIndex];
              final plan = WorkoutPlan.fromMap(doc.id, doc.data() as Map<String, dynamic>);
              return PlanCard(plan: plan);
            },
          );
        },
      ),
    );
  }
}

class _ErrorRetryView extends StatelessWidget {
  final WorkoutProgram program;
  final String error;
  final VoidCallback onRetry;

  const _ErrorRetryView({
    required this.program,
    required this.error,
    required this.onRetry,
  });

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    return Center(
      child: Padding(
        padding: const EdgeInsets.all(24),
        child: Column(
          mainAxisSize: MainAxisSize.min,
          children: [
            const Icon(Icons.error_outline, size: 48, color: Colors.redAccent),
            const SizedBox(height: 16),
            Text(
              'Failed to load workouts',
              style: theme.textTheme.headlineSmall?.copyWith(fontWeight: FontWeight.w600),
              textAlign: TextAlign.center,
            ),
            const SizedBox(height: 8),
            Text(
              'Program: ${program.name}',
              style: theme.textTheme.bodyMedium?.copyWith(color: Colors.grey),
              textAlign: TextAlign.center,
            ),
            const SizedBox(height: 8),
            Text(
              error,
              style: theme.textTheme.bodySmall?.copyWith(color: Colors.redAccent),
              textAlign: TextAlign.center,
            ),
            const SizedBox(height: 24),
            FilledButton.icon(
              onPressed: onRetry,
              icon: const Icon(Icons.refresh),
              label: const Text('Try Again'),
              style: FilledButton.styleFrom(
                padding: const EdgeInsets.symmetric(horizontal: 32, vertical: 16),
              ),
            ),
          ],
        ),
      ),
    );
  }
}