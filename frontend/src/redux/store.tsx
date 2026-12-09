import { configureStore } from "@reduxjs/toolkit";
import {
  habilSlice,
  usuarioSlice,
  itemSlice,
  perfilSlice,
  item_perfilSlice,
  metodoSlice,
  voltajeSlice,
  gananciaSlice,
  resistenciaSlice,
  placaSlice,
  canalSlice,
  configuracionSlice,
  pin_gpioSlice,
  medicionSlice,
  calibracionSlice,
} from "./slices/slice";
import { authSlice } from "./slices/authSlice";

export const store = configureStore({
  reducer: {
    auth: authSlice.reducer,
    usuario: usuarioSlice.reducer,

    perfil: perfilSlice.reducer,
    item: itemSlice.reducer,
    item_perfil: item_perfilSlice.reducer,
    habil: habilSlice.reducer,
    metodo: metodoSlice.reducer,
    voltaje: voltajeSlice.reducer,
    ganancia: gananciaSlice.reducer,
    resistencia: resistenciaSlice.reducer,
    placa: placaSlice.reducer,
    canal: canalSlice.reducer,
    configuracion: configuracionSlice.reducer,
    pin_gpio: pin_gpioSlice.reducer,
    medicion: medicionSlice.reducer,
    calibracion: calibracionSlice.reducer,
  },
});
export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
