import {
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Typography,
  useTheme,
} from "@mui/material";
import { ElectricalServices, Settings, SwapHoriz } from "@mui/icons-material";

interface Props {
  detalle: any;
  onClose: () => void;
}

// Cajita de un dato: etiqueta chica arriba, valor en negrita abajo
const Dato = ({ etiqueta, valor }: { etiqueta: string; valor: any }) => (
  <Box
    sx={{
      bgcolor: "grey.100",
      borderRadius: 1,
      px: 1.5,
      py: 1,
    }}
  >
    <Typography
      sx={{
        fontSize: "0.65rem",
        fontWeight: 700,
        letterSpacing: 0.5,
        textTransform: "uppercase",
        color: "text.secondary",
      }}
    >
      {etiqueta}
    </Typography>
    <Typography sx={{ fontWeight: 600 }}>{valor ?? "-"}</Typography>
  </Box>
);

// Título de sección con ícono
const Seccion = ({ icono, titulo }: { icono: any; titulo: string }) => (
  <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 1.5 }}>
    {icono}
    <Typography sx={{ fontWeight: 700 }}>{titulo}</Typography>
  </Box>
);

export const MedicionDetalleDialog = ({ detalle, onClose }: Props) => {
  const theme = useTheme();
  const cfg = detalle?.configuracion;
  const canal = detalle?.canal;

  return (
    <Dialog
      open={!!detalle}
      onClose={onClose}
      fullWidth
      // slotProps={{ paper: { sx: { borderRadius: 2, overflow: "hidden" } } }}
    >
      {/* Barra superior igual a las pantallas */}
      <DialogTitle
        sx={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          backgroundColor: theme.palette.primary.main,
          color: theme.palette.primary.contrastText,
          borderRadius: "10px",
          m: 1,
        }}
      >
        Detalle de la Medición
      </DialogTitle>

      <DialogContent sx={{ p: 2.5 }}>
        <Seccion
          icono={<Settings color="primary" />}
          titulo={`Configuración: ${cfg?.nombre ?? "-"}`}
        />
        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" },
            gap: 1,
            mb: 3,
          }}
        >
          <Dato etiqueta="Voltaje" valor={cfg?.voltaje?.valor} />
          <Dato etiqueta="Ganancia" valor={cfg?.ganancia?.valor} />
          <Dato
            etiqueta="Resistencia"
            valor={
              cfg?.resistencia
                ? `${cfg.resistencia.tipo} - ${cfg.resistencia.nombre} - ${cfg.resistencia.valor} Ω`
                : "-"
            }
          />
          <Dato
            etiqueta="Calibración"
            valor={
              cfg?.calibracion
                ? `${cfg.calibracion.tipo} - ${cfg.calibracion.nombre} - ${cfg.calibracion.valor} Ω`
                : "-"
            }
          />
          <Dato etiqueta="Ciclos" valor={cfg?.ciclos} />
          <Dato
            etiqueta="Reloj"
            valor={cfg?.reloj?.toLocaleString("es-AR")}
          />
          <Dato etiqueta="Repetición" valor={cfg?.repeticion} />
          <Dato
            etiqueta="Frec. inicial"
            valor={
              cfg?.frecuencia_inicial != null
                ? `${cfg.frecuencia_inicial.toLocaleString("es-AR")} Hz`
                : "-"
            }
          />
          <Dato
            etiqueta="Incremento"
            valor={
              cfg?.frecuencia_incremento != null
                ? `${cfg.frecuencia_incremento.toLocaleString("es-AR")} Hz`
                : "-"
            }
          />
          <Dato etiqueta="Puntos" valor={cfg?.frecuencia_puntos} />
        </Box>

        <Seccion
          icono={<ElectricalServices color="primary" />}
          titulo={`Canal: ${canal?.nombre ?? "-"}`}
        />
        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr 1fr" },
            gap: 1,
          }}
        >
          <Dato etiqueta="Inyección" valor={canal?.inyeccion} />
          <Dato etiqueta="Medición" valor={canal?.medicion} />
          <Dato
            etiqueta="Método"
            valor={canal?.metodo?.nombre ?? canal?.metodo_id}
          />
        </Box>
      </DialogContent>

      <DialogActions sx={{ px: 2.5, pb: 2 }}>
        <Button variant="contained" onClick={onClose} color="success">
          Cerrar
        </Button>
      </DialogActions>
    </Dialog>
  );
};