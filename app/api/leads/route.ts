import { NextResponse } from "next/server";
import { Pinecone } from "@pinecone-database/pinecone";

const pc = new Pinecone({
  apiKey: process.env.PINECONE_API_KEY!,
});

export async function GET() {
  try {
    const indexName = process.env.PINECONE_INDEX_NAME!;
    const index = pc.index(indexName);

    // Pobieramy ostatnie 100 leadów z namespace rwdz_leads
    // W Pinecone listujemy wektory (uwaga: listowanie może wymagać query z zerowym wektorem jeśli index jest typu serverless)
    const queryResponse = await index.namespace("rwdz_leads").query({
      topK: 100,
      vector: Array(1536).fill(0), // Dummy vector for listing
      includeMetadata: true,
    });

    const leads = queryResponse.matches.map((match) => ({
      id: match.id,
      ...match.metadata,
    }));

    return NextResponse.json(leads);
  } catch (error) {
    console.error("Error fetching leads:", error);
    return NextResponse.json({ error: "Failed to fetch leads" }, { status: 500 });
  }
}
