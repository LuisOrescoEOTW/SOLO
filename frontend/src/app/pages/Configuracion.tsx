import { useDispatch, useSelector } from "react-redux";
import type { AppDispatch, RootState } from "../../redux/store";
import { Fab, Paper, Tooltip, useTheme } from "@mui/material";
import { DataGrid, type GridColDef } from "@mui/x-data-grid";
import { Add, Delete, Edit } from "@mui/icons-material";
import { useState } from "react";
import type { Iconfiguracion } from "../models/Itablas";
import { deletedFisico } from "../../redux/slices/thunks";
import { actionCreatorMap } from "../../redux/actionCreatorMap";
import { toast } from "react-toastify";
import { Leer } from "../hooks/Leer";
import AlertDialog from "../hooks/AlertDialog";
import { ConfiguracionForm } from "../components/ConfiguracionForm";

export const Configuracion = () => {
  //Leer
  const dispatch = useDispatch<AppDispatch>();
  const theme = useTheme();

  const configuraciones = useSelector(
    (state: RootState) => state.configuracion.configuracion,
  );

  // Columnas
  const columns: GridColDef[] = [
    { field: "nombre", headerName: "Nombre", flex: 1 },
    {
      field: "voltaje.valor",
      headerName: "Voltaje",
      flex: 0.6,
      renderCell: (params) => (
        <>{params.row?.voltaje?.valor ?? "Sin voltaje"}</>
      ),
    },
    {
      field: "ganancia.valor",
      headerName: "Ganancia",
      flex: 0.6,
      renderCell: (params) => (
        <>{params.row?.ganancia?.valor ?? "Sin ganancia"}</>
      ),
    },
    {
      field: "resistencia.nombre",
      headerName: "Resistencia",
      flex: 0.7,
      renderCell: (params) => (
        <>{params.row?.resistencia?.nombre ?? "Sin resistencia"}</>
      ),
    },
    {
      field: "calibracion",
      headerName: "Calibración",
      flex: 1,
      renderCell: (params) => (
        <>
          {params.row?.calibracion
            ? params.row.calibracion.tipo +
              " - " +
              params.row.calibracion.nombre +
              " - " +
              params.row.calibracion.valor
            : "Sin calibración"}
        </>
      ),
    },
    {
      field: "usuario.nombre",
      headerName: "Usuario",
      flex: 0.7,
      renderCell: (params) => (
        <>{params.row?.usuario?.nombre ?? "Sin usuario"}</>
      ),
    },
    { field: "ciclos", headerName: "Ciclos", flex: 0.5 },
    { field: "reloj", headerName: "Reloj", flex: 0.7 },
    { field: "repeticion", headerName: "Repetición", flex: 0.7 },
    { field: "frecuencia_inicial", headerName: "Inicial", flex: 0.5 },
    {
      field: "frecuencia_incremento",
      headerName: "Incremento",
      flex: 0.8,
    },
    { field: "frecuencia_puntos", headerName: "Puntos", flex: 0.5 },
    {
      field: "acciones",
      headerName: "Acciones",
      flex: 0.8,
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

  // Agregar - Modificar
  const [modalAbrir, setModalAbrir] = useState(false);
  const [editState, setEditState] = useState<Iconfiguracion | null>(null);

  //Borrar
  const [Id, setId] = useState<number | null>(null); // ID a eliminar o blanquear
  const [openDialog, setOpenDialog] = useState(false);
  const handleDialogClose = (confirmDelete: boolean) => {
    if (confirmDelete && Id !== null) {
      dispatch(deletedFisico("configuracion", actionCreatorMap, Id, true, true))
        .then(() => toast.error("Elemento eliminado"))
        .catch(() => toast.error("Error al eliminar el elemento"));
    }
    setId(null);
    setOpenDialog(false);
  };

  return (
    <>
      <Leer
        tabla="configuracion"
        conRelaciones={true}
        otrasTablas={[
          "voltaje",
          "ganancia",
          "resistencia",
          "calibracion",
          "usuario",
        ]}
      />
      {configuraciones && (
        <>
          <div>
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                marginBottom: "0.5%",
                paddingLeft: "1%",
                paddingRight: "1%",
                backgroundColor: theme.palette.primary.main,
                color: theme.palette.primary.contrastText,
                borderRadius: theme.shape.borderRadius,
              }}
            >
              <h2>Configuración</h2>
              <div style={{ textAlign: "end" }}>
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
              </div>
            </div>

            <Paper>
              <DataGrid
                rows={configuraciones}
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
          <ConfiguracionForm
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
        </>
      )}
    </>
  );
};
