import { NextResponse } from 'next/server';

export async function GET() {
  try {
    const n8nWebhookUrl = process.env.N8N_LIST_FILES_WEBHOOK_URL;

    if (!n8nWebhookUrl || n8nWebhookUrl === 'http://localhost:5678/webhook/list-files') {
      console.warn("Zmienna N8N_LIST_FILES_WEBHOOK_URL nie jest ustawiona lub używa domyślnego przykładu. Używam danych mockowanych.");
      
      // Zwracamy mockowaną listę w celach demonstracyjnych
      await new Promise(resolve => setTimeout(resolve, 1000)); // symulacja ładowania
      return NextResponse.json({
        files: [
          { id: '1', name: 'Zmyślona_historia_o_smoku.pdf', size: '1.2 MB', date: new Date().toISOString() },
          { id: '2', name: 'Testowe_opowiadanie_baza.txt', size: '45 KB', date: new Date(Date.now() - 86400000).toISOString() }
        ]
      });
    }

    // Pobieranie danych z n8n
    const response = await fetch(n8nWebhookUrl, {
      method: 'GET',
      headers: {
        'Accept': 'application/json',
      },
    });

    if (!response.ok) {
      const text = await response.text();
      console.error(`N8n error: ${response.status} - ${text}`);
      return NextResponse.json(
        { error: `Błąd n8n: ${response.status} ${response.statusText}` },
        { status: response.status }
      );
    }

    const data = await response.json().catch(() => ({}));

    // Upewniamy się, że zawsze zwracamy format akceptowany przez frontend { files: [...] }
    const filesArray = Array.isArray(data) ? data : (data.files || data.data || []);

    return NextResponse.json({ files: filesArray });
  } catch (error: any) {
    console.error('Error fetching files from n8n:', error);
    return NextResponse.json(
      { error: `Błąd serwera Next.js: ${error.message}` },
      { status: 500 }
    );
  }
}
