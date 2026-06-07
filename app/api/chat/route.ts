import { NextResponse } from 'next/server';

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { message, history = [] } = body;

    if (!message) {
      return NextResponse.json({ error: 'Message is required' }, { status: 400 });
    }

    const bimosApiUrl = process.env.BIMOS_API_URL || 'http://localhost:8000/api/v1';

    // Mapowanie historii na format FastAPI
    const formattedHistory = history.map((msg: any) => ({
      role: msg.role === 'user' ? 'user' : 'assistant',
      content: msg.content
    }));

    const response = await fetch(`${bimosApiUrl}/ask`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ 
        query: message,
        history: formattedHistory
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`BimOS API responded with status: ${response.status} - ${errorText}`);
    }

    const data = await response.json();
    
    // Zwracamy pełną odpowiedź wraz z metadanymi dla frontendu
    return NextResponse.json({ 
      answer: data.answer,
      metadata: data.metadata 
    });

  } catch (error: any) {
    console.error('Error proxying to BimOS API:', error);
    return NextResponse.json(
      { error: 'Failed to communicate with the BimOS backend services.', details: error.message },
      { status: 500 }
    );
  }
}
