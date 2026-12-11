
from smbus2 import SMBus, i2c_msg

# Direcciones I2C originales del Arduino
MUX_U1_ADDR = 0x70
MUX_U2_ADDR = 0x71

# Correspondencia X del ADG2128
X_CODE = [0, 1, 2, 3, 4, 5, 8, 9, 10, 11, 12, 13]

# 24 entradas X y 8 salidas Y
NX = 24
NY = 8


class ADG2128:

    def __init__(self, bus_number=1, simulacion=True):
        self.simulacion = simulacion
        self.bus = None

        if not simulacion:
            self.bus = SMBus(bus_number)

        self.estado = [[False] * NX for _ in range(NY)]

    def set_switch(self, x, y, cerrar):

        if not 0 <= x < NX:
            raise ValueError("X debe estar entre 0 y 23")

        if not 0 <= y < NY:
            raise ValueError("Y debe estar entre 0 y 7")

        if x < 12:
            direccion = MUX_U1_ADDR
            x_local = x
        else:
            direccion = MUX_U2_ADDR
            x_local = x - 12

        x_codificado = X_CODE[x_local]

        # Primer byte: DATA + AX + AY
        comando = (
            (int(bool(cerrar)) << 7)
            | (x_codificado << 3)
            | y
        )

        # Segundo byte: LDSW = 1
        datos = [comando, 0x01]

        if not self.simulacion:
            mensaje = i2c_msg.write(direccion, datos)
            self.bus.i2c_rdwr(mensaje)

        self.estado[y][x] = bool(cerrar)

        accion = "CERRAR" if cerrar else "ABRIR"

        print(
            f"{accion} X{x}-Y{y} | "
            f"I2C: 0x{direccion:02X} | "
            f"Datos: {[hex(d) for d in datos]}"
        )

    def clear(self):
        for y in range(NY):
            for x in range(NX):
                self.set_switch(x, y, False)

    def mostrar_estado(self):
        for y in range(NY):
            conexiones = [
                f"X{x}" for x in range(NX)
                if self.estado[y][x]
            ]
            print(f"Y{y} -> {' '.join(conexiones)}")

    def cerrar(self):
        if self.bus is not None:
            self.bus.close()
