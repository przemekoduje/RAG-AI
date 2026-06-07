import { NextResponse } from "next/server";
import { spawn } from "child_process";
import path from "path";
import fs from "fs";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { wojewodztwo, powiat, miejscowosc, rok } = body;

    const scriptPath = path.join(process.cwd(), "scraper_rwdz.py");
    
    // Budujemy argumenty dla skryptu Python
    const args = [
      scriptPath,
      "--wojewodztwo", wojewodztwo || "13",
      "--powiat", powiat || "p.50",
      "--miejscowosc", miejscowosc || "",
      "--rok", rok || ""
    ];

    console.log("[*] Uruchamianie scrapera z argumentami:", args);

    const pythonPath = path.join(process.cwd(), "venv", "bin", "python3");
    const logFile = path.join(process.cwd(), "scraper.log");
    const errFile = path.join(process.cwd(), "error_start.log");

    const out = fs.openSync(logFile, 'a');
    const err = fs.openSync(errFile, 'a');

    // Uruchamiamy proces w tle
    const pythonProcess = spawn(pythonPath, args, {
      detached: true,
      stdio: [ 'ignore', out, err ]
    });

    pythonProcess.unref();

    return NextResponse.json({ 
      message: "Scraper uruchomiony pomyślnie w tle.",
      status: "running"
    });
  } catch (error) {
    console.error("Błąd podczas uruchamiania scrapera:", error);
    return NextResponse.json({ error: "Nie udało się uruchomić scrapera" }, { status: 500 });
  }
}
