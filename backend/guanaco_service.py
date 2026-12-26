# guanaco_service.py
# CN0565 + Guanaco Mini - Servicio para SOLO
# Replica cn0565_gmini_complejo_v1.py:
#   Preparar: vdda 1 + configurar + select RCAL + sweep de calibracion
#   Medir:    por canal, cerrar matriz + select DUT1 (2) + sweep
#   Calculo:  Z = RCAL * D_CAL / D_DUT   (en Python, no en el firmware)
# Guardar se hace con el generico /medicion/masivo/

import time, json, math, contextlib, io, threading
from typing import Optional

# --- Valores seteables ---
PUERTO = "/dev/serial0"
BAUD = 115200
DUT1 = 2                 # canal DUT1 del Guanaco, entre Y0 e Y1
ESPERA_PUERTO = 1.0
ESPERA_CALIBRAR = 0.5    # despues de select RCAL, antes del sweep
ESPERA_CONMUTAR = 0.3    # despues de cerrar la matriz, antes de select DUT1
TIMEOUT_SWEEP = 180      # el sweep de 96 puntos tarda, no cortar antes

# --- Estado entre llamados ---
_config_activa: Optional[dict] = None
_config_activa_id: Optional[int] = None
_calibracion: Optional[list] = None   # [(freq, re, im), ...] crudo del RCAL
_rcal_valor: Optional[float] = None   # ohm de la tabla Calibracion
_detener = threading.Event()
_pausado = threading.Event()

def reiniciar_control():
    _detener.clear()
    _pausado.clear()

def pausar():
    _pausado.set()

def reanudar():
    _pausado.clear()

def detener():
    _detener.set()
    _pausado.clear()  # si estaba pausado, sale de la espera y para

def _abrir_puerto(simulado=False):
    if simulado:
        return None
    import serial
    puerto = serial.Serial(PUERTO, BAUD, timeout=0.2)
    time.sleep(ESPERA_PUERTO)
    puerto.reset_input_buffer()
    return puerto

def _enviar(puerto, comando, timeout=15):
    """Manda un comando y lee hasta el prompt ad5933>."""
    puerto.reset_input_buffer()
    puerto.write((comando + "\n").encode())
    puerto.flush()
    respuesta = bytearray()
    limite = time.monotonic() + timeout
    while time.monotonic() < limite:
        trozo = puerto.read(256)
        if trozo:
            respuesta.extend(trozo)
            if b"ad5933>" in respuesta:
                texto = respuesta.decode(errors="replace")
                if "RES_" in texto or "error" in texto.lower():
                    raise RuntimeError(f"Gmini rechazo '{comando}': {texto[:300]}")
                return texto
    raise TimeoutError(f"Tiempo agotado con Guanaco Mini: {comando}")

def _sweep(puerto, cfg):
    """sweep crudo: devuelve [(freq, re, im), ...] del AD5933, sin calcular Z."""
    cmd = f"sweep {cfg['frecuencia_inicial']} {cfg['frecuencia_incremento']} {cfg['frecuencia_puntos']} {cfg['repeticion']}"
    print(f"   GM > {cmd}")
    respuesta = _enviar(puerto, cmd, timeout=TIMEOUT_SWEEP)
    datos = json.JSONDecoder().raw_decode(respuesta.lstrip())[0]["sweep"]["result"]
    if len(datos["frequency"]) != cfg["frecuencia_puntos"]:
        raise RuntimeError(f"Barrido incompleto: {len(datos['frequency'])} puntos")
    return [(float(f), float(re), float(im))
            for f, (re, im) in zip(datos["frequency"], datos["magnitude"])]

def _mock(cfg):
    return [(float(cfg["frecuencia_inicial"] + i * cfg["frecuencia_incremento"]), 100.0, -20.0)
            for i in range(cfg["frecuencia_puntos"])]

def preparar(config_dict, calibracion_tipo, calibracion_valor, simulado=False):
    """ENDPOINT 1: configura + calibra con sweep sobre RCAL, matriz desconectada."""
    global _config_activa, _config_activa_id, _calibracion, _rcal_valor
    cfg = config_dict

    if simulado:
        _calibracion = _mock(cfg)
    else:
        from adg2128 import ADG2128
        matriz = ADG2128(bus_number=1, simulacion=False)
        puerto = _abrir_puerto()
        try:
            # Mismo orden que configure_gmini() del script
            for cmd in ["vdda 1",
                        f"voltage {cfg['voltaje_valor']}",
                        f"gain {cfg['ganancia_valor']}",
                        f"settcycles {cfg['ciclos']}",
                        f"setclk {0 if cfg['reloj'] == 16000000 else 1}",
                        f"setrfb {cfg['rfb_tipo']}",
                        "outfmt json",
                        "cplxfmt 0"]:
                print(f"   GM > {cmd}")
                _enviar(puerto, cmd)
            _enviar(puerto, "select -1")

            with contextlib.redirect_stdout(io.StringIO()):
                matriz.clear()  # abrir TODOS los contactos, sin llenar la terminal

            _enviar(puerto, f"select {calibracion_tipo}")  # 0=RCAL1 470 ohm
            try:
                time.sleep(ESPERA_CALIBRAR)
                _calibracion = _sweep(puerto, cfg)
            finally:
                _enviar(puerto, "select -1")
        finally:
            matriz.cerrar()
            puerto.close()

    _config_activa = cfg
    _config_activa_id = cfg["configuracion_id"]
    _rcal_valor = float(calibracion_valor)
    return {"puntos_calibracion": len(_calibracion)}

def medir_metodo(canales, simulado=False):
    """ENDPOINT 2: sweep por canal + Z = RCAL * D_CAL / D_DUT.
    Es un generador: entrega cada canal apenas lo mide, no espera a los 8."""
    if _config_activa is None or _calibracion is None or _rcal_valor is None:
        raise RuntimeError("Primero ejecutá /guanaco/preparar/")
    cfg = _config_activa

    matriz = puerto = None
    if not simulado:
        from adg2128 import ADG2128
        matriz = ADG2128(bus_number=1, simulacion=False)
        puerto = _abrir_puerto()
    try:
        anterior = None
        for c in canales:
            # Desconectar el canal anterior antes de pausar o parar
            if anterior and matriz:
                matriz.set_switch(anterior["inyeccion"], 0, False)
                matriz.set_switch(anterior["medicion"], 1, False)
                anterior = None
            # Pausa real: espera acá sin medir el próximo canal
            while _pausado.is_set() and not _detener.is_set():
                time.sleep(0.2)
            if _detener.is_set():
                break
            if simulado:
                medido = _mock(cfg)
            else:
                _enviar(puerto, "select -1")
                matriz.set_switch(c["inyeccion"], 0, True)
                matriz.set_switch(c["medicion"], 1, True)
                time.sleep(ESPERA_CONMUTAR)
                _enviar(puerto, f"select {DUT1}")
                try:
                    medido = _sweep(puerto, cfg)
                finally:
                    _enviar(puerto, "select -1")
                anterior = c

            resultados = []
            for (freq, re, im), (fcal, re_cal, im_cal) in zip(medido, _calibracion):
                if abs(freq - fcal) > 0.1:
                    raise RuntimeError(f"Frecuencia distinta a RCAL: {freq} vs {fcal}")
                if math.hypot(re, im) <= 0:
                    raise RuntimeError(f"Magnitud DUT nula en {freq} Hz")
                z = _rcal_valor * complex(re_cal, im_cal) / complex(re, im)
                resultados.append({
                    "par": c["nombre"],
                    "frecuencia_hz": int(freq),
                    "resistencia_ohm": z.real,
                    "reactancia_ohm": z.imag,
                })
            # <-- aca entrega el canal y sigue midiendo el proximo
            yield {"canal_id": c["id"], "canal": c["nombre"],
                   "puntos": len(resultados), "resultados": resultados}
    finally:
        if matriz:
            with contextlib.redirect_stdout(io.StringIO()):
                matriz.clear()
            matriz.cerrar()
        if puerto:
            puerto.close()