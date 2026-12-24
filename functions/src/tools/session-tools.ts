import * as admin from 'firebase-admin';
import { Tool } from '@modelcontextprotocol/sdk/types.js';

function textResult(data: unknown, isError = false) {
  return {
    content: [{ type: 'text' as const, text: JSON.stringify(data) }],
    ...(isError && { isError: true }),
  };
}

export const sessionToolDefinitions: Tool[] = [
  {
    name: 'log_session',
    description: 'Logs a completed workout session',
    inputSchema: {
      type: 'object',
      properties: {
        planId: { type: 'string', description: 'ID of the workout plan' },
        startedAt: { type: 'string', description: 'ISO 8601 timestamp when the session started' },
        completedAt: { type: 'string', description: 'ISO 8601 timestamp when the session completed' },
        notes: { type: 'string', description: 'Session notes' },
      },
      required: ['planId', 'startedAt'],
    },
  },
  {
    name: 'log_quick_exercise',
    description: 'Logs a single quick exercise outside of a plan',
    inputSchema: {
      type: 'object',
      properties: {
        exerciseName: { type: 'string', description: 'Name of the exercise' },
        sets: { type: 'number', description: 'Number of sets' },
        reps: { type: 'number', description: 'Number of reps per set' },
        weight: { type: 'string', description: 'Weight as a descriptive string (e.g., "bodyweight", "135 lbs")' },
        notes: { type: 'string', description: 'Session notes' },
        startedAt: { type: 'string', description: 'ISO 8601 timestamp when the session started' },
        completedAt: { type: 'string', description: 'ISO 8601 timestamp when the session completed' },
      },
      required: ['exerciseName', 'sets', 'startedAt'],
    },
  },
  {
    name: 'schedule_session',
    description: 'Schedules a workout session for a future date',
    inputSchema: {
      type: 'object',
      properties: {
        planId: { type: 'string', description: 'ID of the workout plan' },
        scheduledAt: { type: 'string', description: 'ISO 8601 timestamp when the session is scheduled' },
      },
      required: ['planId', 'scheduledAt'],
    },
  },
  {
    name: 'delete_workout_session',
    description: 'Deletes a workout session',
    inputSchema: {
      type: 'object',
      properties: {
        sessionId: { type: 'string', description: 'ID of the session to delete' },
      },
      required: ['sessionId'],
    },
  },
  {
    name: 'log_workout_session',
    description: 'Logs a completed workout session with detailed exercise data',
    inputSchema: {
      type: 'object',
      properties: {
        planId: { type: 'string', description: 'ID of the workout plan' },
        startedAt: { type: 'string', description: 'ISO 8601 timestamp when the session started' },
        completedAt: { type: 'string', description: 'ISO 8601 timestamp when the session completed' },
        exercises: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              exerciseName: { type: 'string' },
              sets: { type: 'number' },
              reps: { type: 'number' },
              weight: { type: 'string' },
              notes: { type: 'string' },
            },
            required: ['exerciseName', 'sets'],
          },
        },
        notes: { type: 'string', description: 'Session notes' },
      },
      required: ['planId', 'startedAt', 'exercises'],
    },
  },
  {
    name: 'update_session',
    description: 'Updates an existing workout session',
    inputSchema: {
      type: 'object',
      properties: {
        sessionId: { type: 'string', description: 'ID of the session to update' },
        startedAt: { type: 'string', description: 'ISO 8601 timestamp when the session started' },
        completedAt: { type: 'string', description: 'ISO 8601 timestamp when the session completed' },
        notes: { type: 'string', description: 'Session notes' },
      },
      required: ['sessionId'],
    },
  },
  {
    name: 'list_sessions',
    description: 'Lists all workout sessions for the user',
    inputSchema: {
      type: 'object',
      properties: {
        limit: { type: 'number', description: 'Maximum number of sessions to return' },
      },
    },
  },
  {
    name: 'query_exercise_history',
    description: 'Queries exercise history for a user within a date range. When includeSessionTimes is true, returns startedAt and completedAt timestamps used for filtering and sorting. Otherwise, only returns the date field.',
    inputSchema: {
      type: 'object',
      properties: {
        start: { type: 'string', description: 'ISO 8601 timestamp for the start of the date range' },
        end: { type: 'string', description: 'ISO 8601 timestamp for the end of the date range' },
        includeSessionTimes: { type: 'boolean', description: 'Include startedAt and completedAt timestamps in the response' },
      },
      required: ['start', 'end'],
    },
  },
];

export async function handleSessionTool(
  name: string,
  args: Record<string, unknown>,
  userId: string
): Promise<{ content: Array<{ type: 'text'; text: string }>; isError?: boolean }> {
  const db = admin.firestore();

  try {
    switch (name) {
      case 'log_session': {
        const { planId, startedAt, completedAt, notes } = args as { 
          planId: string; 
          startedAt: string; 
          completedAt?: string; 
          notes?: string; 
        };
        const ref = await db.collection(`users/${userId}/sessions`).add({
          planId,
          startedAt: new Date(startedAt),
          completedAt: completedAt ? new Date(completedAt) : null,
          notes,
          createdAt: admin.firestore.FieldValue.serverTimestamp(),
        });
        return textResult({ success: true, sessionId: ref.id });
      }

      case 'log_quick_exercise': {
        const { exerciseName, sets, reps, weight, notes, startedAt, completedAt } = args as {
          exerciseName: string;
          sets: number;
          reps?: number;
          weight?: string;
          notes?: string;
          startedAt: string;
          completedAt?: string;
        };
        const ref = await db.collection(`users/${userId}/sessions`).add({
          exerciseName,
          sets,
          reps,
          weight,
          notes,
          startedAt: new Date(startedAt),
          completedAt: completedAt ? new Date(completedAt) : null,
          createdAt: admin.firestore.FieldValue.serverTimestamp(),
        });
        return textResult({ success: true, sessionId: ref.id });
      }

      case 'schedule_session': {
        const { planId, scheduledAt } = args as { planId: string; scheduledAt: string };
        const ref = await db.collection(`users/${userId}/sessions`).add({
          planId,
          scheduledAt: new Date(scheduledAt),
          createdAt: admin.firestore.FieldValue.serverTimestamp(),
        });
        return textResult({ success: true, sessionId: ref.id });
      }

      case 'delete_workout_session': {
        const { sessionId } = args as { sessionId: string };
        await db.collection(`users/${userId}/sessions`).doc(sessionId).delete();
        return textResult({ success: true, sessionId });
      }

      case 'log_workout_session': {
        const { planId, startedAt, completedAt, exercises, notes } = args as {
          planId: string;
          startedAt: string;
          completedAt?: string;
          exercises: Array<{
            exerciseName: string;
            sets: number;
            reps?: number;
            weight?: string;
            notes?: string;
          }>;
          notes?: string;
        };
        const ref = await db.collection(`users/${userId}/sessions`).add({
          planId,
          startedAt: new Date(startedAt),
          completedAt: completedAt ? new Date(completedAt) : null,
          exercises,
          notes,
          createdAt: admin.firestore.FieldValue.serverTimestamp(),
        });
        return textResult({ success: true, sessionId: ref.id });
      }

      case 'update_session': {
        const { sessionId, startedAt, completedAt, notes } = args as {
          sessionId: string;
          startedAt?: string;
          completedAt?: string;
          notes?: string;
        };
        const updateData: any = {};
        if (startedAt) updateData.startedAt = new Date(startedAt);
        if (completedAt) updateData.completedAt = new Date(completedAt);
        if (notes) updateData.notes = notes;
        
        await db.collection(`users/${userId}/sessions`).doc(sessionId).update(updateData);
        return textResult({ success: true, sessionId });
      }

      case 'list_sessions': {
        const { limit } = args as { limit?: number };
        const query = db.collection(`users/${userId}/sessions`).orderBy('startedAt', 'desc');
        const snapshot = limit ? await query.limit(limit).get() : await query.get();
        return textResult(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
      }

      case 'query_exercise_history': {
        const { start, end, includeSessionTimes } = args as {
          start: string;
          end: string;
          includeSessionTimes?: boolean;
        };
        
        const startDateTime = new Date(start);
        const endDateTime = new Date(end);
        
        const snapshot = await db
          .collection(`users/${userId}/sessions`)
          .where('startedAt', '>=', startDateTime)
          .where('startedAt', '<=', endDateTime)
          .orderBy('startedAt', 'desc')
          .get();
        
        const sessions = snapshot.docs.map(doc => {
          const data = doc.data();
          const result: any = {
            id: doc.id,
            date: data.startedAt.toISOString().split('T')[0], // Keep existing date field
          };
          
          if (includeSessionTimes) {
            result.startedAt = data.startedAt.toISOString();
            result.completedAt = data.completedAt ? data.completedAt.toISOString() : null;
          }
          
          return result;
        });
        
        return textResult(sessions);
      }

      default:
        return textResult({ error: `Unknown tool: ${name}` }, true);
    }
  } catch (error) {
    return textResult({ error: (error as Error).message }, true);
  }
}
