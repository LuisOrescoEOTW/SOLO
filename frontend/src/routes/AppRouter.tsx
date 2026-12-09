import { BrowserRouter, Routes, Route } from "react-router-dom";

import { DashboardLayout } from "../app/layouts/DashboardLayout";
import { ProtectedRoute } from "./ProtectedRoute";
import { LoginPage } from "../app/pages/LoginPage";
import { Inicio } from "../app/pages/Inicio";
import { Usuario } from "../app/pages/Usuario";
import { Perfil } from "../app/pages/Perfil";
import { Item } from "../app/pages/Item";
import { Item_Perfil } from "../app/pages/Item_Perfil";
import { Metodo } from "../app/pages/Metodo";
import { Ganancia } from "../app/pages/Ganancia";
import { Resistencia } from "../app/pages/Resistencia";
import { Placa } from "../app/pages/Placa";
import { Canal } from "../app/pages/Canal";
import { Pin_Gpio } from "../app/pages/Pin_Gpio";
import { Configuracion } from "../app/pages/Configuracion";
import { Medicion } from "../app/pages/Medicion";
import { Play } from "../app/pages/Play";
import { Voltaje } from "../app/pages/voltaje";
import { Calibracion } from "../app/pages/Calibracion";

export const AppRouter = () => {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route
          path="/"
          element={
            <ProtectedRoute>
              <DashboardLayout />
            </ProtectedRoute>
          }
        >
          <Route index element={<Inicio />} />
          <Route path="metodo" element={<Metodo />} />
          <Route path="voltaje" element={<Voltaje />} />
          <Route path="ganancia" element={<Ganancia />} />
          <Route path="resistencia" element={<Resistencia />} />
          <Route path="placa" element={<Placa />} />
          <Route path="canal" element={<Canal />} />
          <Route path="pin_gpio" element={<Pin_Gpio />} />
          <Route path="configuracion" element={<Configuracion />} />
          <Route path="medicion" element={<Medicion />} />
          <Route path="calibracion" element={<Calibracion />} />
          <Route path="play" element={<Play />} />

          <Route path="usuario" element={<Usuario />} />
          <Route path="perfil" element={<Perfil />} />
          <Route path="item" element={<Item />} />
          <Route path="item_perfil" element={<Item_Perfil />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
};
