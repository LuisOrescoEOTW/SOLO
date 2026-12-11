from pydantic import BaseModel, EmailStr, ConfigDict
from typing import Optional
from datetime import datetime

class Metodo(BaseModel):
   model_config = ConfigDict(from_attributes=True)
   id: Optional[int] = None
   nombre: str
   borrado: bool | None = False
class Resistencia(BaseModel):
   model_config = ConfigDict(from_attributes=True)
   id: Optional[int] = None
   tipo: int
   nombre: str
   valor: int
   borrado: bool | None = False
class Ganancia(BaseModel):
   model_config = ConfigDict(from_attributes=True)
   id: Optional[int] = None
   valor: int
   borrado: bool | None = False
class Voltaje(BaseModel):
   model_config = ConfigDict(from_attributes=True)
   id: Optional[int] = None
   valor: int
   borrado: bool | None = False
class Calibracion(BaseModel):
   model_config = ConfigDict(from_attributes=True)
   id: Optional[int] = None
   tipo: int
   nombre: str
   valor: int
   borrado: bool | None = False
class Placa(BaseModel):
   model_config = ConfigDict(from_attributes=True)
   id: Optional[int] = None
   nombre: str
   borrado: bool | None = False
class Item(BaseModel):
   model_config = ConfigDict(from_attributes=True)
   id: Optional[int] = None
   nombre: str
   borrado: bool | None = False
class Perfil(BaseModel):
   model_config = ConfigDict(from_attributes=True)
   id: Optional[int] = None
   nombre: str
   borrado: bool | None = False

# -------------------------------------
class UsuarioBase(BaseModel):
   model_config = ConfigDict(from_attributes=True)
   perfil_id: int  # clave foránea
   nombre: str
   email: EmailStr
   telefono: str
   borrado: bool | None = False
   # foto: Optional[str] = None
# class UsuarioCreate(UsuarioBase):
#    password: str | None = None
class UsuarioResponse(UsuarioBase):
   id: Optional[int] = None
   perfil: Optional[Perfil] = None  # relación
class LoginRequest(BaseModel):
   email: EmailStr
   password: str
   vencimiento: Optional[datetime] = None
class ResetPasswordRequest(BaseModel):
   id: int
class Usuario(BaseModel):
   model_config = ConfigDict(from_attributes=True)
   id: Optional[int] = None
   perfil_id: int  # clave foránea
   nombre: str
   email: EmailStr
   # password: str
   telefono: str
   foto: Optional[str] = None
   intentos: int
   bloqueado: datetime | None = None
   borrado: bool | None = False
   perfil: Optional[Perfil] = None  # relación
   # fechacreacion: datetime | None = None
   # fechamodificacion: datetime | None = None
# -------------------------------------
class Item_Perfil(BaseModel):
   model_config = ConfigDict(from_attributes=True)
   item_id: int  # clave foránea
   perfil_id: int  # clave foránea
   nivel: int
   borrado: bool | None = False
   item: Optional[Item] = None  # relación
   perfil: Optional[Perfil] = None  # relación
class Canal(BaseModel):
   model_config = ConfigDict(from_attributes=True)
   id: Optional[int] = None
   metodo_id: int  # clave foránea
   nombre: str
   inyeccion: int
   medicion: int
   borrado: bool | None = False
   metodo: Optional[Metodo] = None  # relación
class Pin_Gpio(BaseModel):
   model_config = ConfigDict(from_attributes=True)
   id: Optional[int] = None
   placa_id: int  # clave foránea
   pin_placa: int
   pin_rb: int
   gpio_rb: int
   borrado: bool | None = False
   placa: Optional[Placa] = None  # relación

class Configuracion(BaseModel):
   model_config = ConfigDict(from_attributes=True)
   id: Optional[int] = None
   voltaje_id: int  # clave foránea
   ganancia_id: int  # clave foránea
   resistencia_id: int  # clave foránea
   calibracion_id: int  # clave foránea
   usuario_id: int  # clave foránea
   nombre: str
   ciclos: int
   reloj: int
   repeticion: int
   frecuencia_inicial: int
   frecuencia_incremento: int
   frecuencia_puntos: int
   borrado: bool | None = False
   voltaje: Optional[Voltaje] = None  # relación
   ganancia: Optional[Ganancia] = None  # relación
   resistencia: Optional[Resistencia] = None  # relación
   calibracion: Optional[Calibracion] = None  # relación
   usuario: Optional[UsuarioResponse] = None # no Usuario

class Medicion(BaseModel):
   model_config = ConfigDict(from_attributes=True)
   id: Optional[int] = None
   configuracion_id: int  # clave foránea
   canal_id: int  # clave foránea
   usuario_id: int  # clave foránea
   valor: float
   complemento: float
   frecuencia: int
   fecha_creacion: Optional[datetime] = None
   fecha_modificacion: Optional[datetime] = None
   borrado: bool | None = False

   configuracion: Optional[Configuracion] = None  # relación
   canal: Optional[Canal] = None  # relación
   usuario: Optional[UsuarioResponse] = None  # relación

# === Modelo para el Envío de Correo ===
class Aviso(BaseModel):
   asunto: str
   email_destino: EmailStr  # La dirección de correo a la que se enviará el aviso
   # Quien se contacta
   nombre: str
   mensaje: str


# === Guanaco - 3 endpoints ===
class GuanacoPunto(BaseModel):
    par: str  # Ej: "O-00-08"
    frecuencia_hz: int
    resistencia_ohm: float  # -> Medicion.valor
    reactancia_ohm: float  # -> Medicion.complemento

class GuanacoPreparar(BaseModel):
    # Endpoint 1: aplica + calibra
    configuracion_id: int
    simulado: bool = False

class GuanacoMedirMetodo(BaseModel):
    # Endpoint 2: mide todo el metodo
    # No lleva configuracion_id porque ya quedo preparada en el paso 1
    metodo_id: int  # 1=Opuesto, 2=Contiguo, 3=Todos con todos
    simulado: bool = False

class GuanacoResultadoCanal(BaseModel):
    canal_id: int
    canal: str
    puntos: int
    resultados: list[GuanacoPunto]

class GuanacoGuardarPunto(BaseModel):
    frecuencia_hz: int
    resistencia_ohm: float
    reactancia_ohm: float

class GuanacoGuardarCanal(BaseModel):
    canal_id: int
    resultados: list[GuanacoGuardarPunto]

class GuanacoGuardarMetodo(BaseModel):
    configuracion_id: int
    canales: list[GuanacoGuardarCanal]