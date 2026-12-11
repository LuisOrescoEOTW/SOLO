import type { Iusuario } from "./auth/Iusuario";

export interface Imetodo {
  id?: number | 0;
  nombre: string;
  borrado?: boolean | false;
}
export interface Ivoltaje {
  id?: number | 0;
  valor: number;
  borrado?: boolean | false;
}
export interface Iganancia {
  id?: number | 0;
  valor: number;
  borrado?: boolean | false;
}
export interface Iresistencia {
  id?: number | 0;
  tipo: number;
  nombre: string;
  valor: number;
  borrado?: boolean | false;
}
export interface Iplaca {
  id?: number | 0;
  nombre: string;
  borrado?: boolean | false;
}
export interface Icanal {
  id?: number | 0;
  metodo_id: number;
  metodo?: Imetodo | null;
  nombre: string;
  inyeccion: number;
  medicion: number;
  borrado?: boolean | false;
}
export interface Iconfiguracion {
  id?: number | 0;
  voltaje_id: number;
  voltaje?: Ivoltaje | null;
  ganancia_id: number;
  ganancia?: Iganancia | null;
  resistencia_id: number;
  resistencia?: Iresistencia | null;
  calibracion_id: number;
  calibracion?: Icalibracion | null;
  usuario_id: number;
  usuario?: Iusuario | null;
  nombre: string;
  ciclos: number;
  reloj: number;
  repeticion: number;
  frecuencia_inicial: number;
  frecuencia_incremento: number;
  frecuencia_puntos: number;
  borrado?: boolean | false;
}
export interface Ipin_gpio {
  id?: number | 0;
  placa_id: number;
  placa?: Iplaca | null;
  pin_placa: number;
  pin_rb: number;
  gpio_rb: number;
  borrado?: boolean | false;
}
export interface Icalibracion {
  id?: number | 0;
  tipo: number;
  nombre: string;
  valor: number;
  borrado?: boolean | false;
}
export interface Imedicion {
  id?: number | 0;
  configuracion_id: number;
  configuracion?: Iconfiguracion | null;
  canal_id: number;
  canal?: Icanal | null;
  usuario_id: number;
  usuario?: Iusuario | null;
  valor: number;
  complemento: number;
  frecuencia: number;
  fecha_creacion?: Date | null;
  fecha_modificacion?: Date | null;
  borrado?: boolean | false;
}

export interface IguanacoPreparar {
  configuracion_id: number;
  simulado?: boolean | false;
}
export interface IguanacoMedirMetodo {
  metodo_id: number;
  simulado?: boolean | false;
}
