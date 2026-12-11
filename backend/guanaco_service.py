# guanaco_service.py
# CN0565 + Guanaco Mini - Servicio para SOLO
# Flujo: 1. Preparar (aplica + calibra) -> 2. Medir (cuantas veces quieras) -> 3. Guardar (en main.py)
# Todo secuencial con esperas, cada paso espera al anterior antes de seguir.

# --- Librerias ---
import time
# import serial  # pip install pyserial - comunicacion UART con Guanaco

# --- Valores seteables - TODOS ACA ARRIBA PARA EDITAR FACIL ---
PUERTO = "/dev/serial0"  # Puerto UART de la Raspberry
BAUD = 115200  # Velocidad UART

# Tiempos de espera (segundos) - para que no tire error entre pasos
ESPERA_PUERTO = 1.0        # Despues de abrir el puerto, que se establezca la comunicacion
ESPERA_CONFIGURAR = 0.5    # Despues de mandar configuracion, que el Guanaco la aplique
ESPERA_CALIBRAR = 0.5      # Despues de terminar la calibracion, que se estabilice
ESPERA_CONMUTAR = 0.3      # Despues de cerrar/abrir la matriz ADG2128, que conmute
ESPERA_ENTRE_PUNTOS = 0.05 # Entre cada frecuencia del barrido, que el AD5933 mida bien
ESPERA_ENTRE_CANALES = 0.5 # Entre un canal y el siguiente, que se descargue todo
ESPERA_LECTURA = 0.1       # Tiempo para que el Guanaco responda por UART antes de leer

# --- Estado que queda guardado entre llamados ---
# Por esto podes medir varias veces sin volver a preparar
from typing import Optional
_config_activa: Optional[dict] = None  # dict con la configuracion aplicada
_config_activa_id: Optional[int] = None  # id de configuracion aplicada
_calibracion: Optional[list] = None  # lista de (freq, re, im) de la calibracion
_zcal_valor: Optional[float] = None  # valor de RCAL en ohm, para calcular Z en cada medir

# --- Funciones internas ---

def _abrir_puerto(simulado: bool = False):
    """Abre el puerto y ESPERA a que se establezca la comunicacion."""
    if simulado:
        return None
    import serial
    puerto = serial.Serial(PUERTO, BAUD, timeout=2)
    time.sleep(ESPERA_PUERTO)
    puerto.reset_input_buffer()
    puerto.reset_output_buffer()
    return puerto

def _enviar(puerto, comando: str, simulado: bool = False):
    """Manda un comando y ESPERA la respuesta antes de seguir."""
    if simulado:
        return "OK"
    puerto.write((comando + "\n").encode())
    puerto.flush()
    time.sleep(ESPERA_LECTURA)
    return puerto.readline().decode().strip()

def _barrido(puerto, cfg: dict, simulado: bool = False):
    """Hace el barrido de frecuencias. Con espera entre cada punto."""
    resultados = []
    for i in range(cfg["frecuencia_puntos"]):
        freq = cfg["frecuencia_inicial"] + i * cfg["frecuencia_incremento"]
        if simulado:
            # Dato falso para probar sin hardware
            resultados.append((freq, 1000.0, 0.0))
        
        else:
            # _enviar() ya lee la respuesta, no hay que hacer otro readline
            resp = _enviar(puerto, f"medir {freq} {cfg['ciclos']} {cfg['ganancia_valor']} {cfg['voltaje_valor']}", simulado)
            time.sleep(ESPERA_ENTRE_PUNTOS)
            # resp viene como "re,im" ej: "470.0,12.5"
            re, im = resp.split(",")
            resultados.append((freq, float(re), float(im)))
    return resultados

def _medir_un_canal(canal_nombre: str, inyeccion: int, medicion: int, simulado: bool = False):
    """Mide UN canal. Usa _calibracion y _zcal_valor que ya quedaron de preparar()."""
    from adg2128 import ADG2128
    # Aca le decimos a Pylance que ya no son None, porque preparar() ya los cargo
    if _config_activa is None or _calibracion is None or _zcal_valor is None:
        raise RuntimeError("Primero ejecutá /guanaco/preparar/")
    cfg = _config_activa
    matriz = ADG2128(bus_number=1, simulacion=simulado)
    puerto = _abrir_puerto(simulado)
    try:
        matriz.clear()
        # 1. Cerrar matriz para este par
        matriz.set_switch(inyeccion, 0, True)
        matriz.set_switch(medicion, 1, True)
        time.sleep(ESPERA_CONMUTAR)

        if not simulado:
            _enviar(puerto, "select 2", simulado)  # 2 = DUT1
            time.sleep(ESPERA_CONFIGURAR)

        # 2. Barrido (ya tiene espera entre puntos adentro)
        med = _barrido(puerto, cfg, simulado)

        if not simulado:
            _enviar(puerto, "select -1", simulado)

        # 3. Abrir matriz
        matriz.set_switch(inyeccion, 0, False)
        matriz.set_switch(medicion, 1, False)
        time.sleep(ESPERA_CONMUTAR)

        resultados = []
        for (freq, re_c, im_c), (_, re, im) in zip(_calibracion, med):
            # Z = RCAL * D_CAL / D_DUT
            z = _zcal_valor * complex(re_c, im_c) / complex(re, im)
            resultados.append({
                "par": canal_nombre,  # Ej: "O-00-08"
                "frecuencia_hz": int(freq),
                "resistencia_ohm": z.real,  # -> Medicion.valor
                "reactancia_ohm": z.imag,  # -> Medicion.complemento
            })
        return resultados
    finally:
        matriz.clear()
        matriz.cerrar()
        if puerto:
            puerto.close()

# --- Funciones que usa main.py - 2 funciones, no 3 ---

def preparar(config_dict: dict, calibracion_tipo: int, calibracion_valor: int, simulado: bool = False):
    """
    ENDPOINT 1: /guanaco/preparar/
    Aplica configuracion + Calibra. Se hace UNA sola vez.
    Deja _config_activa y _calibracion guardados para los medir siguientes.
    """
    global _config_activa, _config_activa_id, _calibracion, _zcal_valor

    # 1. APLICAR
    _config_activa = config_dict
    _config_activa_id = config_dict["configuracion_id"]
    _zcal_valor = calibracion_valor
    time.sleep(ESPERA_CONFIGURAR)

    # 2. CALIBRAR - una sola vez
    puerto = _abrir_puerto(simulado)
    try:
        if not simulado:
            _enviar(puerto, f"select {calibracion_tipo}", simulado)  # 0=RCAL1, 1=RCAL2
            time.sleep(ESPERA_CONFIGURAR)
        _calibracion = _barrido(puerto, _config_activa, simulado)
        time.sleep(ESPERA_CALIBRAR)
    finally:
        if puerto:
            puerto.close()
    return {"puntos_calibracion": len(_calibracion)}

def medir_metodo(canales: list[dict], simulado: bool = False):
    """
    ENDPOINT 2: /guanaco/medir-metodo/
    Mide todo el metodo. NO aplica ni calibra de nuevo.
    Se puede llamar cuantas veces quieras despues de preparar().
    """
    if _config_activa is None or _calibracion is None or _zcal_valor is None:
        raise RuntimeError("Primero ejecutá /guanaco/preparar/")

    todos = []
    for c in canales:
        resultados = _medir_un_canal(c["nombre"], c["inyeccion"], c["medicion"], simulado=simulado)
        todos.append({
            "canal_id": c["id"],
            "canal": c["nombre"],
            "puntos": len(resultados),
            "resultados": resultados
        })
        time.sleep(ESPERA_ENTRE_CANALES)
    return todos