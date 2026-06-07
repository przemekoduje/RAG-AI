# Raport Techniczny: Implementacja Silnika Ekstrakcji (RWDZ Scraper)

**Data:** 27.04.2026
**Etap:** 1 - Budowa Feeder'a danych
**Status:** Gotowy do testów integracyjnych z n8n

## 1. Cel Biznesowy
Dostarczenie ustrukturyzowanych danych o pozwoleniach na budowę (Kategorie I i IV) z rejestru publicznego GUNB do orkiestratora n8n w celu automatyzacji ofertowania usług inżynierskich.

## 2. Architektura Rozwiązania
Skrypt `scraper_rwdz.py` został zaprojektowany jako bezstanowa usługa typu "feeder", działająca w trybie headless.

### Kluczowe komponenty:
- **Playwright (Python)**: Wykorzystany ze względu na stabilną obsługę dynamicznego ładowania powiatów (XHR) oraz lepszą odporność na wykrywanie botów.
- **Gemini 1.5 Flash (OCR)**: Asynchroniczna funkcja `solve_captcha_with_gemini` wykorzystuje model multimodalny do darmowego i precyzyjnego odczytu 4-znakowych kodów CAPTCHA bezpośrednio z obrazka (zastępuje płatne API zewnętrzne).
- **n8n Webhook Client**: Implementacja `send_to_n8n` przesyła paczki JSON do orkiestratora.

## 3. Parametryzacja i Filtrowanie
Skrypt korzysta z unikalnych identyfikatorów pól GUNB:
- **Województwo**: `śladkie` (ID: 13)
- **Powiat**: `gliwicki` (ID: p.50)
- **Kategorie**: `2` (I) oraz `63` (IV).

## 4. Struktura Danych (JSON)
Każdy rekord zawiera:
- `numer_decyzji`: Klucz unikalny dla deduplikacji.
- `organ_administracji`: Instytucja wydająca.
- `data_decyzji`: Podstawa do wyliczenia terminów przeglądów technicznych.
- `zamierzenie_budowlane`: Surowy opis do analizy AI/NLP.
- `miejscowosc`: Lokalizacja inwestycji.

## 5. Konfiguracja Środowiskowa
Wymagane zmienne w `.env.local`:
- `N8N_RWDZ_WEBHOOK_URL`: Adres Twojego workflow.
- `CAPTCHA_API_KEY`: Klucz do serwisu rozwiązującego kody.

## 6. Instrukcja Uruchomienia
1. Upewnij się, że masz zainstalowane zależności: `pip install -r requirements.txt`.
2. Zainstaluj przeglądarkę: `playwright install chromium`.
3. Uruchom: `python scraper_rwdz.py`.
