import { useEffect, useState } from "react";
import Alert from "@mui/material/Alert";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Chip from "@mui/material/Chip";
import Collapse from "@mui/material/Collapse";
import Dialog from "@mui/material/Dialog";
import DialogActions from "@mui/material/DialogActions";
import DialogContent from "@mui/material/DialogContent";
import DialogTitle from "@mui/material/DialogTitle";
import IconButton from "@mui/material/IconButton";
import MenuItem from "@mui/material/MenuItem";
import Paper from "@mui/material/Paper";
import Table from "@mui/material/Table";
import TableBody from "@mui/material/TableBody";
import TableCell from "@mui/material/TableCell";
import TableContainer from "@mui/material/TableContainer";
import TableHead from "@mui/material/TableHead";
import TableRow from "@mui/material/TableRow";
import Tab from "@mui/material/Tab";
import Tabs from "@mui/material/Tabs";
import TextField from "@mui/material/TextField";
import SearchIcon from "@mui/icons-material/Search";
import Typography from "@mui/material/Typography";
import {
  actualizarPersonal,
  crearPersonal,
  eliminarPersonal,
  getPersonales,
} from "../Services/PersonalS.js";
import {
  getContrataciones,
  getEventosParaAsignacion,
} from "../Services/contratacionS.js";
import ContratacionesManager from "./ContratacionesManager.jsx";

const personaVacia = {
  nombre: "",
  apellido: "",
  telefono: "",
  calificacion: "0",
};

const campoNumero = {
  type: "number",
  inputProps: { min: 0, max: 5, step: 1 },
};

const fechaActualLocal = () => {
  const fecha = new Date();
  const anio = fecha.getFullYear();
  const mes = String(fecha.getMonth() + 1).padStart(2, "0");
  const dia = String(fecha.getDate()).padStart(2, "0");
  return `${anio}-${mes}-${dia}`;
};

const obtenerDiaEvento = (evento) => String(evento?.fecha ?? "").slice(0, 10);

const eventoYaSucedio = (evento) => {
  const diaEvento = obtenerDiaEvento(evento);
  return Boolean(diaEvento) && diaEvento < fechaActualLocal();
};

const obtenerEventoDeAsignacion = (asignacion, eventos) =>
  asignacion.evento ||
  eventos.find(
    (evento) =>
      String(evento.id) ===
      String(asignacion.id_evento ?? asignacion.evento?.id),
  );

const formatearFecha = (fecha) => {
  if (!fecha) return "—";
  const fechaLocal = new Date(`${String(fecha).slice(0, 10)}T00:00:00`);
  return Number.isNaN(fechaLocal.getTime())
    ? fecha
    : new Intl.DateTimeFormat("es-CL", { dateStyle: "medium" }).format(fechaLocal);
};

export default function PersonalManager() {
  const [personas, setPersonas] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState(null);
  const [errorFormulario, setErrorFormulario] = useState(null);
  const [erroresCampos, setErroresCampos] = useState({});
  const [personaEditandoId, setPersonaEditandoId] = useState(null);
  const [formulario, setFormulario] = useState(personaVacia);
  const [mostrarAlta, setMostrarAlta] = useState(false);
  const [guardando, setGuardando] = useState(false);
  const [eliminandoId, setEliminandoId] = useState(null);
  const [pestana, setPestana] = useState(0);
  const [busquedaPersonal, setBusquedaPersonal] = useState("");
  const [mostrarFiltros, setMostrarFiltros] = useState(false);
  const [filtroAsignacion, setFiltroAsignacion] = useState("todos");
  const [eventos, setEventos] = useState([]);
  const [asignaciones, setAsignaciones] = useState([]);
  const [cargandoAsignaciones, setCargandoAsignaciones] = useState(true);
  const [errorAsignaciones, setErrorAsignaciones] = useState(null);
  const [personaHistorial, setPersonaHistorial] = useState(null);
  const [personaEventosAsignados, setPersonaEventosAsignados] = useState(null);

  useEffect(() => {
    cargarPersonal();
    cargarAsignaciones();
  }, []);

  const cargarPersonal = async () => {
    setCargando(true);
    setError(null);

    try {
      const resultado = await getPersonales();
      if (!resultado.success) {
        throw new Error(resultado.message);
      }
      setPersonas(Array.isArray(resultado.data) ? resultado.data : []);
    } catch (err) {
      setError(err.message || "No se pudo cargar el personal");
    } finally {
      setCargando(false);
    }
  };

  const cargarAsignaciones = async () => {
    setCargandoAsignaciones(true);
    setErrorAsignaciones(null);

    const [resultadoAsignaciones, resultadoEventos] = await Promise.all([
      getContrataciones(),
      getEventosParaAsignacion(),
    ]);

    if (!resultadoAsignaciones.success || !resultadoEventos.success) {
      setErrorAsignaciones(
        resultadoAsignaciones.message ||
          resultadoEventos.message ||
          "No se pudieron cargar las asignaciones",
      );
    } else {
      setAsignaciones(Array.isArray(resultadoAsignaciones.data) ? resultadoAsignaciones.data : []);
      setEventos(Array.isArray(resultadoEventos.data) ? resultadoEventos.data : []);
    }
    setCargandoAsignaciones(false);
  };

  const cambiarCampo = (event) => {
    const { name, value } = event.target;
    setFormulario((actual) => ({ ...actual, [name]: value }));
    setErroresCampos((actuales) => {
      const { [name]: _errorCampo, ...restantes } = actuales;
      return restantes;
    });
    setErrorFormulario(null);
  };

  const iniciarEdicion = (persona) => {
    setFormulario({
      nombre: persona.nombre ?? "",
      apellido: persona.apellido ?? "",
      telefono: persona.telefono ?? "",
      calificacion: String(persona.calificacion ?? 0),
    });
    setPersonaEditandoId(persona.id);
    setErrorFormulario(null);
    setErroresCampos({});
    setMostrarAlta(false);
  };

  const cancelarEdicion = () => {
    setPersonaEditandoId(null);
    setFormulario(personaVacia);
    setErrorFormulario(null);
    setErroresCampos({});
  };

  const iniciarAlta = () => {
    cancelarEdicion();
    setMostrarAlta(true);
  };

  const cancelarAlta = () => {
    setMostrarAlta(false);
    setFormulario(personaVacia);
    setErrorFormulario(null);
  };

  const guardarPersona = async (event) => {
    event.preventDefault();
    setGuardando(true);
    setErrorFormulario(null);
    setErroresCampos({});

    const datos = {
      nombre: formulario.nombre.trim(),
      apellido: formulario.apellido.trim(),
      calificacion: Number(formulario.calificacion),
      ...(formulario.telefono.trim() ? { telefono: formulario.telefono.trim() } : {}),
    };

    try {
      const resultado = personaEditandoId
        ? await actualizarPersonal(personaEditandoId, datos)
        : await crearPersonal(datos);

      if (!resultado.success) {
        if (Object.keys(resultado.fieldErrors ?? {}).length > 0) {
          setErroresCampos(resultado.fieldErrors);
        } else {
          setErrorFormulario(resultado.message || "No se pudo guardar el personal");
        }
        return;
      }

      if (personaEditandoId) {
        setPersonas((actuales) =>
          actuales.map((persona) =>
            persona.id === personaEditandoId ? resultado.data : persona,
          ),
        );
        cancelarEdicion();
      } else {
        setPersonas((actuales) => [...actuales, resultado.data]);
        cancelarAlta();
      }
    } catch (err) {
      setErrorFormulario(err.message || "No se pudo guardar el personal");
    } finally {
      setGuardando(false);
    }
  };

  const borrarPersona = async (persona) => {
    if (!window.confirm(`¿Seguro que quieres eliminar a ${persona.nombre} ${persona.apellido}?`)) {
      return;
    }

    setEliminandoId(persona.id);
    const resultado = await eliminarPersonal(persona.id);
    if (resultado.success) {
      setPersonas((actuales) => actuales.filter((item) => item.id !== persona.id));
      if (personaEditandoId === persona.id) {
        cancelarEdicion();
      }
    } else {
      setError(resultado.message || "No se pudo eliminar el personal");
    }
    setEliminandoId(null);
  };

  const asignacionesActivas = asignaciones.filter(
    (item) => !eventoYaSucedio(obtenerEventoDeAsignacion(item, eventos)),
  );

  const campo = (name, label, required = true, extra = {}) => (
    <TextField
      label={label}
      name={name}
      value={formulario[name]}
      onChange={cambiarCampo}
      required={required}
      size="small"
      fullWidth
      error={Boolean(erroresCampos[name])}
      helperText={erroresCampos[name]}
      {...extra}
    />
  );

  const personasFiltradas = personas.filter((persona) => {
    const coincideNombre = (persona.nombre ?? "")
      .toLocaleLowerCase("es")
      .includes(busquedaPersonal.trim().toLocaleLowerCase("es"));
    const estaAsignado = asignacionesActivas.some(
      (item) => String(item.id_personal ?? item.personal?.id) === String(persona.id),
    );
    const coincideAsignacion =
      cargandoAsignaciones ||
      Boolean(errorAsignaciones) ||
      filtroAsignacion === "todos" ||
      (filtroAsignacion === "asignados" && estaAsignado) ||
      (filtroAsignacion === "sin-asignar" && !estaAsignado);

    return coincideNombre && coincideAsignacion;
  });

  const asignacionesFinalizadas = personaHistorial
    ? asignaciones
        .filter(
          (item) =>
            String(item.id_personal ?? item.personal?.id) === String(personaHistorial.id),
        )
        .map((item) => ({
          id: item.id,
          evento: obtenerEventoDeAsignacion(item, eventos),
        }))
        .filter(({ evento }) => eventoYaSucedio(evento))
    : [];

  const eventosParticipados = personaEventosAsignados
    ? asignacionesActivas
        .filter(
          (item) =>
            String(item.id_personal ?? item.personal?.id) ===
            String(personaEventosAsignados.id),
        )
        .map((item) => ({
          id: item.id,
          evento: obtenerEventoDeAsignacion(item, eventos),
        }))
    : [];

  const formularioPersona = (modo) => (
    <Box component="form" noValidate onSubmit={guardarPersona} sx={{ display: "grid", gap: 1.5 }}>
      <Typography variant="h6" component="h3">
        {modo === "editar" ? "Editar personal" : "Agregar personal"}
      </Typography>
      {errorFormulario && <Alert severity="error">{errorFormulario}</Alert>}
      <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", sm: "repeat(2, 1fr)" }, gap: 1.5 }}>
        {campo("nombre", "Nombre")}
        {campo("apellido", "Apellido")}
        {campo("telefono", "Teléfono", false, { inputProps: { maxLength: 16 } })}
        {campo("calificacion", "Calificación (0 a 5)[TEMPORAL]", true, campoNumero)}
      </Box>
      <Box sx={{ display: "flex", gap: 1 }}>
        <Button type="submit" variant="contained" disabled={guardando}>
          {guardando ? "Guardando..." : "Guardar"}
        </Button>
        <Button type="button" onClick={modo === "editar" ? cancelarEdicion : cancelarAlta} disabled={guardando}>
          Cancelar
        </Button>
      </Box>
    </Box>
  );

  return (
    <Box sx={{ width: "100%", py: 2 }}>
      <Box sx={{ display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: 2, mb: 2 }}>
        <Box>
          <Typography variant="h4" component="h2">Personal</Typography>
          <Typography color="text.secondary">Administra el equipo y sus eventos asignados.</Typography>
        </Box>
        {pestana === 0 && !mostrarAlta && personaEditandoId === null && (
          <Button variant="contained" onClick={iniciarAlta}>Agregar personal</Button>
        )}
      </Box>

      <Tabs
        value={pestana}
        onChange={(_event, valor) => setPestana(valor)}
        aria-label="Administración de personal y asignaciones"
        sx={{ mb: 2, borderBottom: 1, borderColor: "divider" }}
      >
        <Tab label="Personal" />
        <Tab label="Asignaciones a eventos" />
      </Tabs>

      {pestana === 0 && (
        <>
          {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
          {mostrarAlta && (
            <Paper variant="outlined" sx={{ p: 2.5, mb: 2, borderRadius: 2 }}>
              {formularioPersona("crear")}
            </Paper>
          )}

          {cargando ? (
            <Typography role="status">Cargando personal...</Typography>
          ) : !error && personas.length === 0 ? (
            <Paper variant="outlined" sx={{ p: 4, textAlign: "center", borderRadius: 2 }}>
              <Typography>No hay personal registrado todavía.</Typography>
            </Paper>
          ) : !error && (
            <Box sx={{ display: "grid", gap: 1.5 }}>
              <Paper
                variant="outlined"
                sx={{ px: 1.5, py: 0.5, borderRadius: 2 }}
              >
                <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                  <Typography variant="body2" color="text.secondary">
                    Filtro: {personasFiltradas.length} de {personas.length} personas
                  </Typography>
                  <IconButton
                    aria-label={mostrarFiltros ? "Ocultar filtros de personal" : "Mostrar filtros de personal"}
                    aria-expanded={mostrarFiltros}
                    onClick={() => setMostrarFiltros((actual) => !actual)}
                    color={mostrarFiltros || busquedaPersonal || filtroAsignacion !== "todos" ? "primary" : "default"}
                  >
                    <SearchIcon />
                  </IconButton>
                </Box>
                <Collapse in={mostrarFiltros}>
                  <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", sm: "repeat(2, minmax(0, 1fr))" }, gap: 1.5, pb: 1.5 }}>
                    <TextField
                      label="Buscar por nombre"
                      value={busquedaPersonal}
                      onChange={(event) => setBusquedaPersonal(event.target.value)}
                      size="small"
                      fullWidth
                    />
                    <TextField
                      select
                      label="Asignación a evento"
                      value={filtroAsignacion}
                      onChange={(event) => setFiltroAsignacion(event.target.value)}
                      size="small"
                      fullWidth
                      disabled={cargandoAsignaciones || Boolean(errorAsignaciones)}
                    >
                      <MenuItem value="todos">Todos</MenuItem>
                      <MenuItem value="asignados">Asignados a un evento</MenuItem>
                      <MenuItem value="sin-asignar">Sin asignación</MenuItem>
                    </TextField>
                  </Box>
                </Collapse>
              </Paper>
              {personasFiltradas.length === 0 ? (
                <Paper variant="outlined" sx={{ p: 3, textAlign: "center", borderRadius: 2 }}>
                  <Typography>No hay personal que coincida con los filtros.</Typography>
                </Paper>
              ) : (
                <TableContainer component={Paper} variant="outlined" sx={{ borderRadius: 2, overflowX: "auto" }}>
                  <Table aria-label="Tabla de personal">
                    <TableHead>
                      <TableRow>
                        <TableCell><strong>Nombre</strong></TableCell>
                        <TableCell><strong>Apellido</strong></TableCell>
                        <TableCell><strong>Teléfono</strong></TableCell>
                        <TableCell align="center"><strong>Calificación</strong></TableCell>
                        <TableCell><strong>Evento asignado</strong></TableCell>
                        <TableCell align="right"><strong>Acciones</strong></TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {personasFiltradas.map((persona) => {
                        const editando = personaEditandoId === persona.id;
                        const asignacionesPersona = asignacionesActivas.filter(
                          (item) =>
                            String(item.id_personal ?? item.personal?.id) === String(persona.id),
                        );
                        const tieneHistorial = asignaciones.some(
                          (item) =>
                            String(item.id_personal ?? item.personal?.id) === String(persona.id) &&
                            eventoYaSucedio(obtenerEventoDeAsignacion(item, eventos)),
                        );
                        return (
                          <TableRow key={persona.id} hover>
                            {editando ? (
                              <TableCell colSpan={6}>
                                {formularioPersona("editar")}
                              </TableCell>
                            ) : (
                              <>
                                <TableCell>{persona.nombre}</TableCell>
                                <TableCell>{persona.apellido}</TableCell>
                                <TableCell>{persona.telefono || "—"}</TableCell>
                                <TableCell align="center">{persona.calificacion ?? "—"}</TableCell>
                                <TableCell>
                                  {cargandoAsignaciones
                                    ? "Cargando asignaciones..."
                                    : errorAsignaciones
                                      ? "No disponible"
                                      : asignacionesPersona.length === 0
                                        ? (
                                          <Chip
                                            label="Sin asignación"
                                            color="default"
                                            size="small"
                                          />
                                        )
                                        : (
                                          <Button
                                            size="small"
                                            variant="outlined"
                                            color="success"
                                            aria-label={`Ver eventos de ${persona.nombre} ${persona.apellido}`}
                                            onClick={() => setPersonaEventosAsignados(persona)}
                                          >
                                            En evento
                                          </Button>
                                        )}
                                </TableCell>
                                <TableCell align="right">
                                  <Box sx={{ display: "flex", justifyContent: "flex-end", gap: 1 }}>
                                    <Button
                                      size="small"
                                      variant="outlined"
                                      disabled={
                                        !cargandoAsignaciones &&
                                        !errorAsignaciones &&
                                        !tieneHistorial
                                      }
                                      onClick={() => setPersonaHistorial(persona)}
                                    >
                                      Historial
                                    </Button>
                                    <Button size="small" variant="outlined" onClick={() => iniciarEdicion(persona)}>
                                      Editar
                                    </Button>
                                    <Button
                                      size="small"
                                      color="error"
                                      variant="outlined"
                                      onClick={() => borrarPersona(persona)}
                                      disabled={eliminandoId === persona.id}
                                    >
                                      {eliminandoId === persona.id ? "Eliminando..." : "Eliminar"}
                                    </Button>
                                  </Box>
                                </TableCell>
                              </>
                            )}
                          </TableRow>
                        );
                      })}
                    </TableBody>
                  </Table>
                </TableContainer>
              )}
            </Box>
          )}
        </>
      )}

      <Box sx={{ display: pestana === 1 ? "block" : "none" }}>
        <ContratacionesManager
          personas={personas}
          eventos={eventos}
          asignaciones={asignaciones}
          setAsignaciones={setAsignaciones}
          cargandoAsignaciones={cargandoAsignaciones}
          errorAsignaciones={errorAsignaciones}
          setErrorAsignaciones={setErrorAsignaciones}
          cargarAsignaciones={cargarAsignaciones}
        />
      </Box>

      <Dialog
        open={Boolean(personaHistorial)}
        onClose={() => setPersonaHistorial(null)}
        fullWidth
        maxWidth="sm"
      >
        <DialogTitle>
          Historial de {personaHistorial?.nombre} {personaHistorial?.apellido}
        </DialogTitle>
        <DialogContent dividers>
          {cargandoAsignaciones ? (
            <Typography role="status">Cargando eventos...</Typography>
          ) : errorAsignaciones ? (
            <Alert severity="error">{errorAsignaciones}</Alert>
          ) : asignacionesFinalizadas.length === 0 ? (
            <Typography>No ha participado previamente en ningún evento finalizado.</Typography>
          ) : (
            <Box component="ul" sx={{ m: 0, pl: 3 }}>
              {asignacionesFinalizadas.map(({ id, evento }) => (
                <li key={id}>
                  <Typography>
                    {evento.nombre || evento.local || `Evento ${evento.id}`} · {formatearFecha(evento.fecha)}
                  </Typography>
                </li>
              ))}
            </Box>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setPersonaHistorial(null)}>Cerrar</Button>
        </DialogActions>
      </Dialog>

      <Dialog
        open={Boolean(personaEventosAsignados)}
        onClose={() => setPersonaEventosAsignados(null)}
        fullWidth
        maxWidth="sm"
      >
        <DialogTitle>
          Eventos de {personaEventosAsignados?.nombre} {personaEventosAsignados?.apellido}
        </DialogTitle>
        <DialogContent dividers>
          {cargandoAsignaciones ? (
            <Typography role="status">Cargando eventos...</Typography>
          ) : errorAsignaciones ? (
            <Alert severity="error">{errorAsignaciones}</Alert>
          ) : eventosParticipados.length === 0 ? (
            <Typography>No hay eventos asignados a esta persona.</Typography>
          ) : (
            <Box component="ul" sx={{ m: 0, pl: 3 }}>
              {eventosParticipados.map(({ id, evento }) => (
                <li key={id}>
                  <Typography>
                    {evento?.nombre || evento?.local || "Evento no disponible"}
                    {evento?.fecha && ` · ${formatearFecha(evento.fecha)}`}
                  </Typography>
                </li>
              ))}
            </Box>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setPersonaEventosAsignados(null)}>Cerrar</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
