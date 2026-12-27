import { useDispatch, useSelector } from "react-redux";
import type { AppDispatch, RootState } from "../../redux/store";
import { Autocomplete, Backdrop, Box, Button, Divider, Paper, SvgIcon, TextField, Tooltip, Typography, useTheme } from "@mui/material";
import { DataGrid } from "@mui/x-data-grid";
import { useCargaInicial } from "../hooks/useCargaInicial";
import type { GridColDef } from "@mui/x-data-grid";
import { useEffect, useState } from "react";
import {
  getByCampoValor,
  multipost,
  postGuanacoDetener,
  postGuanacoMedirMetodo,
  postGuanacoPausar,
  postGuanacoPreparar,
  postGuanacoReanudar,
  vaciar,
} from "../../redux/slices/thunks";
import { actionCreatorMap } from "../../redux/actionCreatorMap";
import { Cancel, CheckCircle, CleaningServices, Contactless, FileDownload, Pause, PlayArrow, Save, SaveAlt, Stop } from "@mui/icons-material";
import type { IguanacoMedirMetodo, IguanacoPreparar } from "../models/Itablas";
import { toast } from "react-toastify";

// Loader tipo burbuja: punto central + anillo que se expande
const LoaderBurbuja = ({ size = 18, color = "#FF0700" }) => (
  <Box
    sx={{
      width: size,
      height: size,
      position: "relative",
      display: "inline-block",
      // Punto central
      "&::before": {
        content: '""',
        position: "absolute",
        inset: "35%", // tamaño del punto respecto al total
        borderRadius: "50%",
        bgcolor: color,
      },
      // Anillo que se expande y desaparece
      "&::after": {
        content: '""',
        position: "absolute",
        inset: 0,
        borderRadius: "50%",
        border: `2px solid ${color}`,
        animation: "burbuja 1.2s ease-out infinite",
      },
      "@keyframes burbuja": {
        "0%": { transform: "scale(0.3)", opacity: 1 },
        "100%": { transform: "scale(1)", opacity: 0 },
      },
    }}
  />
);
// Ícono tipo Excel: cuadrado verde con X blanca
const IconoExcel = () => (
  <SvgIcon viewBox="0 0 24 24">
    <rect x="3" y="3" width="18" height="18" rx="2" fill="#217346" />
    <path
      d="M8 8l8 8M16 8l-8 8"
      stroke="#fff"
      strokeWidth="2.2"
      strokeLinecap="round"
      fill="none"
    />
  </SvgIcon>
);

export const Play = () => {
  const dispatch = useDispatch<AppDispatch>();
  const theme = useTheme();

  useCargaInicial(["metodo", { tabla: "configuracion", conRelaciones: true }]);

  const metodos = useSelector((state: RootState) => state.metodo.metodo);
  const configuraciones = useSelector((state: RootState) => state.configuracion.configuracion);
  const canales = useSelector((state: RootState) => state.canal.canal);

  // Filtro Canales por Método
  const [metodoSelect, setMetodoSelect] = useState<any>(null);
  useEffect(() => {
    if (metodos.length > 0 && !metodoSelect) {
      setMetodoSelect(metodos[0]);
    }
    if (metodoSelect?.id) {
      dispatch(vaciar("medicion", actionCreatorMap) as any);
      dispatch(
        getByCampoValor(
          "canal",
          actionCreatorMap,
          "metodo_id",
          metodoSelect.id,
        ) as any,
      );
    }
  }, [metodos, metodoSelect]);

  // Configuración Seleccionada
  const [configuracionSeleccionada, setConfiguracionSeleccionada] = useState<any>(null);
  const [calibrando, setCalibrando] = useState(false);
  useEffect(() => {
    if (configuraciones.length > 0 && !configuracionSeleccionada) {
      setConfiguracionSeleccionada(configuraciones[0]);
    }
  }, [configuraciones, configuracionSeleccionada]);

  // true si la configuración elegida ya es la que está calibrada en el equipo
  const [configuracionCalibradaId, setConfiguracionCalibradaId] = useState<number | null>(null);
  const yaCalibrada =
    configuracionSeleccionada?.id != null &&
    configuracionSeleccionada.id === configuracionCalibradaId;

  // Guanaco Preparar
  const guanacoPreparar = () => {
    if (configuracionSeleccionada && !calibrando && !yaCalibrada) {
      const data = {
        configuracion_id: configuracionSeleccionada.id,
      };
      setCalibrando(true);
      dispatch(postGuanacoPreparar(data as IguanacoPreparar))
        .then((respuesta) => {
          console.log(respuesta)
          setConfiguracionCalibradaId(configuracionSeleccionada.id); // queda marcada como calibrada
          toast.info("Equipo Calibrado");
        })
        .catch(() => toast.error("Error al preparar el equipo"))
        .finally(() => setCalibrando(false));
    }
  };

  // Guanaco Medir
  const [corriendo, setCorriendo] = useState(false);
  const [pausado, setPausado] = useState(false);
  const [deteniendo, setDeteniendo] = useState(false);
  const [guardado, setGuardado] = useState(false);
  const [medicionesTomadas, setMedicionesTomadas] = useState<any[]>([]);

  const total =
    (canales?.length ?? 0) *
    (configuracionSeleccionada?.frecuencia_puntos ?? 0);
  const actual = medicionesTomadas.length;

  // Una línea = las mediciones de un canal, se agregan a la grilla
  const procesarLinea = (linea: any) => {
    if (linea?.error) {
      toast.error(`Error midiendo: ${linea.error}`);
      return;
    }
    const canal = canales.find((c: any) => c.id === linea[0]?.canal_id);
    setMedicionesTomadas((prev) => [
      ...prev,
      ...linea.map((m: any, i: number) => ({
        ...m,
        id: prev.length + i, // id local para la grilla, no va a la base
        inyeccion: canal?.inyeccion ?? "-",
        medicion: canal?.medicion ?? "-",
      })),
    ]);
  };

  const handleIniciar = () => {
    if (!yaCalibrada || corriendo || !metodoSelect) return;
    setMedicionesTomadas([]);
    setPausado(false);
    setDeteniendo(false);
    setGuardado(false);
    setCorriendo(true);

    dispatch(
      postGuanacoMedirMetodo(
        { metodo_id: metodoSelect.id } as IguanacoMedirMetodo,
        procesarLinea,
      ) as any,
    )
      .then(() => toast.info("Fin de Medición"))
      .catch(() => toast.error("Error al medir"))
      .finally(() => {
        setCorriendo(false);
        setPausado(false);
        setDeteniendo(false);
      });
  };

  const handleTogglePause = async () => {
    try {
      if (pausado) {
        await dispatch(postGuanacoReanudar() as any);
        setPausado(false);
      } else {
        await dispatch(postGuanacoPausar() as any);
        setPausado(true);
      }
    } catch {
      toast.error("No se pudo pausar/reanudar");
    }
  };

  const handleParar = async () => {
    try {
      setDeteniendo(true);
      await dispatch(postGuanacoDetener() as any);
    } catch {
      setDeteniendo(false);
      toast.error("No se pudo detener");
    }
  };

  const handleGuardar = async () => {
    const datos = medicionesTomadas.map((m) => ({
      canal_id: m.canal_id,
      configuracion_id: m.configuracion_id,
      usuario_id: m.usuario_id,
      valor: m.valor,
      complemento: m.complemento,
      frecuencia: m.frecuencia,
    }));
    try {
      const respuesta: any = await dispatch(
        multipost("medicion", actionCreatorMap, datos, false, false) as any,
      );
      setGuardado(true);
      toast.info(`Guardadas ${respuesta?.creados ?? datos.length} mediciones`);
    } catch {
      toast.error("Error al guardar");
    }
  };

  const handleLimpiar = () => {
    setMedicionesTomadas([]);
    setGuardado(false);
  };

  const enviarExcel = () => {
    // CSV con ; y coma decimal, para que Excel en español lo abra bien
    const filas = [
      "Canal;Frecuencia;Resistencia;Reactancia;I;M",
      ...medicionesTomadas.map((m) => {
        const nombre =
          canales.find((c: any) => c.id === m.canal_id)?.nombre ?? m.canal_id;
        return [
          nombre,
          m.frecuencia,
          String(m.valor).replace(".", ","),
          String(m.complemento).replace(".", ","),
          m.inyeccion,
          m.medicion,
        ].join(";");
      }),
    ];
    const blob = new Blob(["\uFEFF" + filas.join("\n")], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `mediciones_${metodoSelect?.nombre ?? "metodo"}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const columns: GridColDef[] = [
    {
      field: "canal",
      headerName: "Canal",
      flex: 0.4,
      renderCell: (params) => (
        <>
          {params.row?.canal_id
            ? canales.find((c: any) => c.id === params.row.canal_id)?.nombre
            : "-"}
        </>
      ),
    },
    { field: "valor", headerName: "Resistencia", flex: 1 },
    { field: "complemento", headerName: "Reactancia", flex: 1 },
    { field: "frecuencia", headerName: "Frecuencia", flex: 0.6 },
    { field: "inyeccion", headerName: "Insertar", flex: 0.4 },
    { field: "medicion", headerName: "Medir", flex: 0.4 },
  ];
  const paginationModels = { page: 0, pageSize: 5 };

  useEffect(() => {
    dispatch(vaciar("medicion", actionCreatorMap) as any);
  }, []);

  const cardStyle = {
    borderRadius: `${theme.shape.borderRadius}px`,
    border: "1px solid" as const,
    borderColor: "grey.200",
    overflow: "hidden" as const,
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
                value={metodoSelect}
                onChange={(_, v) => {
                  if (v) setMetodoSelect(v);
                }}
                size="small"
                disabled={corriendo}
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
                disabled={corriendo}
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
                  "& .MuiInputBase-input": {
                    fontSize: "0.75rem",
                    padding: "5px 8px",
                  },
                  "& .MuiInputLabel-root": {
                    fontSize: "0.75rem",
                  },
                  "& .MuiInputLabel-shrink": {
                    fontSize: "0.85rem",
                  },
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
                  label="Calibración"
                  disabled
                  size="small"
                  value={
                    configuracionSeleccionada?.calibracion
                      ? configuracionSeleccionada.calibracion.tipo +
                        " - " +
                        configuracionSeleccionada.calibracion.nombre +
                        " - " +
                        configuracionSeleccionada.calibracion.valor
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
            onClick={() => guanacoPreparar()}
            variant="contained"
            color="success"
            disabled={calibrando || yaCalibrada || corriendo}
          >
            {yaCalibrada ? "EQUIPO CALIBRADO" : "CALIBRAR EQUIPO"}
          </Button>
        </Box>

        <Box sx={{ flex: 1, display: "flex", flexDirection: "column", gap: 2 }}>
          <Paper
            sx={{
              ...cardStyle,
              p: 1.2,
              display: "flex",
              alignItems: "center",
              gap: 2,
            }}
          >
            <Box
              sx={{
                display: "flex",
                flexDirection: "row",
                alignItems: "center",
                gap: 2,
                justifyContent: "center",
              }}
            >
              {!yaCalibrada ? (
                <Tooltip title="Equipo no calibrado">
                  <Cancel color="error" sx={{ fontSize: 28 }} />
                </Tooltip>
              ) : corriendo && !pausado ? (
                <Tooltip title="Realizando Mediciones">
                  <LoaderBurbuja size={28} />
                </Tooltip>
              ) : pausado ? (
                <Tooltip title="Mediciones Pausadas">
                  <Pause color="warning" sx={{ fontSize: 28 }} />
                </Tooltip>
              ) : (
                <Tooltip title="Mediciones Completas">
                  <CheckCircle color="success" sx={{ fontSize: 28 }} />
                </Tooltip>
              )}
              <Button
                variant="contained"
                color="success"
                startIcon={<PlayArrow />}
                onClick={handleIniciar}
                disabled={!yaCalibrada || corriendo}
              >
                Iniciar
              </Button>
              <Button
                variant="contained"
                color="warning"
                startIcon={pausado ? <PlayArrow /> : <Pause />}
                onClick={handleTogglePause}
                disabled={!corriendo || deteniendo}
              >
                {pausado ? "Reanudar" : "Pausar"}
              </Button>
              <Button
                variant="contained"
                color="error"
                startIcon={<Stop />}
                onClick={handleParar}
                disabled={!corriendo || deteniendo}
              >
                {deteniendo ? "Parando..." : "Parar"}
              </Button>
            </Box>
            <Box sx={{ flexGrow: 1 }} />
            <Tooltip title={guardado ? "Guardado" : "Guardar"}>
              <Button
                variant="outlined"
                color="primary"
                onClick={handleGuardar}
                disabled={!actual || corriendo || guardado}
                sx={{ width: 64, height: 40, minWidth: 64, p: 0 }}
              >
                <Save sx={{ fontSize: 24 }} />
              </Button>
            </Tooltip>
            <Tooltip title="Exportar a Excel">
              <Button
                variant="outlined"
                color="success"
                onClick={() => enviarExcel()}
                disabled={!actual}
                sx={{
                  width: 64,
                  height: 40,
                  minWidth: 64,
                  p: 0,
                  "&.Mui-disabled svg": {
                    opacity: 0.35,
                    filter: "grayscale(1)",
                  },
                }}
              >
                <IconoExcel />
              </Button>
            </Tooltip>
            <Tooltip title="Limpiar Grilla">
              <Button
                variant="outlined"
                color="error"
                onClick={handleLimpiar}
                disabled={!actual || corriendo}
                sx={{ width: 64, height: 40, minWidth: 64, p: 0 }}
              >
                <CleaningServices sx={{ fontSize: 24 }} />
              </Button>
            </Tooltip>

            {/* <Tooltip title={guardado ? "Guardado" : "Guardar"}>
              <Button
                variant="outlined"
                color="primary"
                size="small"
                startIcon={<Save />}
                onClick={handleGuardar}
                disabled={!actual || corriendo || guardado}
              >
              </Button>
            </Tooltip>
            <Tooltip title="Exportar a Excel">
              <Button
                variant="outlined"
                color="success"
                startIcon={<IconoExcel />}  // Excel
                // startIcon={<FileDownload />}
                onClick={() => enviarExcel()}
                disabled={!actual}
              >
              </Button>
            </Tooltip>
            <Tooltip title="Limpiar Grilla">
              <Button
                variant="outlined"
                color="error"
                startIcon={<CleaningServices />}
                onClick={handleLimpiar}
                disabled={!actual || corriendo}
              >
              </Button>
            </Tooltip> */}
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
        </Box>
      </Box>

      {/* Pantalla de espera mientras calibra: bloquea todo */}
      <Backdrop
        open={calibrando}
        sx={{
          zIndex: (theme) => theme.zIndex.drawer + 1,
          flexDirection: "column",
          gap: 2,
          color: "#fff",
        }}
      >
        <LoaderBurbuja size={200} />
      </Backdrop>
    </Box>
  );
};