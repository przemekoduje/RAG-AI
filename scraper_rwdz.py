import asyncio
import os
import json
import google.generativeai as genai
import sys
import argparse
import logging
from datetime import datetime
from dotenv import load_dotenv
from playwright.async_api import async_playwright
from pinecone import Pinecone
from openai import OpenAI

# Konfiguracja logowania
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s [%(levelname)s] %(message)s',
    handlers=[
        logging.FileHandler("scraper.log", mode='a'),
        logging.StreamHandler(sys.stdout)
    ]
)
logger = logging.getLogger("RWDZ_Hunter")

# Załadowanie konfiguracji
load_dotenv(dotenv_path=".env.local")

# API Keys
GEMINI_API_KEY = os.getenv("GEMINI_API_KEY")
OPENAI_API_KEY = os.getenv("OPENAI_API_KEY")
PINECONE_API_KEY = os.getenv("PINECONE_API_KEY")
PINECONE_INDEX = os.getenv("PINECONE_INDEX_NAME")

# Inicjalizacja AI & Vector DB
try:
    genai.configure(api_key=GEMINI_API_KEY)
    gemini_model = genai.GenerativeModel('gemini-1.5-flash')
    oa_client = OpenAI(api_key=OPENAI_API_KEY)
    pc = Pinecone(api_key=PINECONE_API_KEY)
    index = pc.Index(PINECONE_INDEX)
    logger.info("[V] Usługi AI i Pinecone gotowe.")
except Exception as e:
    logger.error(f"[!] Błąd inicjalizacji: {e}")

# Dynamiczne parametry
parser = argparse.ArgumentParser()
parser.add_argument("--wojewodztwo", default="13")
parser.add_argument("--powiat", default="Starosta Gliwicki")
parser.add_argument("--miejscowosc", default="")
parser.add_argument("--rok", default="")
args = parser.parse_args()

MIEJSCOWOSC = args.miejscowosc
ROK = args.rok
BASE_URL = "https://wyszukiwarka.gunb.gov.pl"

async def solve_captcha(page):
    logger.info("[*] Rozwiązywanie CAPTCHA...")
    try:
        captcha_img = await page.wait_for_selector("img.captcha", timeout=15000)
        img_bytes = await captcha_img.screenshot()
        prompt = "Zwróć TYLKO 4 znaki z CAPTCHA (małe litery/cyfry)."
        response = gemini_model.generate_content([prompt, {'mime_type': 'image/png', 'data': img_bytes}])
        code = response.text.strip().lower().replace(" ", "")
        logger.info(f"[V] CAPTCHA: {code}")
        return code
    except Exception as e:
        logger.error(f"[!] Błąd CAPTCHA: {e}")
        return None

async def process_lead(lead):
    try:
        # AI Analysis
        prompt = f"Inwestycja: {lead['zamierzenie_budowlane']}. Oceń potencjał sprzedaży (High/Medium/Low). Zwróć JSON: {{'service': '...', 'potential': '...'}}"
        resp = gemini_model.generate_content(prompt)
        analysis = json.loads(resp.text.replace("```json", "").replace("```", "").strip())
        
        # Vector
        emb = oa_client.embeddings.create(input=lead['zamierzenie_budowlane'], model="text-embedding-3-small")
        
        # Save
        metadata = {**lead, **analysis, "processed_at": datetime.now().isoformat()}
        index.upsert(vectors=[{"id": lead['numer_decyzji'], "values": emb.data[0].embedding, "metadata": metadata}], namespace="rwdz_leads")
        logger.info(f"[V] ZAPISANO: {lead['numer_decyzji']}")
    except Exception as e:
        logger.error(f"[!] Błąd przetwarzania: {e}")

async def run():
    logger.info(f"=== SESJA: {MIEJSCOWOSC} {ROK} ===")
    async with async_playwright() as p:
        browser = await p.chromium.launch(headless=True)
        page = await browser.new_page()
        
        try:
            await page.goto(BASE_URL, wait_until="networkidle")
            
            # WOJEWÓDZTWO - Metoda Human
            logger.info("[*] Wybieranie województwa (śląskie)...")
            await page.focus("#organ_region")
            await page.keyboard.type("śląskie", delay=100)
            await page.keyboard.press("Enter")
            await asyncio.sleep(4)
            
            # POWIAT - Metoda Human
            logger.info("[*] Wybieranie powiatu (Starosta Gliwicki)...")
            await page.focus("#organ")
            await page.keyboard.type("Starosta Gliwicki", delay=100)
            await page.keyboard.press("Enter")
            await asyncio.sleep(2)
            
            # KATEGORIE
            logger.info("[*] Wybieranie kategorii I oraz IV...")
            await page.select_option("#id_kategoria", ["2", "63"])
            
            if MIEJSCOWOSC: await page.fill("#id_miejscowosc", MIEJSCOWOSC)
            if ROK:
                await page.fill("#id_data_od", f"01.01.{ROK}")
                await page.fill("#id_data_do", f"31.12.{ROK}")

            code = await solve_captcha(page)
            if code:
                await page.fill("#id_captcha_1", code)
                await page.click("#submit-id-submit")
                
                logger.info("[*] Przeszukiwanie tabeli...")
                await page.wait_for_selector("table.table-striped", timeout=15000)
                rows = await page.query_selector_all("table.table-striped tbody tr")
                logger.info(f"[V] Znaleziono {len(rows)} leadów.")
                
                for row in rows[:15]:
                    cols = await row.query_selector_all("td")
                    if len(cols) >= 5:
                        lead = {
                            "numer_decyzji": (await cols[0].inner_text()).strip(),
                            "data_decyzji": (await cols[2].inner_text()).strip(),
                            "zamierzenie_budowlane": (await cols[3].inner_text()).strip(),
                            "miejscowosc": (await cols[4].inner_text()).strip(),
                        }
                        await process_lead(lead)
                        
        except Exception as e:
            logger.error(f"[!] Błąd krytyczny: {e}")
            await page.screenshot(path="debug_error.png")
        finally:
            await browser.close()
            logger.info("=== KONIEC ===")

if __name__ == "__main__":
    asyncio.run(run())
