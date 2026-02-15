import sys
import json
import numpy as np
from scipy.signal import savgol_filter

# Funkce pro vyhlazení spektra (Savitzky-Golay filtr)
def process_spectrum(y_data, window_length=15, polyorder=3):
    # Převedeme na numpy pole
    y = np.array(y_data, dtype=float)
    
    # Samotný výpočet (vyhlazení šumu)
    y_smooth = savgol_filter(y, window_length, polyorder)
    
    # Vrátíme jako seznam
    return y_smooth.tolist()

if __name__ == "__main__":
    print("Python Backend Ready: SERS Modules Loaded.")
    # Testovací data (jen pro ověření, že knihovny fungují)
    test_data = [10, 12, 11, 15, 14, 19, 18, 22, 25, 22]
    result = process_spectrum(test_data, window_length=5, polyorder=2)
    print(f"Test calculation result: {result}")