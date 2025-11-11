import { NextRequest, NextResponse } from 'next/server';
import {
  createCandidate,
  getAllCandidates,
  bulkImportCandidates,
} from '@/lib/firebase/candidateUtils';

// GET all candidates with optional filters
export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const status = searchParams.get('status') || undefined;
    const profession = searchParams.get('profession') || undefined;
    const dohStatus = searchParams.get('dohStatus') || undefined;

    const candidates = await getAllCandidates({
      status,
      profession,
      dohStatus,
    });

    return NextResponse.json({ candidates }, { status: 200 });
  } catch (error) {
    console.error('Error fetching candidates:', error);
    return NextResponse.json(
      { error: 'Failed to fetch candidates' },
      { status: 500 }
    );
  }
}

// POST create a new candidate
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { candidate, userId, bulkImport } = body;

    if (bulkImport && Array.isArray(candidate)) {
      // Bulk import mode
      const result = await bulkImportCandidates(candidate, userId);
      return NextResponse.json(result, { status: 200 });
    } else {
      // Single candidate creation
      const candidateId = await createCandidate(candidate, userId);
      return NextResponse.json({ candidateId }, { status: 201 });
    }
  } catch (error) {
    console.error('Error creating candidate:', error);
    return NextResponse.json(
      { error: 'Failed to create candidate' },
      { status: 500 }
    );
  }
}
