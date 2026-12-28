
export interface Ihabil {
  id?: number | 0; 
  email?: string | "";
  bloqueado?: Date | null;
  intentos?: number | 0; 
  vencimiento?: Date | null;
  borrado?: boolean | false;
}

export interface Ihabilbloq {
  vencimiento?: Date | null;
}
