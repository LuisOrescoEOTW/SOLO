import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  MenuItem,
  Select,
  TextField,
  useTheme,
  FormControl,
  InputLabel,
  FormHelperText,
} from "@mui/material";
import type {
  Icalibracion,
  Iconfiguracion,
  Iganancia,
  Iresistencia,
  Ivoltaje,
} from "../models/Itablas";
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
  editState: Iconfiguracion | null;
}

export const ConfiguracionForm = ({ open, onClose, editState }: Props) => {
  const theme = useTheme();
  const dispatch = useDispatch<AppDispatch>();
  const voltajes = useSelector(
    (state: RootState) => state.voltaje?.voltaje || [],
  );
  const ganancias = useSelector(
    (state: RootState) => state.ganancia?.ganancia || [],
  );
  const resistencias = useSelector(
    (state: RootState) => state.resistencia?.resistencia || [],
  );
  const calibraciones = useSelector(
    (state: RootState) => state.calibracion?.calibracion || [],
  );
  const user = useSelector((state: RootState) => state.auth.user);

  const inicialState = {
    voltaje_id: voltajes[0]?.id ?? 1,
    ganancia_id: ganancias[0]?.id ?? 1,
    resistencia_id: resistencias[0]?.id ?? 1,
    calibracion_id: calibraciones[0]?.id ?? 1,
    usuario_id: user?.id ?? 1,
    nombre: "",
    ciclos: 1,
    reloj: 1,
    repeticion: 1,
    frecuencia_inicial: 1,
    frecuencia_incremento: 1,
    frecuencia_puntos: 1,
  };

  const {
    control,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm<Iconfiguracion>({ defaultValues: inicialState as any });

  useEffect(() => {
    if (editState) {
      reset(editState);
    } else {
      reset(inicialState as any);
    }
  }, [editState, reset]);

  const onSubmit = (data: Iconfiguracion) => {
    delete data.voltaje;
    delete data.ganancia;
    delete data.resistencia;
    delete data.calibracion;
    delete data.usuario;
    if (editState) {
      dispatch(
        put(
          "configuracion",
          actionCreatorMap,
          data.id ?? 0,
          { ...data, usuario_id: user?.id ?? 1 },
          true,
          true,
        ),
      )
        .then(() => {
          toast.info("Elemento modificado");
          reset(inicialState as any);
          onClose();
        })
        .catch(() =>
          toast.error("Error al modificar el elemento. Posible duplicado"),
        );
    } else {
      dispatch(post("configuracion", actionCreatorMap, data, true, true))
        .then(() => {
          toast.success("Elemento agregado");
          reset(inicialState as any);
          onClose();
        })
        .catch(() =>
          toast.error("Error al agregar el elemento. Posible duplicado"),
        );
    }
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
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
        {editState ? "Editar Configuración" : "Nueva Configuración"}
      </DialogTitle>

      <DialogContent
        sx={{ display: "flex", flexDirection: "column", gap: 2, pt: 2, mt: 1 }}
      >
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

        {/* Voltaje */}
        <Controller
          name="voltaje_id"
          control={control}
          rules={{ required: "El voltaje es obligatorio" }}
          render={({ field }) => (
            <FormControl fullWidth margin="dense" error={!!errors.voltaje_id}>
              <InputLabel id="label-voltaje">Voltaje</InputLabel>
              <Select
                {...field}
                labelId="label-voltaje"
                label="Voltaje"
                value={field.value ?? ""}
                onChange={(e) => field.onChange(Number(e.target.value))}
              >
                {voltajes.map((voltaje: Ivoltaje) => (
                  <MenuItem key={voltaje.id} value={voltaje.id}>
                    {voltaje.valor}
                  </MenuItem>
                ))}
              </Select>
              {errors.voltaje_id && (
                <FormHelperText>
                  {errors.voltaje_id.message as string}
                </FormHelperText>
              )}
            </FormControl>
          )}
        />

        {/* Ganancia */}
        <Controller
          name="ganancia_id"
          control={control}
          rules={{ required: "Ganancia es obligatoria" }}
          render={({ field }) => (
            <FormControl fullWidth margin="dense" error={!!errors.ganancia_id}>
              <InputLabel id="label-ganancia">Ganancia</InputLabel>
              <Select
                {...field}
                labelId="label-ganancia"
                label="Ganancia"
                value={field.value ?? ""}
                onChange={(e) => field.onChange(Number(e.target.value))}
              >
                {ganancias.map((g: Iganancia) => (
                  <MenuItem key={g.id} value={g.id}>
                    {g.valor}
                  </MenuItem>
                ))}
              </Select>
              {errors.ganancia_id && (
                <FormHelperText>
                  {errors.ganancia_id.message as string}
                </FormHelperText>
              )}
            </FormControl>
          )}
        />

        {/* Resistencia */}
        <Controller
          name="resistencia_id"
          control={control}
          rules={{ required: "La resistencia es obligatoria" }}
          render={({ field }) => (
            <FormControl
              fullWidth
              margin="dense"
              error={!!errors.resistencia_id}
            >
              <InputLabel id="label-resistencia">Resistencia</InputLabel>
              <Select
                {...field}
                labelId="label-resistencia"
                label="Resistencia"
                value={field.value ?? ""}
                onChange={(e) => field.onChange(Number(e.target.value))}
              >
                {resistencias.map((r: Iresistencia) => (
                  <MenuItem key={r.id} value={r.id}>
                    {r.tipo} : {r.nombre} : {r.valor} Ohm
                  </MenuItem>
                ))}
              </Select>
              {errors.resistencia_id && (
                <FormHelperText>
                  {errors.resistencia_id.message as string}
                </FormHelperText>
              )}
            </FormControl>
          )}
        />
        {/* Calibración */}
        <Controller
          name="calibracion_id"
          control={control}
          rules={{ required: "La calibración es obligatoria" }}
          render={({ field }) => (
            <FormControl
              fullWidth
              margin="dense"
              error={!!errors.calibracion_id}
            >
              <InputLabel id="label-calibracion">Calibración</InputLabel>
              <Select
                {...field}
                labelId="label-calibracion"
                label="Calibración"
                value={field.value ?? ""}
                onChange={(e) => field.onChange(Number(e.target.value))}
              >
                {calibraciones.map((c: Icalibracion) => (
                  <MenuItem key={c.id} value={c.id}>
                    {c.tipo} : {c.nombre} : {c.valor}
                  </MenuItem>
                ))}
              </Select>
              {errors.calibracion_id && (
                <FormHelperText>
                  {errors.calibracion_id.message as string}
                </FormHelperText>
              )}
            </FormControl>
          )}
        />
        {/* Ciclos */}
        <Controller
          name="ciclos"
          control={control}
          rules={{ required: "El ciclo es obligatorio" }}
          render={({ field }) => (
            <TextField
              {...field}
              type="number"
              margin="dense"
              label="Ciclo"
              fullWidth
              error={!!errors.ciclos}
              helperText={errors.ciclos?.message}
            />
          )}
        />
        {/* Reloj */}
        <Controller
          name="reloj"
          control={control}
          rules={{ required: "El reloj es obligatorio" }}
          render={({ field }) => (
            <TextField
              {...field}
              type="number"
              margin="dense"
              label="Reloj"
              fullWidth
              error={!!errors.reloj}
              helperText={errors.reloj?.message}
            />
          )}
        />
        {/* Repetición */}
        <Controller
          name="repeticion"
          control={control}
          rules={{ required: "La repetición es obligatoria" }}
          render={({ field }) => (
            <TextField
              {...field}
              type="number"
              margin="dense"
              label="Repetición"
              fullWidth
              error={!!errors.repeticion}
              helperText={errors.repeticion?.message}
            />
          )}
        />

        {/* Frecuencia inicial */}
        <Controller
          name="frecuencia_inicial"
          control={control}
          rules={{ required: "La frecuencia inicial es obligatoria" }}
          render={({ field }) => (
            <TextField
              {...field}
              type="number"
              margin="dense"
              label="Frecuencia inicial"
              fullWidth
              error={!!errors.frecuencia_inicial}
              helperText={errors.frecuencia_inicial?.message}
            />
          )}
        />
        {/* Frecuencia incremento */}
        <Controller
          name="frecuencia_incremento"
          control={control}
          rules={{ required: "El incremento es obligatorio" }}
          render={({ field }) => (
            <TextField
              {...field}
              type="number"
              margin="dense"
              label="Incremento"
              fullWidth
              error={!!errors.frecuencia_incremento}
              helperText={errors.frecuencia_incremento?.message}
            />
          )}
        />
        {/* Frecuencia puntos */}
        <Controller
          name="frecuencia_puntos"
          control={control}
          rules={{ required: "La frecuencia puntos es obligatoria" }}
          render={({ field }) => (
            <TextField
              {...field}
              type="number"
              margin="dense"
              label="Frecuencia puntos"
              fullWidth
              error={!!errors.frecuencia_puntos}
              helperText={errors.frecuencia_puntos?.message}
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
