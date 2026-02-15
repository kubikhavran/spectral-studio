import sys
import json
import numpy as np
from scipy.signal import savgol_filter
from pybaselines.whittaker import asls, airpls

# --- FUNKCE PRO ZPRACOVÁNÍ ---

def process_baseline(y_data, lam=1000, p=0.01):
    """
    Odstraní fluorescenční pozadí pomocí Asymmetric Least Squares.
    lam: Hladkost (10^2 až 10^9) - čím větší, tím plošší baseline.
    p: Asymetrie (0.001 až 0.1)
    """
    y = np.array(y_data, dtype=float)
    # Použijeme AirPLS nebo ASLS (zde ASLS pro rychlost a stabilitu)
    baseline, _ = asls(y, lam=lam, p=p)
    corrected = y - baseline
    return corrected.tolist()

def process_smooth(y_data, window_length=15, polyorder=3):
    """
    Savitzky-Golay filtr pro vyhlazení šumu.
    """
    y = np.array(y_data, dtype=float)
    # Ošetření: okno musí být liché a větší než řád polynomu
    if window_length % 2 == 0:
        window_length += 1
    if window_length <= polyorder:
        window_length = polyorder + 2

    y_smooth = savgol_filter(y, window_length, polyorder)
    return y_smooth.tolist()

# --- HLAVNÍ SMYČKA (SERVER) ---
# Tento skript poběží na pozadí a bude číst příkazy ze vstupu (stdin)

def main():
    # Čteme řádek po řádku ze standardního vstupu (to nám pošle React)
    for line in sys.stdin:
        try:
            # 1. Přečíst JSON příkaz
            request = json.loads(line)
            command = request.get("command")
            y_data = request.get("y")
            params = request.get("params", {})
            
            response = {}

            # 2. Rozhodnout, co dělat
            if command == "baseline":
                # Získáme parametry nebo použijeme defaultní
                lam = float(params.get("lam", 1000))
                p = float(params.get("p", 0.01))
                result = process_baseline(y_data, lam, p)
                response = {"status": "success", "y_processed": result}

            elif command == "smooth":
                window = int(params.get("window", 15))
                poly = int(params.get("poly", 3))
                result = process_smooth(y_data, window, poly)
                response = {"status": "success", "y_processed": result}
            
            else:
                response = {"status": "error", "message": "Unknown command"}

            # 3. Poslat výsledek zpět (jako JSON na jeden řádek)
            print(json.dumps(response))
            sys.stdout.flush() # Důležité! Vynutí odeslání dat hned.

        except Exception as e:
            # Pokud se něco pokazí, pošleme chybu
            error_response = {"status": "error", "message": str(e)}
            print(json.dumps(error_response))
            sys.stdout.flush()

if __name__ == "__main__":
    main()