import { createSlice } from "@reduxjs/toolkit";
import type { Iperfil } from "../../app/models/Iperfil";
import type { Iitem } from "../../app/models/Iitem";
import type { Iusuario } from "../../app/models/auth/Iusuario";
import type { Ihabilbloq } from "../../app/models/Ihabil";
import type { Iitem_perfil } from "../../app/models/Iitem_perfil";
import type {
  Iganancia,
  Icanal,
  Iconfiguracion,
  Ivoltaje,
  Iresistencia,
  Imedicion,
  Imetodo,
  Ipin_gpio,
  Iplaca,
  Icalibracion,
} from "../../app/models/Itablas";

export const perfilSlice = createSlice({
  name: "perfil",
  initialState: {
    perfil: [] as Iperfil[],
  },
  reducers: {
    perfil: (state, action) => {
      state.perfil = action.payload.perfil;
    },
  },
});
export const itemSlice = createSlice({
  name: "item",
  initialState: {
    item: [] as Iitem[],
  },
  reducers: {
    item: (state, action) => {
      state.item = action.payload.item;
    },
  },
});
export const item_perfilSlice = createSlice({
  name: "item_perfil",
  initialState: {
    item_perfil: [] as Iitem_perfil[],
  },
  reducers: {
    item_perfil: (state, action) => {
      state.item_perfil = action.payload.item_perfil;
    },
  },
});
export const usuarioSlice = createSlice({
  name: "usuario",
  initialState: {
    usuario: [] as Iusuario[],
  },
  reducers: {
    usuario: (state, action) => {
      state.usuario = action.payload.usuario;
    },
  },
});
export const habilSlice = createSlice({
  name: "habil",
  initialState: {
    habil: [] as Ihabilbloq[],
  },
  reducers: {
    habil: (state, action) => {
      state.habil = action.payload.habil;
    },
  },
});

export const metodoSlice = createSlice({
  name: "metodo",
  initialState: {
    metodo: [] as Imetodo[],
  },
  reducers: {
    metodo: (state, action) => {
      state.metodo = action.payload.metodo;
    },
  },
});
export const voltajeSlice = createSlice({
  name: "voltaje",
  initialState: {
    voltaje: [] as Ivoltaje[],
  },
  reducers: {
    voltaje: (state, action) => {
      state.voltaje = action.payload.voltaje;
    },
  },
});
export const gananciaSlice = createSlice({
  name: "ganancia",
  initialState: {
    ganancia: [] as Iganancia[],
  },
  reducers: {
    ganancia: (state, action) => {
      state.ganancia = action.payload.ganancia;
    },
  },
});
export const resistenciaSlice = createSlice({
  name: "resistencia",
  initialState: {
    resistencia: [] as Iresistencia[],
  },
  reducers: {
    resistencia: (state, action) => {
      state.resistencia = action.payload.resistencia;
    },
  },
});
export const placaSlice = createSlice({
  name: "placa",
  initialState: {
    placa: [] as Iplaca[],
  },
  reducers: {
    placa: (state, action) => {
      state.placa = action.payload.placa;
    },
  },
});
export const canalSlice = createSlice({
  name: "canal",
  initialState: {
    canal: [] as Icanal[],
  },
  reducers: {
    canal: (state, action) => {
      state.canal = action.payload.canal;
    },
  },
});
export const configuracionSlice = createSlice({
  name: "configuracion",
  initialState: {
    configuracion: [] as Iconfiguracion[],
  },
  reducers: {
    configuracion: (state, action) => {
      state.configuracion = action.payload.configuracion;
    },
  },
});
export const pin_gpioSlice = createSlice({
  name: "pin_gpio",
  initialState: {
    pin_gpio: [] as Ipin_gpio[],
  },
  reducers: {
    pin_gpio: (state, action) => {
      state.pin_gpio = action.payload.pin_gpio;
    },
  },
});
export const medicionSlice = createSlice({
  name: "medicion",
  initialState: {
    medicion: [] as Imedicion[],
  },
  reducers: {
    medicion: (state, action) => {
      state.medicion = action.payload.medicion;
    },
  },
});
export const calibracionSlice = createSlice({
  name: "calibracion",
  initialState: {
    calibracion: [] as Icalibracion[],
  },
  reducers: {
    calibracion: (state, action) => {
      state.calibracion = action.payload.calibracion;
    },
  },
});

export const { perfil } = perfilSlice.actions;
export const { item } = itemSlice.actions;
export const { item_perfil } = item_perfilSlice.actions;
export const { usuario } = usuarioSlice.actions;
export const { habil } = habilSlice.actions;
export const { metodo } = metodoSlice.actions;
export const { voltaje } = voltajeSlice.actions;
export const { ganancia } = gananciaSlice.actions;
export const { resistencia } = resistenciaSlice.actions;
export const { placa } = placaSlice.actions;
export const { canal } = canalSlice.actions;
export const { configuracion } = configuracionSlice.actions;
export const { pin_gpio } = pin_gpioSlice.actions;
export const { medicion } = medicionSlice.actions;
export const { calibracion } = calibracionSlice.actions;
