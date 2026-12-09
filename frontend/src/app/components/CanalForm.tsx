import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControl,
  FormControlLabel,
  FormHelperText,
  InputLabel,
  MenuItem,
  Select,
  Switch,
  TextField,
  useTheme,
} from "@mui/material";
import type { Icanal, Imetodo } from "../models/Itablas";
import { useDispatch, useSelector } from "react-redux";
import type { AppDispatch, RootState } from "../../redux/store";
import { Controller, useForm } from "react-hook-form";
import { useEffect } from "react";
import { post, put } from "../../redux/slices/thunks";
import { actionCreatorMap } from "../../redux/actionCreatorMap";
import { toast } from "react-toastify";

interface Props {
  open: boolean;
  onClose: () => void;
  editState: Icanal | null;
}

export const CanalForm = ({ open, onClose, editState }: Props) => {
  const theme = useTheme();
  //Leer
  const dispatch = useDispatch<AppDispatch>();
  const metodos = useSelector((state: RootState) => state.metodo?.metodo || []);

  // Hook useForm
  const inicialState = {
    metodo_id: metodos[0]?.id ?? 1,
    nombre: "",
    inyeccion: 1,
    medicion: 1,
  };

  const {
    control,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm<Icanal>({ defaultValues: inicialState });

  // Resetear el formulario con los valores de editState cuando cambia
  useEffect(() => {
    if (editState) {
      reset(editState); // Resetea los valores del formulario con los de editState
    } else {
      reset(inicialState);
    }
  }, [editState, reset]);

  // Guardar (Agregar/Editar)
  const onSubmit = (data: Icanal) => {
    delete data.metodo;
    if (editState) {
      dispatch(put("canal", actionCreatorMap, data.id ?? 0, data, true, true))
        .then(() => {
          toast.info("Elemento modificado");
          reset(inicialState);
          onClose();
        })
        .catch(() =>
          toast.error("Error al modificar el elemento. Posible duplicado"),
        );
    } else {
      dispatch(post("canal", actionCreatorMap, data, true, true))
        .then(() => {
          toast.success("Elemento agregado");
          // reset(inicialState);
          onClose();
        })
        .catch(() =>
          toast.error("Error al agregar el elemento. Posible duplicado"),
        );
    }
  };

  return (
    <Dialog open={open} onClose={onClose}>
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
        {editState ? "Editar Canal" : "Nuevo Canal"}
      </DialogTitle>

      <DialogContent>
        {/* Metodo */}
        <Controller
          name="metodo_id"
          control={control}
          rules={{ required: "El método es obligatorio" }}
          render={({ field }) => (
            <FormControl
              fullWidth
              margin="dense"
              error={!!errors.metodo_id}
              sx={{ mt: 2 }}
            >
              <InputLabel id="label-metodo">Método</InputLabel>
              <Select
                {...field}
                labelId="label-metodo"
                label="Método"
                value={field.value ?? ""}
                onChange={(e) => field.onChange(Number(e.target.value))}
              >
                {metodos.map((metodo) => (
                  <MenuItem key={metodo.id} value={metodo.id}>
                    {metodo.nombre}
                  </MenuItem>
                ))}
              </Select>
              {errors.metodo_id && (
                <FormHelperText>{errors.metodo_id.message}</FormHelperText>
              )}
            </FormControl>
          )}
        />
        {/* Nombre */}
        <Controller
          name="nombre"
          control={control}
          rules={{ required: "El nombre es obligatorio" }}
          render={({ field }) => (
            <TextField
              {...field}
              autoFocus
              margin="dense"
              label="Nombre"
              fullWidth
              error={!!errors.nombre}
              helperText={errors.nombre?.message}
            />
          )}
        />
        {/* Inyeccion */}
        <Controller
          name="inyeccion"
          control={control}
          rules={{ required: "La inyección es obligatoria" }}
          render={({ field }) => (
            <TextField
              {...field}
              autoFocus
              type="number"
              margin="dense"
              label="Inyección"
              fullWidth
              error={!!errors.inyeccion}
              helperText={errors.inyeccion?.message}
            />
          )}
        />
        {/* Medicion */}
        <Controller
          name="medicion"
          control={control}
          rules={{ required: "La medición es obligatoria" }}
          render={({ field }) => (
            <TextField
              {...field}
              autoFocus
              type="number"
              margin="dense"
              label="Medición"
              fullWidth
              error={!!errors.medicion}
              helperText={errors.medicion?.message}
            />
          )}
        />
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose} variant="contained" color="error">
          Cancelar
        </Button>
        <Button
          onClick={handleSubmit(onSubmit)}
          variant="contained"
          color="success"
        >
          {editState ? "Guardar" : "Agregar"}
        </Button>
      </DialogActions>
    </Dialog>
  );
};
