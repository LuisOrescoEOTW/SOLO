import { Api } from "../../api/api";
import type {
  IguanacoMedirMetodo,
  IguanacoPreparar,
} from "../../app/models/Itablas";
import type { AppDispatch } from "../store";

//Get All
// export const get = (tabla: any, actionCreatorMap: any) => {
export const getAll = (tabla: any, actionCreatorMap: any) => {
  return async (dispatch: AppDispatch) => {
    try {
      const { data } = await Api.get(`/${tabla}/`);
      const actionCreator = actionCreatorMap[tabla];
      if (actionCreator) {
        dispatch(actionCreator({ [tabla]: data }));
      } else {
        console.error(`No actionCreator encontrado en tabla: ${tabla}`);
      }
    } catch (error) {
      console.error("Error en getAll:", error);
    }
  };
};

//Get All con relaciones
// export const getRelaciones = (tabla: any, actionCreatorMap: any) => {
export const getAllRelaciones = (tabla: any, actionCreatorMap: any) => {
  return async (dispatch: AppDispatch) => {
    try {
      const { data } = await Api.get(`/${tabla}/relaciones/`);
      const actionCreator = actionCreatorMap[tabla];
      if (actionCreator) {
        dispatch(actionCreator({ [tabla]: data }));
      } else {
        console.error(`No actionCreator encontrado en tabla: ${tabla}`);
      }
    } catch (error) {
      console.error("Error en getAllRelaciones:", error);
    }
  };
};

//Get Tabla - Campo - Valor
// export const getSiExiste = (
export const getByCampoValor = (
  tabla: any,
  actionCreatorMap: any,
  campo: any,
  valor: any,
) => {
  return async (dispatch: AppDispatch) => {
    try {
      const { data } = await Api.get(`/${tabla}/${campo}/${valor}/campo/`);
      const actionCreator = actionCreatorMap[tabla];
      if (actionCreator) {
        dispatch(actionCreator({ [tabla]: data }));
      } else {
        console.error(`No actionCreator encontrado en tabla: ${tabla}`);
      }
    } catch (error) {
      console.error("Error en getByCampoValor:", error);
    }
  };
};

//Get Tabla - Rango de fechas con relaciones
export const getByFechaRelaciones = (
  tabla: any,
  actionCreatorMap: any,
  desde: string,
  hasta: string,
) => {
  return async (dispatch: AppDispatch) => {
    try {
      const { data } = await Api.get(
        `/${tabla}/fecha/${desde}/${hasta}/relaciones/`,
      );
      const actionCreator = actionCreatorMap[tabla];
      if (actionCreator) {
        dispatch(actionCreator({ [tabla]: data }));
      } else {
        console.error(`No actionCreator encontrado en tabla: ${tabla}`);
      }
    } catch (error) {
      console.error("Error en getByFechaRelaciones:", error);
    }
  };
};

//Get Tabla - Campo - Valor con relaciones
export const getByCampoValorRelaciones = (
  tabla: any,
  actionCreatorMap: any,
  campo: any,
  valor: any,
) => {
  return async (dispatch: AppDispatch) => {
    try {
      const { data } = await Api.get(
        `/${tabla}/${campo}/${valor}/campo/relaciones/`,
      );
      const actionCreator = actionCreatorMap[tabla];
      if (actionCreator) {
        dispatch(actionCreator({ [tabla]: data }));
      } else {
        console.error(`No actionCreator encontrado en tabla: ${tabla}`);
      }
    } catch (error) {
      console.error("Error en getByCampoValorRelaciones:", error);
    }
  };
};

//Insertar Nuevo
// nombre de la tabla, actionCreatorMap, dato a enviar, hacer get, get con relaciones o no
export const post = (
  tabla: any,
  actionCreatorMap: any,
  data: any,
  hacerget: boolean,
  relaciones: boolean,
) => {
  return async (dispatch: AppDispatch) => {
    const response = await Api.post(`/${tabla}/`, data);
    if (hacerget) {
      if (relaciones) {
        await dispatch(getAllRelaciones(tabla, actionCreatorMap));
      } else {
        await dispatch(getAll(tabla, actionCreatorMap));
      }
    }
    return response.data;
  };
};

//Insertar Varios Nuevo
// nombre de la tabla, actionCreatorMap, dato a enviar, hacer get, get con relaciones o no
export const multipost = (
  tabla: any,
  actionCreatorMap: any,
  data: any,
  hacerget: boolean,
  relaciones: boolean,
) => {
  return async (dispatch: AppDispatch) => {
    const response = await Api.post(`/${tabla}/masivo/`, data);
    if (hacerget) {
      if (relaciones) {
        await dispatch(getAllRelaciones(tabla, actionCreatorMap));
      } else {
        await dispatch(getAll(tabla, actionCreatorMap));
      }
    }
    return response.data;
  };
};

//Modificar
export const put = (
  tabla: any,
  actionCreatorMap: any,
  id: number,
  data: any,
  hacerget: boolean,
  relaciones: boolean,
) => {
  return async (dispatch: AppDispatch) => {
    const response = await Api.put(`/${tabla}/${id}/`, data);
    if (hacerget) {
      if (relaciones) {
        await dispatch(getAllRelaciones(tabla, actionCreatorMap));
      } else {
        await dispatch(getAll(tabla, actionCreatorMap));
      }
    }
    return response.data;
  };
};

//Modificar con PK Compuesto
export const putCompuesto = (
  tabla: any,
  actionCreatorMap: any,
  pk1: number,
  pk2: number,
  data: any,
  hacerget: boolean,
  relaciones: boolean,
) => {
  return async (dispatch: AppDispatch) => {
    const response = await Api.put(`/${tabla}/${pk1}/${pk2}/`, data);
    if (hacerget) {
      if (relaciones) {
        await dispatch(getAllRelaciones(tabla, actionCreatorMap));
      } else {
        await dispatch(getAll(tabla, actionCreatorMap));
      }
    }
    return response.data;
  };
};

//Eliminar Lógico
export const deleted = (
  tabla: any,
  actionCreatorMap: any,
  id: number,
  hacerget: boolean,
  relaciones: boolean,
) => {
  return async (dispatch: AppDispatch) => {
    try {
      await Api.delete(`/${tabla}/${id}/`);
      if (hacerget) {
        if (relaciones) {
          await dispatch(getAllRelaciones(tabla, actionCreatorMap));
        } else {
          await dispatch(getAll(tabla, actionCreatorMap));
        }
      }
    } catch (error) {
      console.error("Error en delete:", error);
    }
  };
};

//Eliminar Lógico Compuesto
export const deletedCompuesto = (
  tabla: any,
  actionCreatorMap: any,
  pk1: number,
  pk2: number,
  hacerget: boolean,
  relaciones: boolean,
) => {
  return async (dispatch: AppDispatch) => {
    try {
      await Api.delete(`/${tabla}/${pk1}/${pk2}/`);
      if (hacerget) {
        if (relaciones) {
          await dispatch(getAllRelaciones(tabla, actionCreatorMap));
        } else {
          await dispatch(getAll(tabla, actionCreatorMap));
        }
      }
    } catch (error) {
      console.error("Error en delete:", error);
    }
  };
};

//Eliminar Fisico
export const deletedFisico = (
  tabla: any,
  actionCreatorMap: any,
  id: number,
  hacerget: boolean,
  relaciones: boolean,
) => {
  return async (dispatch: AppDispatch) => {
    await Api.delete(`/${tabla}/${id}/fisico/`);
    if (hacerget) {
      if (relaciones) {
        await dispatch(getAllRelaciones(tabla, actionCreatorMap));
      } else {
        await dispatch(getAll(tabla, actionCreatorMap));
      }
    }
  };
};

//Eliminar Fisico Compuesto
export const deletedFisicoCompuesto = (
  tabla: any,
  actionCreatorMap: any,
  pk1: number,
  pk2: number,
  hacerget: boolean,
  relaciones: boolean,
) => {
  return async (dispatch: AppDispatch) => {
    await Api.delete(`/${tabla}/${pk1}/${pk2}/fisico/`);
    if (hacerget) {
      if (relaciones) {
        await dispatch(getAllRelaciones(tabla, actionCreatorMap));
      } else {
        await dispatch(getAll(tabla, actionCreatorMap));
      }
    }
  };
};

//Vaciar
export const vaciar = (tabla: any, actionCreatorMap: any) => {
  return async (dispatch: AppDispatch) => {
    try {
      const actionCreator = actionCreatorMap[tabla];
      if (actionCreator) {
        dispatch(actionCreator({ [tabla]: [] }));
      } else {
        console.error(`No action creator found for tabla: ${tabla}`);
      }
    } catch (error) {
      console.error("Error en vaciar:", error);
    }
  };
};

// -------------- Guanaco --------------
// PREPARAR
export const postGuanacoPreparar = (data: IguanacoPreparar) => {
  return async () => {
    try {
      const response = await Api.post(`/guanaco/preparar/`, data);
      return response.data;
    } catch (error) {
      console.error("Error en Post Guanaco Preparar:", error);
      throw error;
    }
  };
};

// MEDIR: el backend responde en streaming, una línea JSON por canal.
// onLinea se llama apenas llega cada canal, no espera a que termine todo.
export const postGuanacoMedirMetodo = (
  data: IguanacoMedirMetodo,
  onLinea: (linea: any) => void,
) => {
  return async () => {
    let procesado = 0; // hasta dónde ya leímos del texto acumulado
    let resto = ""; // línea incompleta que quedó a mitad de camino
    try {
      await Api.post(`/guanaco/medir-metodo/`, data, {
        onDownloadProgress: (e: any) => {
          const texto: string = e.event.target.responseText;
          const nuevo = resto + texto.slice(procesado);
          procesado = texto.length;
          const lineas = nuevo.split("\n");
          resto = lineas.pop() ?? ""; // la última puede venir cortada
          lineas
            .filter((l) => l.trim())
            .forEach((l) => onLinea(JSON.parse(l)));
        },
      });
    } catch (error) {
      console.error("Error en Post Guanaco Medir por Método:", error);
      throw error;
    }
  };
};

// PAUSAR
export const postGuanacoPausar = () => {
  return async () => {
    const response = await Api.post(`/guanaco/pausar/`);
    return response.data;
  };
};

// REANUDAR
export const postGuanacoReanudar = () => {
  return async () => {
    const response = await Api.post(`/guanaco/reanudar/`);
    return response.data;
  };
};

// DETENER
export const postGuanacoDetener = () => {
  return async () => {
    const response = await Api.post(`/guanaco/detener/`);
    return response.data;
  };
};
