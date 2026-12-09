import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControl,
  FormHelperText,
  InputLabel,
  MenuItem,
  Select,
  TextField,
  useTheme,
} from "@mui/material";
import type { Ipin_gpio } from "../models/Itablas";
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
  editState: Ipin_gpio | null;
}

export const Pin_GpioForm = ({ open, onClose, editState }: Props) => {
  const theme = useTheme();
  //Leer
  const dispatch = useDispatch<AppDispatch>();
  const placas = useSelector((state: RootState) => state.placa?.placa || []);

  // Hook useForm
  const inicialState = {
    placa_id: placas[0]?.id ?? 1,
    pin_placa: 1,
    pin_rb: 1,
    gpio_rb: 1,
  };

  const {
    control,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm<Ipin_gpio>({ defaultValues: inicialState });

  // Resetear el formulario con los valores de editState cuando cambia
  useEffect(() => {
    if (editState) {
      reset(editState); // Resetea los valores del formulario con los de editState
    } else {
      reset(inicialState);
    }
  }, [editState, reset]);

  // Guardar (Agregar/Editar)
  const onSubmit = (data: Ipin_gpio) => {
    delete data.placa;
    if (editState) {
      dispatch(
        put("pin_gpio", actionCreatorMap, data.id ?? 0, data, true, true),
      )
        .then(() => {
          toast.info("Elemento modificado");
          reset(inicialState);
          onClose();
        })
        .catch(() =>
          toast.error("Error al modificar el elemento. Posible duplicado"),
        );
    } else {
      dispatch(post("pin_gpio", actionCreatorMap, data, true, true))
        .then(() => {
          toast.success("Elemento agregado");
          reset(inicialState);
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
        {editState ? "Editar Pin Gpio" : "Nuevo Pin Gpio"}
      </DialogTitle>

      <DialogContent>
        {/* Placa */}
        <Controller
          name="placa_id"
          control={control}
          rules={{ required: "La placa es obligatoria" }}
          render={({ field }) => (
            <FormControl
              fullWidth
              margin="dense"
              error={!!errors.placa_id}
              sx={{ mt: 2 }}
            >
              <InputLabel id="label-placa">Placa</InputLabel>
              <Select
                {...field}
                labelId="label-placa"
                label="Placa"
                value={field.value ?? ""}
                onChange={(e) => field.onChange(Number(e.target.value))}
              >
                {placas.map((placa) => (
                  <MenuItem key={placa.id} value={placa.id}>
                    {placa.nombre}
                  </MenuItem>
                ))}
              </Select>
              {errors.placa_id && (
                <FormHelperText>{errors.placa_id.message}</FormHelperText>
              )}
            </FormControl>
          )}
        />
        {/* Pin Placa */}
        <Controller
          name="pin_placa"
          control={control}
          rules={{ required: "El pin Placa es obligatorio" }}
          render={({ field }) => (
            <TextField
              {...field}
              autoFocus
              type="number"
              margin="dense"
              label="Pin Placa"
              fullWidth
              error={!!errors.pin_placa}
              helperText={errors.pin_placa?.message}
            />
          )}
        />
        {/* Pin RB */}
        <Controller
          name="pin_rb"
          control={control}
          rules={{ required: "El pin RB es obligatorio" }}
          render={({ field }) => (
            <TextField
              {...field}
              autoFocus
              type="number"
              margin="dense"
              label="Pin RB"
              fullWidth
              error={!!errors.pin_rb}
              helperText={errors.pin_rb?.message}
            />
          )}
        />
        {/* Gpio RB */}
        <Controller
          name="gpio_rb"
          control={control}
          rules={{ required: "El gpio RB es obligatorio" }}
          render={({ field }) => (
            <TextField
              {...field}
              autoFocus
              type="number"
              margin="dense"
              label="Gpio RB"
              fullWidth
              error={!!errors.gpio_rb}
              helperText={errors.gpio_rb?.message}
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
