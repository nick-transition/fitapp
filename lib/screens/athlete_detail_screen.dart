import 'package:flutter/material.dart';
import 'package:intl/intl.dart';
import 'package:cloud_firestore/cloud_firestore.dart';
import '../models/workout_session.dart';

class AthleteDetailScreen extends StatefulWidget {
  const AthleteDetailScreen({super.key});

  @override
  State<AthleteDetailScreen> createState() => _AthleteDetailScreenState();
}

class _AthleteDetailScreenState extends State<AthleteDetailScreen> {
  late DateTime _currentMonth;
  late DateTime _monthStart;
  late DateTime _monthEnd;
  
  @override
  void initState() {
    super.initState();
    final now = DateTime.now();
    _currentMonth = DateTime(now.year, now.month);
    _updateMonthRange();
  }

  void _updateMonthRange() {
    _monthStart = DateTime(_currentMonth.year, _currentMonth.month, 1);
    _monthEnd = DateTime(_currentMonth.year, _currentMonth.month + 1, 1);
  }

  void _previousMonth() {
    setState(() {
      _currentMonth = DateTime(_currentMonth.year, _currentMonth.month - 1);
      _updateMonthRange();
    });
  }

  void _nextMonth() {
    setState(() {
      _currentMonth = DateTime(_currentMonth.year, _currentMonth.month + 1);
      _updateMonthRange();
    });
  }

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    final monthFormat = DateFormat('MMMM yyyy');

    return Scaffold(
      appBar: AppBar(
        title: Text(monthFormat.format(_currentMonth)),
        leading: IconButton(
          icon: const Icon(Icons.chevron_left),
          onPressed: _previousMonth,
        ),
        actions: [
          IconButton(
            icon: const Icon(Icons.chevron_right),
            onPressed: _nextMonth,
          ),
        ],
      ),
      body: Column(
        children: [
          // Calendar grid would go here
          Expanded(
            child: StreamBuilder<QuerySnapshot>(
              stream: FirebaseFirestore.instance
                  .collection('workoutSessions')
                  .where('athleteId', isEqualTo: 'currentAthleteId') // Replace with actual athlete ID
                  .where('startedAt', isNull: true)
                  .where('scheduledAt', isGreaterThanOrEqualTo: _monthStart)
                  .where('scheduledAt', isLessThan: _monthEnd)
                  .snapshots(),
              builder: (context, snapshot) {
                if (!snapshot.hasData) {
                  return const Center(child: CircularProgressIndicator());
                }

                final sessions = snapshot.docs.map((doc) => 
                  WorkoutSession.fromMap(doc.id, doc.data() as Map<String, dynamic>))
                  .toList();

                return ListView.builder(
                  itemCount: sessions.length,
                  itemBuilder: (context, index) {
                    final session = sessions[index];
                    final date = session.scheduledAt;
                    if (date == null) return const SizedBox.shrink();
                    
                    return ListTile(
                      title: Text('${DateFormat('EEE').format(date)} ${DateFormat('d').format(date)}'),
                      subtitle: Text(session.planName ?? 'Workout'),
                    );
                  },
                );
              },
            ),
          ),
        ],
      ),
    );
  }
}
