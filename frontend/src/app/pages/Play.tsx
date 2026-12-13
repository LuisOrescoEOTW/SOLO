import { useDispatch, useSelector } from "react-redux";
import type { AppDispatch, RootState } from "../../redux/store";
import { DataGrid, type GridColDef } from "@mui/x-data-grid";
import {
  Autocomplete,
  Box,
  Paper,
  TextField,
  Typography,
  useTheme,
  Button,
  Divider,
  CircularProgress,
  Tooltip,
} from "@mui/material";
import {
  PlayArrow,
  Pause,
  Stop,
  SaveAlt,
  CheckCircle,
  Contactless,
  FileDownload,
} from "@mui/icons-material";
import { useCargaInicial } from "../hooks/useCargaInicial";
import { useEffect, useState, useRef } from "react";
import {
  getByCampoValor,
  multipost,
  postGuanacoPreparar,
  vaciar,
} from "../../redux/slices/thunks";
import { actionCreatorMap } from "../../redux/actionCreatorMap";
import { toast } from "react-toastify";
import type {
  Iconfiguracion,
  IguanacoPreparar,
  Imedicion,
} from "../models/Itablas";
import { useExcelExport } from "../hooks/useExcelExport";

export const Play = () => {
  const dispatch = useDispatch<AppDispatch>();
  const theme = useTheme();

  useCargaInicial(["metodo", { tabla: "configuracion", conRelaciones: true }]);

  const metodos = useSelector((state: RootState) => state.metodo.metodo);
  const configuraciones = useSelector(
    (state: RootState) => state.configuracion.configuracion,
  );
  const canales = useSelector((state: RootState) => state.canal.canal);

  const columns: GridColDef[] = [
    {
      field: "canal",
      headerName: "Canal",
      flex: 1,
      renderCell: (params) => (
        <>
          {params.row?.canal_id
            ? canales.find((c) => c.id === params.row.canal_id)?.nombre
            : "-"}
        </>
      ),
    },
    { field: "valor", headerName: "Resistencia", flex: 1 },
    { field: "complemento", headerName: "Reactancia", flex: 1 },
    { field: "frecuencia", headerName: "Frecuencia", flex: 1 },
    { field: "inyeccion", headerName: "I", flex: 1 },
    { field: "medicion", headerName: "M", flex: 1 },
  ];
  const paginationModels = { page: 0, pageSize: 5 };

  useEffect(() => {
    dispatch(vaciar("medicion", actionCreatorMap) as any);
    dispatch(vaciar("canal", actionCreatorMap) as any);
  }, []);

  useEffect(() => {
    console.log("Canales actualizados:", canales);
  }, [canales]);

  // Filtro Canales por Método
  const [filtroCanales, setFiltroCanales] = useState<any>(null);
  useEffect(() => {
    if (metodos.length > 0 && !filtroCanales) {
      setFiltroCanales(metodos[0]);
    }
    if (filtroCanales?.id) {
      dispatch(vaciar("canal", actionCreatorMap) as any);
      dispatch(vaciar("medicion", actionCreatorMap) as any);
      dispatch(
        getByCampoValor(
          "canal",
          actionCreatorMap,
          "metodo_id",
          filtroCanales.id,
        ) as any,
      );
    }
  }, [metodos, filtroCanales]);

  const [configuracionSeleccionada, setConfiguracionSeleccionada] =
    useState<Iconfiguracion | null>(null);
  useEffect(() => {
    if (configuraciones.length > 0 && !configuracionSeleccionada) {
      setConfiguracionSeleccionada(configuraciones[0]);
    }
  }, [configuraciones, configuracionSeleccionada]);

  const cardStyle = {
    borderRadius: `${theme.shape.borderRadius}px`,
    border: "1px solid" as const,
    borderColor: "grey.200",
    overflow: "hidden" as const,
  };

  // Calibrar
  const preparar = () => {
    if (configuracionSeleccionada) {
      const resultado = dispatch(
        postGuanacoPreparar({
          configuracion_id: configuracionSeleccionada?.id ?? 1,
          simulado: false,
        }),
      )
        .then(() => {
          toast.info("Equipo Preparado");
          console.log(resultado);
        })
        .catch(() =>
          toast.error("Error al preparar el equipo. Intente nuevamente."),
        );
    }
  };

  return (
    <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          gap: 1.5,
          bgcolor: theme.palette.primary.main,
          color: "white",
          borderRadius: `${theme.shape.borderRadius}px`,
          py: 1.5,
          px: 2.5,
          justifyContent: "space-between",
        }}
      >
        <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
          <Contactless fontSize="small" />
          <Typography variant="h6" sx={{ fontWeight: 700 }}>
            Realizar Mediciones
          </Typography>
        </Box>

        {/* <Typography variant="h6">{new Date().toLocaleDateString()}</Typography> */}
        <Typography variant="h6">
          {new Date().toLocaleDateString("es-AR", {
            day: "2-digit",
            month: "2-digit",
            year: "numeric",
          })}
        </Typography>
      </Box>

      <Box sx={{ display: "flex", gap: 2, alignItems: "flex-start" }}>
        <Box
          sx={{ width: 320, display: "flex", flexDirection: "column", gap: 2 }}
        >
          <Paper sx={cardStyle}>
            <Box
              sx={{
                bgcolor: theme.palette.primary.main,
                color: "white",
                px: 2,
                py: 1,
              }}
            >
              <Typography sx={{ fontWeight: 700 }}>Método</Typography>
            </Box>
            <Box sx={{ p: 2 }}>
              <Autocomplete
                options={metodos || []}
                getOptionLabel={(o: any) => o.nombre}
                value={filtroCanales}
                onChange={(_, v) => {
                  if (v) setFiltroCanales(v);
                }}
                size="small"
                sx={{ minWidth: 180 }}
                renderInput={(params) => (
                  <TextField {...params} label="Método" />
                )}
              />
              <Typography sx={{ fontSize: "0.8rem", mt: 1 }}>
                Total de Canales: {canales?.length ?? 0}
              </Typography>
            </Box>
          </Paper>

          <Paper sx={cardStyle}>
            <Box
              sx={{
                bgcolor: theme.palette.primary.main,
                color: "white",
                px: 2,
                py: 1,
              }}
            >
              <Typography sx={{ fontWeight: 700 }}>Configuración</Typography>
            </Box>
            <Box
              sx={{ p: 2, display: "flex", flexDirection: "column", gap: 1 }}
            >
              <Autocomplete
                options={configuraciones || []}
                getOptionLabel={(o: any) => o.nombre}
                value={configuracionSeleccionada}
                onChange={(_, v) => {
                  if (v) setConfiguracionSeleccionada(v);
                }}
                size="small"
                sx={{ minWidth: 180 }}
                renderInput={(params) => (
                  <TextField {...params} label="Configuración" />
                )}
              />
              <Divider />
              <Box
                sx={{
                  display: "grid",
                  gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" },
                  gap: 1.5,
                  mt: 0.5,
                }}
              >
                <TextField
                  label="Voltaje"
                  disabled
                  size="small"
                  value={configuracionSeleccionada?.voltaje?.valor ?? ""}
                />
                <TextField
                  label="Ganancia"
                  disabled
                  size="small"
                  value={configuracionSeleccionada?.ganancia?.valor ?? ""}
                />
                <TextField
                  label="Resistencia"
                  disabled
                  size="small"
                  value={
                    configuracionSeleccionada?.resistencia
                      ? configuracionSeleccionada.resistencia.tipo +
                        " - " +
                        configuracionSeleccionada.resistencia.nombre +
                        " - " +
                        configuracionSeleccionada.resistencia.valor
                      : ""
                  }
                />
                <TextField
                  label="Ciclos"
                  disabled
                  size="small"
                  value={configuracionSeleccionada?.ciclos ?? ""}
                />
                <TextField
                  label="Reloj"
                  disabled
                  size="small"
                  value={configuracionSeleccionada?.reloj ?? ""}
                />
                <TextField
                  label="Repetición"
                  disabled
                  size="small"
                  value={configuracionSeleccionada?.repeticion ?? ""}
                />
                <TextField
                  label="Inicial"
                  disabled
                  size="small"
                  value={configuracionSeleccionada?.frecuencia_inicial ?? ""}
                />
                <TextField
                  label="Incremento"
                  disabled
                  size="small"
                  value={configuracionSeleccionada?.frecuencia_incremento ?? ""}
                />
                <TextField
                  label="Puntos"
                  disabled
                  size="small"
                  value={configuracionSeleccionada?.frecuencia_puntos ?? ""}
                />
              </Box>
            </Box>
          </Paper>
          <Button
            onClick={() => preparar()}
            variant="contained"
            color="success"
          >
            Calibrar
          </Button>
        </Box>

        {/* <Box sx={{ flex: 1, display: "flex", flexDirection: "column", gap: 2 }}>
          <Paper
            sx={{
              ...cardStyle,
              p: 1.2,
              display: "flex",
              alignItems: "center",
              gap: 2,
            }}
          >
            <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
              {corriendo && !pausado ? (
                <CircularProgress size={22} />
              ) : (
                <CheckCircle color="success" />
              )}
            </Box>
            <Box
              sx={{
                display: "flex",
                flexDirection: "row",
                gap: 2,
                justifyContent: "center",
                mt: 1,
              }}
            >
              <Button
                variant="contained"
                color="success"
                startIcon={<PlayArrow />}
                onClick={handleIniciar}
                disabled={corriendo && !pausado}
              >
                {pausado ? "Continuar" : "Iniciar"}
              </Button>
              <Button
                variant="contained"
                color="warning"
                startIcon={<Pause />}
                onClick={handleTogglePause}
                disabled={!corriendo && !pausado}
              >
                {pausado ? "Reanudando..." : "Pausar"}
              </Button>
              <Button
                variant="contained"
                color="error"
                startIcon={<Stop />}
                onClick={handleParar}
                disabled={!corriendo && !pausado && actual === 0}
              >
                Parar
              </Button>
            </Box>
            <Box sx={{ flexGrow: 1 }} />
            <Tooltip title="Guardar Datos">
              <Button
                variant="contained"
                color="success"
                size="small"
                startIcon={<SaveAlt />}
                onClick={handleGuardar}
                disabled={!actual}
              >
                Guardar
              </Button>
            </Tooltip>
            <Tooltip title="Exportar a Excel">
              <Button
                variant="outlined"
                color="success"
                startIcon={<FileDownload />}
                onClick={() => enviarExcel()}
                disabled={!actual}
              >
                Excel
              </Button>
            </Tooltip>
          </Paper>

          <Paper sx={cardStyle}>
            <Box
              sx={{
                bgcolor: theme.palette.primary.main,
                color: "white",
                px: 2,
                py: 1,
                textAlign: "center",
              }}
            >
              <Typography
                sx={{ fontWeight: 700 }}
              >{`Mediciones ${actual} / ${total}`}</Typography>
            </Box>
            <DataGrid
              rows={medicionesTomadas}
              columns={columns}
              initialState={{
                pagination: { paginationModel: paginationModels },
              }}
              pageSizeOptions={[5, 10, 50, 100]}
              checkboxSelection={false}
              sx={{
                width: "100%",
                height: "100%",
                border: 2,
                borderColor: "#D9D9D9",
                "& .MuiDataGrid-virtualScroller": { overflow: "auto" },
              }}
            />
          </Paper>
        </Box> */}
      </Box>
    </Box>
  );
};
