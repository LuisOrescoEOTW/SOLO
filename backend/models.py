from sqlalchemy import BigInteger, Boolean, Column, Integer, String, ForeignKey, Float, Numeric, DateTime, UniqueConstraint, Index
from database import Base
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func

class Metodo(Base):
   __tablename__ = "metodo"
   __table_args__ = {"schema": "public"}

   id = Column(Integer, primary_key=True, index=True)
   nombre = Column(String, unique=True, nullable=False)
   borrado = Column(Boolean, nullable=False, server_default="false", default=False)

class Resistencia(Base):
   __tablename__ = "resistencia"
   __table_args__ = {"schema": "public"}

   id = Column(Integer, primary_key=True, index=True)
   tipo = Column(Integer, nullable=False)  
   nombre = Column(String, nullable=False)
   valor = Column(Integer, nullable=False)  
   borrado = Column(Boolean, nullable=False, server_default="false", default=False)

class Ganancia(Base):
   __tablename__ = "ganancia"
   __table_args__ = {"schema": "public"}

   id = Column(Integer, primary_key=True, index=True)
   valor = Column(Integer, unique=True, nullable=False)
   borrado = Column(Boolean, nullable=False, server_default="false", default=False)
class Voltaje(Base):
   __tablename__ = "voltaje"
   __table_args__ = {"schema": "public"}

   id = Column(Integer, primary_key=True, index=True)
   valor = Column(Integer, unique=True, nullable=False)
   borrado = Column(Boolean, nullable=False, server_default="false", default=False)
class Calibracion(Base):
   __tablename__ = "calibracion"
   __table_args__ = {"schema": "public"}

   id = Column(Integer, primary_key=True, index=True)
   tipo = Column(Integer, unique=True, nullable=False)  
   nombre = Column(String, unique=True, nullable=False)
   valor = Column(Integer, nullable=False)  
   borrado = Column(Boolean, nullable=False, server_default="false", default=False)

class Placa(Base):
   __tablename__ = "placa"
   __table_args__ = {"schema": "public"}

   id = Column(Integer, primary_key=True, index=True)
   nombre = Column(String, unique=True, nullable=False)
   borrado = Column(Boolean, nullable=False, server_default="false", default=False)

class Item(Base):
   __tablename__ = "item"
   __table_args__ = {"schema": "public"}

   id = Column(Integer, primary_key=True, index=True)
   nombre = Column(String, unique=True, nullable=False)
   borrado = Column(Boolean, nullable=False, server_default="false", default=False)

class Perfil(Base):
   __tablename__ = "perfil"
   __table_args__ = {"schema": "public"}

   id = Column(Integer, primary_key=True, index=True)
   nombre = Column(String, unique=True, nullable=False)
   borrado = Column(Boolean, nullable=False, server_default="false", default=False)
class Usuario(Base):
   __tablename__ = "usuario"
   __table_args__ = {"schema": "public"}

   id = Column(Integer, primary_key=True, index=True)
   perfil_id = Column(Integer, ForeignKey("public.perfil.id", ondelete="RESTRICT"), nullable=False)  # clave foránea
   nombre = Column(String, unique=True, nullable=False)
   password = Column(String, nullable=False)
   email = Column(String, unique=True, nullable=False)
   telefono = Column(String, unique=True, nullable=False)
   foto = Column(String, nullable=True)
   intentos = Column(Integer, nullable=False, server_default="0", default=0)
   bloqueado = Column(DateTime(timezone=True), nullable=True)
   vencimiento = Column(DateTime(timezone=True), nullable=True)
   borrado = Column(Boolean, nullable=False, server_default="false", default=False)

   perfil = relationship("Perfil")  # relación
class Item_Perfil(Base):
   __tablename__ = "item_perfil"
   __table_args__ = {"schema": "public"}

   item_id = Column(Integer, ForeignKey("public.item.id", ondelete="CASCADE"), primary_key=True)
   perfil_id = Column(Integer, ForeignKey("public.perfil.id", ondelete="CASCADE"), primary_key=True)
   nivel = Column(Integer, nullable=False)
   borrado = Column(Boolean, nullable=False, server_default="false", default=False)

   perfil = relationship("Perfil")  # relación
   item = relationship("Item")  # relación

class Canal(Base):
   __tablename__ = "canal"
   __table_args__ = {"schema": "public"}

   id = Column(Integer, primary_key=True, index=True)
   metodo_id = Column(Integer, ForeignKey("public.metodo.id", ondelete="RESTRICT"), nullable=False)  # clave foránea
   nombre = Column(String, nullable=False)
   inyeccion = Column(Integer, nullable=False)
   medicion = Column(Integer, nullable=False)
   borrado = Column(Boolean, nullable=False, server_default="false", default=False)

   metodo = relationship("Metodo")  # relación
class Pin_Gpio(Base):
   __tablename__ = "pin_gpio"
   __table_args__ = {"schema": "public"}

   id = Column(Integer, primary_key=True, index=True)
   placa_id = Column(Integer, ForeignKey("public.placa.id", ondelete="RESTRICT"), nullable=False)  # clave foránea
   pin_placa = Column(Integer, nullable=False)
   pin_rb = Column(Integer, nullable=False)
   gpio_rb = Column(Integer, nullable=False)
   borrado = Column(Boolean, nullable=False, server_default="false", default=False)

   placa = relationship("Placa")  # relación

class Configuracion(Base):
   __tablename__ = "configuracion"
   __table_args__ = {"schema": "public"}

   id = Column(Integer, primary_key=True, index=True)
   voltaje_id = Column(Integer, ForeignKey("public.voltaje.id", ondelete="RESTRICT"), nullable=False)  # clave foránea
   ganancia_id = Column(Integer, ForeignKey("public.ganancia.id", ondelete="RESTRICT"), nullable=False)  # clave foránea
   resistencia_id = Column(Integer, ForeignKey("public.resistencia.id", ondelete="RESTRICT"), nullable=False)  # clave foránea
   calibracion_id = Column(Integer, ForeignKey("public.calibracion.id", ondelete="RESTRICT"), nullable=False)  # clave foránea
   usuario_id = Column(Integer, ForeignKey("public.usuario.id", ondelete="RESTRICT"), nullable=False)  # clave foránea
   nombre = Column(String, unique=True, nullable=False)
   ciclos = Column(Integer, nullable=False)
   reloj = Column(Integer, nullable=False)
   repeticion = Column(Integer, nullable=False)
   frecuencia_inicial = Column(Integer, nullable=False)
   frecuencia_incremento = Column(Integer, nullable=False)
   frecuencia_puntos = Column(Integer, nullable=False)
   borrado = Column(Boolean, nullable=False, server_default="false", default=False)

   voltaje = relationship("Voltaje")  # relación
   ganancia = relationship("Ganancia")  # relación
   resistencia = relationship("Resistencia")  # relación
   calibracion = relationship("Calibracion")  # relación
   usuario = relationship("Usuario")  # relación

class Medicion(Base):
   __tablename__ = "medicion"
   __table_args__ = {"schema": "public"}

   id = Column(BigInteger, primary_key=True, index=True)
   configuracion_id = Column(Integer, ForeignKey("public.configuracion.id", ondelete="RESTRICT"), nullable=False)  # clave foránea
   canal_id = Column(Integer, ForeignKey("public.canal.id", ondelete="RESTRICT"), nullable=False)  # clave foránea
   usuario_id = Column(Integer, ForeignKey("public.usuario.id", ondelete="RESTRICT"), nullable=False)  # clave foránea
   valor = Column(Float, nullable=False)
   complemento = Column(Float, nullable=False)
   frecuencia = Column(Integer, nullable=False)
   fecha_creacion = Column(DateTime(timezone=True), nullable=False, server_default=func.now())
   fecha_modificacion = Column(DateTime(timezone=True), nullable=False, server_default=func.now(), onupdate=func.now())
   borrado = Column(Boolean, nullable=False, server_default="false", default=False)

   configuracion = relationship("Configuracion")  # relación
   canal = relationship("Canal")  # relación
   usuario = relationship("Usuario")  # relación

