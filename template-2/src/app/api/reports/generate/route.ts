/**
 * POST /api/reports/generate
 *
 * Accepts a CaseReflection object and streams back a PDF binary.
 *
 * Body JSON:
 *   { doc: CaseReflection, institution?: string, department?: string }
 *
 * DRAFT EXPORT RULE enforced in the PDF template itself (ReflectionPDF.tsx):
 *   - status 'draft' → PDF never contains "DRAFT" anywhere
 *   - status 'submitted' → PDF shows SUBMITTED badge + timestamp
 */

import { NextRequest, NextResponse } from 'next/server';
import React from 'react';
import { renderToBuffer, DocumentProps } from '@react-pdf/renderer';
import { ReflectionPDF } from '@/lib/reports/ReflectionPDF';
import { CaseReflection } from '@/lib/types/reflection';
import type { ReactElement, JSXElementConstructor } from 'react';

export const runtime = 'nodejs'; // must be nodejs — not edge — for PDF buffer

export async function POST(request: NextRequest) {
  try {
    const body = await request.json() as {
      doc: CaseReflection;
      institution?: string;
      department?: string;
    };

    const { doc, institution, department } = body;

    if (!doc) {
      return NextResponse.json(
        { error: 'Missing doc in request body' },
        { status: 400 }
      );
    }

    const element = React.createElement(ReflectionPDF, {
      doc,
      institution,
      department,
    });

    const buffer = await renderToBuffer(
      element as ReactElement<DocumentProps, string | JSXElementConstructor<any>>
    );

    const filename = `Case_Reflection_${doc.reflectionNumber}_${doc.student.studentId}_${doc.caseInfo.caseType.replace(/\s+/g, '_')}.pdf`;

    return new NextResponse(buffer, {
      status: 200,
      headers: {
        'Content-Type':        'application/pdf',
        'Content-Disposition': `attachment; filename="${filename}"`,
        'Content-Length':      buffer.byteLength.toString(),
        'Cache-Control':       'no-store',
      },
    });
  } catch (error) {
    console.error('[/api/reports/generate]', error);
    return NextResponse.json(
      { error: 'PDF generation failed', details: String(error) },
      { status: 500 }
    );
  }
}
