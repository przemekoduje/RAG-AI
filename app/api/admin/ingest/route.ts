import { NextResponse } from 'next/server';

export async function POST(req: Request) {
  try {
    const formData = await req.formData();
    const file = formData.get('file');
    const password = formData.get('password');

    if (!file) {
      return NextResponse.json({ error: 'File is required' }, { status: 400 });
    }

    const bimosApiUrl = process.env.BIMOS_API_URL || 'http://localhost:8000/api/v1';

    // Przygotowujemy nowe FormData do przesłania do FastAPI
    const backendFormData = new FormData();
    backendFormData.append('file', file);
    backendFormData.append('password', password as string);

    const response = await fetch(`${bimosApiUrl}/ingest`, {
      method: 'POST',
      body: backendFormData,
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.detail || `Backend responded with status: ${response.status}`);
    }

    const data = await response.json();
    return NextResponse.json(data);

  } catch (error: any) {
    console.error('Error in Admin Ingest API:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to process ingestion.' },
      { status: 500 }
    );
  }
}
