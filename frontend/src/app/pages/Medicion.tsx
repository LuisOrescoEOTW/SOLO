import { useDispatch, useSelector } from "react-redux";
import type { AppDispatch, RootState } from "../../redux/store";
import { Backdrop, Box, Button, Chip, Fab, Paper, SvgIcon, Tooltip, Typography, useTheme } from "@mui/material";
import { DataGrid, type GridColDef } from "@mui/x-data-grid";
import { Add, CleaningServices, Delete, Edit, Visibility } from "@mui/icons-material";
import { useEffect, useState } from "react";
import type { Imedicion } from "../models/Itablas";
import { actionCreatorMap } from "../../redux/actionCreatorMap";
import { deletedFisico, getByFechaRelaciones, vaciar } from "../../redux/slices/thunks";
import { toast } from "react-toastify";
import { Leer } from "../hooks/Leer";
import AlertDialog from "../hooks/AlertDialog";
import { MedicionForm } from "../components/MedicionForm";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import { DatePicker } from "@mui/x-date-pickers/DatePicker";
import dayjs from "dayjs";
import "dayjs/locale/es";
import { MedicionDetalleDialog } from "../hooks/MedicionDetalleDialog";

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

export const Medicion = () => {
  //Leer
  const dispatch = useDispatch<AppDispatch>();
  const theme = useTheme();

  const mediciones = useSelector((state: RootState) => state.medicion.medicion);

  // Columnas
  const columns: GridColDef[] = [
    {
      field: "configuracion.nombre",
      headerName: "Configuración",
      flex: 0.8,
      renderCell: (params) => (
        <>{params.row?.configuracion?.nombre ?? "Sin configuración"}</>
      ),
    },
    {
      field: "canal.metodo",
      headerName: "Método",
      flex: 0.8,
      renderCell: (params) => <>{params.row?.canal?.metodo?.nombre ?? "Sin método"}</>,
    },
    {
      field: "canal.nombre",
      headerName: "Canal",
      flex: 0.6,
      renderCell: (params) => <>{params.row?.canal?.nombre ?? "Sin canal"}</>,
    },
    { field: "valor", headerName: "Resistencia", flex: 1 },
    { field: "complemento", headerName: "Reactancia", flex: 1 },
    { field: "frecuencia", headerName: "Frecuencia", flex: 0.6 },
    {
      field: "fecha_creacion",
      headerName: "Creación",
      renderCell: (params) => (
        <>
          {params.row?.fecha_creacion
            ? new Date(params.row.fecha_creacion).toLocaleDateString("es-AR")
            : "Sin fecha"}
        </>
      ),
      flex: 0.6,
    },
    {
      field: "fecha_modificacion",
      headerName: "Modificación",
      renderCell: (params) => (
        <>
          {params.row?.fecha_modificacion
            ? new Date(params.row.fecha_modificacion).toLocaleDateString(
                "es-AR",
              )
            : "Sin fecha"}
        </>
      ),
      flex: 0.6,
    },
    {
      field: "usuario.nombre",
      headerName: "Usuario",
      flex: 0.5,
      renderCell: (params) => (
        <>{params.row?.usuario?.nombre ?? "Sin usuario"}</>
      ),
    },
    {
      field: "acciones",
      headerName: "Acciones",
      flex: 0.9,
      sortable: false,
      filterable: false,
      renderCell: (params) => (
        <div
          style={{
            display: "flex",
            gap: "8px",
            justifyContent: "center",
            alignItems: "center",
            height: "100%",
          }}
        >
          <Tooltip title="Ver detalle">
            <Fab
              size="small"
              color="primary"
              onClick={(e) => {
                (e.currentTarget as HTMLButtonElement).blur();
                setDetalle(params.row);
              }}
            >
              <Visibility fontSize="small" />
            </Fab>
          </Tooltip>
          <Tooltip title="Editar">
            <Fab
              size="small"
              color="info"
              onClick={(e) => {
                (e.currentTarget as HTMLButtonElement).blur();
                setEditState(params.row);
                setModalAbrir(true);
              }}
            >
              <Edit fontSize="small" />
            </Fab>
          </Tooltip>
          <Tooltip title="Eliminar">
            <Fab
              size="small"
              color="error"
              onClick={(e) => {
                (e.currentTarget as HTMLButtonElement).blur();
                setId(params.row.id);
                setOpenDialog(true);
              }}
            >
              <Delete fontSize="small" />
            </Fab>
          </Tooltip>
        </div>
      ),
    },
  ];

  const paginationModels = { page: 0, pageSize: 5 };

  // Detalle configuración + canal
  const [detalle, setDetalle] = useState<any>(null);

  // Agregar - Modificar
  const [modalAbrir, setModalAbrir] = useState(false);
  const [editState, setEditState] = useState<Imedicion | null>(null);

  //Borrar
  const [Id, setId] = useState<number | null>(null); // ID a eliminar o blanquear
  const [openDialog, setOpenDialog] = useState(false);
  const handleDialogClose = (confirmDelete: boolean) => {
    if (confirmDelete && Id !== null) {
      dispatch(deletedFisico("medicion", actionCreatorMap, Id, true, true))
        .then(() => toast.error("Elemento eliminado"))
        .catch(() => toast.error("Error al eliminar el elemento"));
    }
    setId(null);
    setOpenDialog(false);
  };

  // Filtro por fecha de creación: pide el rango al backend
  const hoy = new Date().toLocaleDateString("en-CA"); // YYYY-MM-DD local
  const [desde, setDesde] = useState(hoy);
  const [hasta, setHasta] = useState(hoy);
  const [cargando, setCargando] = useState(false);

  useEffect(() => {
    if (desde && hasta) {
      if (desde > hasta) {
        toast.error("La fecha Desde no puede ser mayor que Hasta");
        return;
      }
      setCargando(true);
      dispatch(
        getByFechaRelaciones("medicion", actionCreatorMap, desde, hasta) as any,
      ).finally(() => setCargando(false));
    }
  }, [desde, hasta]);

  // Enviar a Excel
  const enviarExcel = () => {
    const filas = [
      "Configuración;Canal;Resistencia;Reactancia;Frecuencia;Fecha;Usuario",
      ...mediciones.map((m: any) =>
        [
          m.configuracion?.nombre ?? "",
          m.canal?.nombre ?? "",
          `="${String(m.valor).replace(".", ",")}"`,
          `="${String(m.complemento).replace(".", ",")}"`,
          m.frecuencia,
          m.fecha_creacion
            ? new Date(m.fecha_creacion).toLocaleString("es-AR")
            : "",
          m.usuario?.nombre ?? "",
        ].join(";"),
      ),
    ];
    const blob = new Blob(["\uFEFF" + filas.join("\n")], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `mediciones_${desde || "todas"}_${hasta || ""}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <>
      <Leer
        // tabla="medicion"
        // conRelaciones={true}
        otrasTablas={["configuracion", "canal"]}
      />
      {mediciones && (
        <>
          <div>
            <Box
              sx={{
                display: "flex",
                alignItems: "center",
                gap: 2,
                flexWrap: "wrap",
                mb: 1,
                px: 2,
                py: 1,
                bgcolor: theme.palette.primary.main,
                color: theme.palette.primary.contrastText,
                borderRadius: `${theme.shape.borderRadius}px`,
              }}
            >
              <Typography variant="h5" sx={{ fontWeight: 700, mr: "auto" }}>
                Mediciones
              </Typography>

              <LocalizationProvider dateAdapter={AdapterDayjs} adapterLocale="es">
                <Typography sx={{ fontSize: "0.85rem" }}>Desde</Typography>
                <DatePicker
                  value={desde ? dayjs(desde) : null}
                  onChange={(v) => setDesde(v ? v.format("YYYY-MM-DD") : "")}
                  format="DD/MM/YYYY"
                  slotProps={{
                    textField: {
                      size: "small",
                      color: "primary",
                      sx: {
                        width: 170,
                        "& .MuiPickersOutlinedInput-root": { bgcolor: "white", height: 36 },
                        "& .MuiPickersOutlinedInput-notchedOutline": { border: "none" },
                      },
                    },
                  }}
                />
                <Typography sx={{ fontSize: "0.85rem" }}>Hasta</Typography>
                <DatePicker
                  value={hasta ? dayjs(hasta) : null}
                  onChange={(v) => setHasta(v ? v.format("YYYY-MM-DD") : "")}
                  format="DD/MM/YYYY"
                  slotProps={{
                    textField: {
                      size: "small",
                      sx: {
                        width: 170,
                        "& .MuiPickersOutlinedInput-root": { bgcolor: "white", height: 36 },
                        "& .MuiPickersOutlinedInput-notchedOutline": { border: "none" },
                      },
                    },
                  }}
                />
              </LocalizationProvider>
              <Button
                variant="outlined"
                size="small"
                onClick={() => {
                setDesde("");
                setHasta("");
                setCargando(true);
                dispatch(vaciar("medicion", actionCreatorMap) as any)
                  .finally(() => setCargando(false));
                }}
                disabled={!desde && !hasta}
                sx={{
                  color:"red",
                  borderColor: "rgba(255,255,255,0.6)",
                  height: 36,
                  "&:hover": { borderColor: "white", bgcolor: "rgba(255,255,255,0.1)" },
                  "&.Mui-disabled": { color: "rgba(255,255,255,0.4)", borderColor: "rgba(255,255,255,0.3)" },
                }}
              >
                <CleaningServices />
              </Button>
              <Chip
                label={`${mediciones.length} mediciones`}
                size="small"
                sx={{ bgcolor: "rgba(255,255,255,0.2)", color: "white" }}
              />
              <Tooltip title="Exportar a Excel">
                <Button
                  variant="outlined"
                  onClick={enviarExcel}
                  disabled={!mediciones.length}
                  sx={{
                    width: 64,
                    height: 36,
                    minWidth: 64,
                    p: 0,
                    bgcolor: "transparent",
                    borderColor: "grey.400",
                    "&:hover": { borderColor: "grey.300", bgcolor: "rgba(255,255,255,0.1)" },
                    "&.Mui-disabled": { borderColor: "grey.600" },
                    "&.Mui-disabled svg": {
                      opacity: 0.5,
                      filter: "grayscale(1)",
                    },
                  }}
                >
                  <IconoExcel />
                </Button>
              </Tooltip>
              <Tooltip title="Agregar">
                <Fab
                  color="success"
                  size="small"
                  onClick={(e) => {
                    (e.currentTarget as HTMLButtonElement).blur();
                    setEditState(null);
                    setModalAbrir(true);
                  }}
                >
                  <Add />
                </Fab>
              </Tooltip>
            </Box>

            <Paper>
              <DataGrid
                rows={mediciones}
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
          </div>

          {/* Alta - Modificaciones */}
          <MedicionForm
            open={modalAbrir}
            onClose={() => (setModalAbrir(false), setEditState(null))}
            editState={editState}
          />
          {/* Modal Eliminar */}
          <AlertDialog
            open={openDialog}
            onClose={handleDialogClose}
            mensaje="Eliminar"
          />
          {/* Detalle de Medición */}
          <MedicionDetalleDialog detalle={detalle} onClose={() => setDetalle(null)} />
        </>
      )}
      <Backdrop
        open={cargando}
        sx={{
          zIndex: (theme) => theme.zIndex.drawer + 1,
          flexDirection: "column",
          gap: 2,
          color: "#fff",
        }}
      >
        <LoaderBurbuja size={200} />
      </Backdrop>
    </>
  );
};
