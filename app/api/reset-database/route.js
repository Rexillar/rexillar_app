import { NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import PersonalNote from '@/models/PersonalNote';
import Task from '@/models/Task';
import { requireSession } from '@/lib/require-session';

export async function POST(request) {
  const { session, response } = await requireSession(request);
  if (response) return response;

  try {
    await dbConnect();

    const [tasks, notes] = await Promise.all([
      Task.deleteMany({ userId: session.userId }),
      PersonalNote.deleteMany({ userId: session.userId }),
    ]);

    const totalDeleted = (tasks.deletedCount || 0) + (notes.deletedCount || 0);

    return NextResponse.json({
      success: true,
      message: `Personal records cleaned successfully. Deleted ${totalDeleted} documents.`,
      details: { tasks, notes },
    });
  } catch (error) {
    console.error('Database reset error:', error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
