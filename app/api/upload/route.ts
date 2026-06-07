import { NextResponse } from 'next/server';

export async function POST(req: Request) {
  try {
    const formData = await req.formData();
    const file = formData.get('file') as File | null;

    if (!file) {
      return NextResponse.json({ error: 'No file uploaded' }, { status: 400 });
    }

    const n8nWebhookUrl = process.env.N8N_UPLOAD_WEBHOOK_URL;

    if (!n8nWebhookUrl) {
      console.warn("Brak zdefiniowanej zmiennej N8N_UPLOAD_WEBHOOK_URL w pliku .env");
      
      // Symulacja wgrania
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      return NextResponse.json({ 
        success: true, 
        message: `(Tryb symulacji) Plik ${file.name} został poprawnie osadzony w bazie Pinecone.` 
      });
    }

    // N8n domyślnie przyjmuje pliki przez multipart/form-data w węźle Webhook 
    // lub można wysłać jako Base64 w JSON, ale użycie oryginalnego FormData jest najprostsze
    const response = await fetch(n8nWebhookUrl, {
      method: 'POST',
      body: formData, // Przekazujemy FormData bezpośrednio do n8n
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

    return NextResponse.json({ 
      success: true,
      message: data.message || `Plik osadzony pomyślnie.`,
      data: data
    });
  } catch (error: any) {
    console.error('Error proxying upload to n8n:', error);
    return NextResponse.json(
      { error: `Błąd serwera Next.js: ${error.message}` },
      { status: 500 }
    );
  }
}
