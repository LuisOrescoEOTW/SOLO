import {
  Accessibility,
  CompassCalibration,
  Contactless,
  ElectricalServices,
  ElectricBolt,
  ForkRight,
  Functions,
  GraphicEq,
  Insights,
  Key,
  Person,
  PushPin,
  Settings,
  Sync,
  WaterfallChart,
} from "@mui/icons-material";

// divider en true coloca una linea debajo
export const MenuItems = [
  {
    text: "play",
    name: "Play",
    icon: <Contactless />,
    path: "/play",
  },
  {
    text: "medicion",
    name: "Medición",
    icon: <WaterfallChart />,
    path: "/medicion",
  },
  {
    text: "configuracion",
    name: "Configuración",
    icon: <Settings />,
    path: "/configuracion",
  },
  {
    text: "pin_gpio",
    name: "Pin Gpio",
    icon: <PushPin />,
    path: "/pin_gpio",
  },
  {
    text: "canal",
    name: "Canal",
    icon: <ElectricalServices />,
    path: "/canal",
    divider: true,
  },

  {
    text: "metodo",
    name: "Método",
    icon: <Insights />,
    path: "/metodo",
  },
  {
    text: "voltaje",
    name: "Voltaje",
    icon: <GraphicEq />,
    path: "/voltaje",
  },
  {
    text: "ganancia",
    name: "Ganancia",
    icon: <ElectricBolt />,
    path: "/ganancia",
  },
  {
    text: "resistencia",
    name: "Resistencia",
    icon: <Functions />,
    path: "/resistencia",
  },
  {
    text: "calibracion",
    name: "Calibración",
    icon: <CompassCalibration />,
    path: "/calibracion",
  },
  {
    text: "placa",
    name: "Placa",
    icon: <ForkRight />,
    path: "/placa",
    divider: true,
  },

  {
    text: "usuario",
    name: "Usuarios",
    icon: <Person />,
    children: [
      {
        text: "usuario",
        name: "Usuario",
        icon: <Person />,
        path: "/usuario",
      },
      {
        text: "perfil",
        name: "Perfil",
        icon: <Accessibility />,
        path: "/perfil",
      },
      {
        text: "item",
        name: "Item",
        icon: <Key />,
        path: "/item",
      },
      {
        text: "item_perfil",
        name: "Asociar",
        icon: <Sync />,
        path: "/item_perfil",
      },
    ],
  },
];
