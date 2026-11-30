import { useEffect, useState } from "react";
import Alert from "@mui/material/Alert";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Card from "@mui/material/Card";
import CardContent from "@mui/material/CardContent";
import Paper from "@mui/material/Paper";
import TextField from "@mui/material/TextField";
import Typography from "@mui/material/Typography";
import { alpha } from "@mui/material/styles";
import { getEventos, crearEvento, actualizarEvento, borrarEvento } from "../Services/eventoS.js";

const formVacio = {
  nombre: "",
  cotizacionId: "",
  estado: "preparacion",
};

function obtenerRolUsuario() {
  const rawRol =
    localStorage.getItem("rol") ||
    localStorage.getItem("role") ||
    "";
  return String(rawRol).trim().toLowerCase();
}

const botonConBrillo = (color = "primary") => (theme) => ({
  boxShadow: `0 2px 8px ${alpha(theme.palette[color].main, 0.16)}`,
  transition: "box-shadow 180ms ease, transform 180ms ease",
  "&:hover:not(.Mui-disabled)": {
    boxShadow: `0 0 20px ${alpha(theme.palette[color].main, 0.55)}`,
    transform: "translateY(-4px)",
  },
});

export function eventoManager() {
  const rolUsuario = obtenerRolUsuario();
  const esAdmin = rolUsuario === "admin";

  const [eventos, setEventos] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState(null);

  const [mostrarForm, setMostrarForm] = useState(false);
  const [editandoId, setEditandoId] = useState(null);
  const [formData, setFormData] = useState(formVacio);
  const [guardando, setGuardando] = useState(false);
  const [errorForm, setErrorForm] = useState(null);
  const [eliminandoId, setEliminandoId] = useState(null);

  useEffect(() => {
    fetchEventos();
  }, []);

  const fetchEventos = async () => {
    setCargando(true);
    setError(null);

    try {
      const data = await getEventos();
      if (!data.success) {
        throw new Error(data.message);
      }
      setEventos(Array.isArray(data.data) ? data.data : []);
    } catch (err) {
      setError(err.message);
    } finally {
      setCargando(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value,
    });
  };

  const abrirCrear = () => {
    if (!esAdmin) return;
    setEditandoId(null);
    setFormData(formVacio);
    setErrorForm(null);
    setMostrarForm(true);
  };

  const abrirEditar = (evento) => {
    if (!esAdmin) return;
    setEditandoId(evento.id);
    setFormData({
      nombre: evento.nombre,
      cotizacionId: evento.cotizacionId,
    });
    setErrorForm(null);
  };

  const cancelarForm = () => {
    setMostrarForm(false);
    setEditandoId(null);
    setFormData(formVacio);
    setErrorForm(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!esAdmin) return;

    setGuardando(true);
    setErrorForm(null);

    const datosEvento = {
      nombre: formData.nombre,
      cotizacionId: Number(formData.cotizacionId),
    };

    try {
      const res = editandoId
        ? await actualizarEvento(editandoId, datosEvento)
        : await crearEvento(datosEvento);

      if (res.success) {
        if (editandoId) {
          setEventos((actuales) =>
            actuales.map((e) => (e.id === editandoId ? res.data : e))
          );
        } else {
          setEventos((actuales) => [...actuales, res.data]);
        }
        cancelarForm();
      } else {
        setErrorForm(res.message);
      }
    } catch (err) {
      setErrorForm(err.message || "No se pudo guardar el evento");
    } finally {
      setGuardando(false);
    }
  };

  const handleEliminar = async (id) => {
    if (!esAdmin) return;
    const confirmar = window.confirm("¿Seguro que quieres eliminar este evento?");
    if (!confirmar) return;

    setEliminandoId(id);
    const res = await borrarEvento(id);

    if (res.success) {
      setEventos(eventos.filter((v) => v.id !== id));
    } else {
      alert(res.message);
    }

    setEliminandoId(null);
  };

  const renderFormulario = (esEdicion) => (
    <form onSubmit={handleSubmit} style={{ display: "grid", gap: 1.5 }}>
      <Typography variant="h6" component="h3">
        {esEdicion ? "Editar evento" : "Nuevo evento"}
      </Typography>
      {errorForm && <Alert severity="error">{errorForm}</Alert>}

      <TextField
        label="Nombre"
        name="nombre"
        value={formData.nombre}
        onChange={handleChange}
        required
        size="small"
      />
      <TextField
        label="ID Cotización"
        name="cotizacionId"
        type="number"
        inputProps={{ min: 1 }}
        value={formData.cotizacionId}
        onChange={handleChange}
        required
        size="small"
      />

      <Box sx={{ display: "flex", gap: 1 }}>
        <Button type="submit" variant="contained" disabled={guardando} sx={botonConBrillo()}>
          {guardando ? "Guardando..." : "Guardar"}
        </Button>
        <Button type="button" onClick={cancelarForm} disabled={guardando} sx={botonConBrillo()}>
          Cancelar
        </Button>
      </Box>
    </form>
  );

  return (
    <Box sx={{ width: "100%", py: 2 }}>
      <Box
        sx={{
          display: "flex",
          flexWrap: "wrap",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 2,
          mb: 3,
        }}
      >
        <Box>
          <Typography variant="h4" component="h2">
            Eventos
          </Typography>
          <Typography color="text.secondary">
            {esAdmin
              ? "Administra los eventos y estados."
              : "Consulta los eventos y sus estados."}
          </Typography>
        </Box>
        {esAdmin && !mostrarForm && editandoId === null && (
          <Button variant="contained" onClick={abrirCrear}>
            Agregar Evento
          </Button>
        )}
      </Box>

      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

      {esAdmin && mostrarForm && (
        <Paper variant="outlined" sx={{ p: 2.5, mb: 3, borderRadius: 2 }}>
          {renderFormulario("crear")}
        </Paper>
      )}

      {cargando ? (
        <Typography role="status">Cargando eventos...</Typography>
      ) : !error && eventos.length === 0 ? (
        <Paper variant="outlined" sx={{ p: 4, textAlign: "center", borderRadius: 2 }}>
          <Typography>No existen eventos registrados todavía.</Typography>
        </Paper>
      ) : !error && (
        <Box sx={{ display: "grid", gap: 1.5 }}>
          <Paper variant="outlined" sx={{ px: 1.5, py: 0.5, borderRadius: 2 }}>
            <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
              <Typography variant="body2" color="text.secondary">
                Filtro: {eventosFiltrados.length} de {eventos.length} eventos
              </Typography>
              <IconButton
                onClick={() => setMostrarFiltros((actual) => !actual)}
                color={
                  mostrarFiltros || busquedaUsuarioId || filtroEstado !== "todos" || filtroFecha
                    ? "primary"
                    : "default"
                }
              >
                <FilterListIcon />
              </IconButton>
            </Box>
            <Collapse in={mostrarFiltros}>
              <Box
                sx={{
                  display: "grid",
                  gridTemplateColumns: { xs: "1fr", sm: "repeat(3, minmax(0, 1fr))" },
                  gap: 1.5,
                  pb: 1.5,
                }}
              >
                <TextField
                  label="Buscar por ID de Usuario"
                  value={busquedaUsuarioId}
                  onChange={(e) => setBusquedaUsuarioId(e.target.value)}
                  size="small"
                  fullWidth
                />
                <TextField
                  select
                  label="Estado"
                  value={filtroEstado}
                  onChange={(e) => setFiltroEstado(e.target.value)}
                  size="small"
                  fullWidth
                >
                  <MenuItem value="todos">Todos</MenuItem>
                  <MenuItem value="preparacion">Preparación</MenuItem>
                  <MenuItem value="en_proceso">En proceso</MenuItem>
                  <MenuItem value="finalizado">Finalizado</MenuItem>
                  <MenuItem value="cancelado">Cancelado</MenuItem>
                  <MenuItem value="pendiente">Pendiente</MenuItem>
                  <MenuItem value="aprobada">Aprobada</MenuItem>
                </TextField>
                <TextField
                  label="Fecha"
                  type="date"
                  value={filtroFecha}
                  onChange={(e) => setFiltroFecha(e.target.value)}
                  size="small"
                  fullWidth
                  InputLabelProps={{ shrink: true }}
                />
              </Box>
            </Collapse>
          </Paper>

          {eventosFiltrados.length === 0 ? (
            <Paper variant="outlined" sx={{ p: 3, textAlign: "center", borderRadius: 2 }}>
              <Typography>No hay eventos que coincidan con los filtros.</Typography>
            </Paper>
          ) : (
            <TableContainer component={Paper} variant="outlined" sx={{ borderRadius: 2, overflowX: "auto" }}>
              <Table aria-label="Tabla de eventos">
                <TableHead>
                  <TableRow>
                    <TableCell><strong>ID</strong></TableCell>
                    <TableCell><strong>Evento</strong></TableCell>
                    <TableCell align="center"><strong>Cotización</strong></TableCell>
                    <TableCell align="center"><strong>Usuario ID</strong></TableCell>
                    <TableCell align="center"><strong>Fecha</strong></TableCell>
                    <TableCell align="center"><strong>Estado</strong></TableCell>
                    {esAdmin && (
                      <TableCell align="right"><strong>Acciones</strong></TableCell>
                    )}
                  </TableRow>
                </TableHead>
                <TableBody>
                  {eventosFiltrados.map((evento) => {
                    const editandoEsteEvento = esAdmin && editandoId === evento.id;
                    const estadoActual = obtenerEstadoEvento(evento);
                    const usuarioIdActual = obtenerUsuarioIdEvento(evento);
                    const fechaActual = obtenerFechaEvento(evento);

                    return (
                      <TableRow key={evento.id} hover>
                        {editandoEsteEvento ? (
                          <TableCell colSpan={esAdmin ? 7 : 6}>
                            {renderFormulario("editar")}
                          </TableCell>
                        ) : (
                          <>
                            <TableCell>#{evento.id}</TableCell>
                            <TableCell>{evento.nombre}</TableCell>
                            <TableCell align="center">#{evento.cotizacionId}</TableCell>
                            <TableCell align="center">
                              {usuarioIdActual !== "" ? `#${usuarioIdActual}` : "—"}
                            </TableCell>
                            <TableCell align="center">{formatearFecha(fechaActual)}</TableCell>
                            <TableCell align="center">
                              <Chip
                                label={estadoActual.replace("_", " ")}
                                color={colorEstado(estadoActual)}
                                size="small"
                                sx={{ textTransform: "capitalize" }}
                              />
                            </TableCell>
                            {esAdmin && (
                              <TableCell align="right">
                                <Box sx={{ display: "flex", justifyContent: "flex-end", gap: 1 }}>
                                  <Button
                                    size="small"
                                    variant="outlined"
                                    onClick={() => abrirEditar(evento)}
                                  >
                                    Editar
                                  </Button>
                                  <Button
                                    size="small"
                                    color="error"
                                    variant="outlined"
                                    onClick={() => handleEliminar(evento.id)}
                                    disabled={eliminandoId === evento.id}
                                  >
                                    {eliminandoId === evento.id ? "Eliminando..." : "Eliminar"}
                                  </Button>
                                </Box>
                              </TableCell>
                            )}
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
    </Box>
  );
}