# guanaco_service.py
import json
import re
import time
import serial
from threading import Lock

PUERTO = "/dev/serial0"
BAUDIOS = 115200

_lock = Lock()
_ser = None

def _abrir():
    global _ser
    if _ser is None or not _ser.is_open:
        _ser = serial.Serial(PUERTO, BAUDIOS, timeout=0.2)
    return _ser

def _enviar(ser, comando, limite=120):
    ser.reset_input_buffer()
    ser.write((comando + "\n").encode("ascii"))
    ser.flush()
    respuesta = bytearray()
    inicio = time.monotonic()
    while time.monotonic() - inicio < limite:
        bloque = ser.read(4096)
        if bloque:
            respuesta.extend(bloque)
            if b"ad5933>" in respuesta:
                texto = respuesta.decode("utf-8", errors="replace")
                if re.search(r"(?im)^\s*err\s*-?\d+\s*$", texto) or "unknown command" in texto.lower():
                    raise RuntimeError(f"{comando}: {texto.strip()}")
                return texto
    raise TimeoutError(f"Tiempo agotado: {comando}")

def _json(respuesta):
    i = respuesta.find("{")
    if i < 0:
        raise ValueError("Respuesta sin JSON.")
    return json.JSONDecoder().raw_decode(respuesta[i:])[0]

# ==== INFO ====
def info():
    with _lock:
        ser = _abrir()
        datos = _json(_enviar(ser, "about", limite=12))
        if str(datos.get("version")) != "2":
            raise RuntimeError("El firmware debe ser V2.")
        return datos

# ==== APLICAR ====
_calibrado = False
_config_activa_id = None

def aplicar_configuracion(c: dict):
    global _calibrado, _config_activa_id
    with _lock:
        ser = _abrir()
        for cmd in [
            "vdda 1",
            "outfmt json",
            f"setrfb {c['rfb_tipo']}",
            f"voltage {c['voltaje_valor']}",
            f"gain {c['ganancia_valor']}",
            f"settcycles {c['ciclos']}",
            f"setclk {c['reloj']}",
            f"setsweep {c['frecuencia_inicial']} {c['frecuencia_incremento']} {c['frecuencia_puntos']} {c['repeticion']}",
        ]:
            _enviar(ser, cmd, limite=15)
        _calibrado = False
        _config_activa_id = c["configuracion_id"]

# ==== CALIBRAR ====
def calibrar(calcanal: int, zcal: int):
    global _calibrado
    with _lock:
        ser = _abrir()
        _enviar(ser, f"calibrate {calcanal} {zcal}", limite=180)
        _calibrado = True

# ==== MEDIR ====
def medir(canal_firmware: int):
    if not _calibrado:
        raise RuntimeError("Primero debés calibrar.")
    with _lock:
        ser = _abrir()
        datos = _json(_enviar(ser, f"measure {canal_firmware}", limite=180))
    if not datos.get("impedance") or len(datos["impedance"]) != len(datos.get("frequency", [])):
        raise ValueError("Datos de medición incompletos.")
    return datos