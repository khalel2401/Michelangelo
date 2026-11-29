import { instance as axios } from "./rootS.js";

function mensajeDeError(error, porDefecto) {
    const data = error.response?.data;
    if (Array.isArray(data?.detalles) && data.detalles.length) {
        return data.detalles.map(({ campo, mensaje }) => `Error en ${campo}: ${mensaje}`).join('. ');
    }
    return data?.message || data?.mensaje || data?.error || porDefecto;
}

const normalizarEvento = (evento) =>
  evento
    ? { ...evento, fecha: evento.cotizacion?.fecha ?? evento.fecha ?? null }
    : evento;

const normalizarEventos = (eventos) =>
  Array.isArray(eventos) ? eventos.map(normalizarEvento) : eventos;


export async function getEventos() {
  try {
    const response = await axios.get('/eventos');
    const data = normalizarEventos(response.data?.data ?? response.data);
    return {
      success: true,
      data,
      message: response.data?.message || 'Eventos obtenidos',
    };
  } catch (error) {
    console.error('Error al obtener eventos: ', error);
    return {
      success: false,
      data: null,
      message: mensajeDeError(error, 'Error al obtener Eventos'),
    };
  }
}

export async function obtenerEventoPorId(id) {
  try {
    const response = await axios.get(`/eventos/${id}`);
    const data = normalizarEvento(response.data?.data ?? response.data);
    return {
      success: true,
      data,
      message: response.data?.message || 'Evento obtenido',
    };
  } catch (error) {
    console.error('Error al obtener evento: ', error);
    return {
      success: false,
      data: null,
      message: mensajeDeError(error, 'Error al obtener Evento'),
    };
  }
}

export async function crearEvento(eventoData) {
  try {
    const response = await axios.post('/eventos', eventoData);
    const data = normalizarEvento(response.data?.data ?? response.data);
    return {
      success: true,
      data,
      message: response.data?.message || 'Evento creado exitosamente',
    };
  } catch (error) {
    console.error('Error al crear el evento:', error);
    return {
      success: false,
      data: null,
      message: mensajeDeError(error, 'Error al crear Evento'),
    };
  }
}

export async function actualizarEvento(id, eventoData) {
  try {
    const response = await axios.put(`/eventos/${id}`, eventoData);
    const data = normalizarEvento(response.data?.data ?? response.data);
    return {
      success: true,
      data,
      message: response.data?.message || 'Evento actualizado exitosamente',
    };
  } catch (error) {
    console.error(`Error al actualizar el evento con ID ${id}:`, error);
    return {
      success: false,
      data: null,
      message: mensajeDeError(error, 'Error al actualizar Evento'),
    };
  }
}

export async function borrarEvento(id) {
  try {
    const response = await axios.delete(`/eventos/${id}`);
    const data = response.data?.data ?? response.data;
    return {
      success: true,
      data,
      message: response.data?.message || 'Evento eliminado exitosamente',
    };
  } catch (error) {
    console.error(`Error al eliminar el evento con ID ${id}:`, error);
    return {
      success: false,
      data: null,
      message: mensajeDeError(error, 'Error al eliminar Evento'),
    };
  }
}