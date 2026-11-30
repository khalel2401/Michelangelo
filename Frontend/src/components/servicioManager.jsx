// importaciones
import { useEffect, useState } from "react";
import Alert from "@mui/material/Alert";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Checkbox from "@mui/material/Checkbox";
import Chip from "@mui/material/Chip";
import Collapse from "@mui/material/Collapse";
import FormControlLabel from "@mui/material/FormControlLabel";
import IconButton from "@mui/material/IconButton";
import Paper from "@mui/material/Paper";
import Table from "@mui/material/Table";
import TableBody from "@mui/material/TableBody";
import TableCell from "@mui/material/TableCell";
import TableContainer from "@mui/material/TableContainer";
import TableHead from "@mui/material/TableHead";
import TableRow from "@mui/material/TableRow";
import TextField from "@mui/material/TextField";
import Typography from "@mui/material/Typography";
import FilterListIcon from "@mui/icons-material/FilterList";
import {
  getServicios,
  crearServicio,
  actualizarServicio,
  borrarServicio,
} from "../Services/servicioS.js";

// formato formulario
const formVacio = {
  nombre: "",
  precio: "",
  descripcion: "",
  activo: true,
};

function obtenerRolUsuario() {
  const rawRol =
    localStorage.getItem("rol") ||
    localStorage.getItem("role") ||
    "";
  return String(rawRol).trim().toLowerCase();
}

// componente principal
export function servicioManager() {
  const rolUsuario = obtenerRolUsuario();
  const esAdmin = rolUsuario === "admin";

  const [servicios, setServicios] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState(null);

  // estados formulario y ui
  const [mostrarForm, setMostrarForm] = useState(false);
  const [editandoId, setEditandoId] = useState(null);
  const [formData, setFormData] = useState(formVacio);
  const [guardando, setGuardando] = useState(false);
  const [errorForm, setErrorForm] = useState(null);
  const [eliminandoId, setEliminandoId] = useState(null);

  // estados filtro precio
  const [mostrarFiltros, setMostrarFiltros] = useState(false);
  const [presupuestoMax, setPresupuestoMax] = useState("");

  useEffect(() => {
    fetchServicios();
  }, []);

  // consulta servicios
  const fetchServicios = async () => {
    setCargando(true);
    setError(null);

    try {
      const data = await getServicios();
      if (!data.success) {
        throw new Error(data.message);
      }
      setServicios(Array.isArray(data.data) ? data.data : []);
    } catch (err) {
      setError(err.message);
    } finally {
      setCargando(false);
    }
  };

  // manejadores formulario
  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData({
      ...formData,
      [name]: type === "checkbox" ? checked : value,
    });
  };

  const abrirCrear = () => {
    if (!esAdmin) return;
    setEditandoId(null);
    setFormData(formVacio);
    setErrorForm(null);
    setMostrarForm(true);
  };

  const abrirEditar = (servicio) => {
    if (!esAdmin) return;
    setEditandoId(servicio.id);
    setFormData({
      nombre: servicio.nombre,
      precio: servicio.precio,
      descripcion: servicio.descripcion || "",
      activo: servicio.activo ?? true,
    });
    setErrorForm(null);
    setMostrarForm(false);
  };

  const cancelarForm = () => {
    setMostrarForm(false);
    setEditandoId(null);
    setFormData(formVacio);
    setErrorForm(null);
  };

  // datos nuevo servicio y guardado
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!esAdmin) return;

    setGuardando(true);
    setErrorForm(null);

    const datosServicio = {
      nombre: formData.nombre,
      precio: Number(formData.precio),
      descripcion: formData.descripcion || undefined,
      activo: Boolean(formData.activo),
    };

    try {
      const res = editandoId
        ? await actualizarServicio(editandoId, datosServicio)
        : await crearServicio(datosServicio);

      if (!res.success) {
        setErrorForm(res.message);
        setGuardando(false);
        return;
      }

      await fetchServicios();
      cancelarForm();
    } catch (err) {
      setErrorForm(err.message || "No se pudo guardar el servicio");
    } finally {
      setGuardando(false);
    }
  };

  const handleEliminar = async (id) => {
    if (!esAdmin) return;
    const confirmar = window.confirm("¿Seguro que quieres eliminar este servicio?");
    if (!confirmar) return;

    setEliminandoId(id);
    const res = await borrarServicio(id);

    if (res.success) {
      setServicios(servicios.filter((v) => v.id !== id));
      if (editandoId === id) cancelarForm();
    } else {
      alert(res.message);
    }

    setEliminandoId(null);
  };

  // logica filtro precio maximo
  const limitePrecio = presupuestoMax.trim() === "" ? null : Number(presupuestoMax);
  const serviciosFiltrados = servicios.filter((servicio) => {
    if (limitePrecio === null || Number.isNaN(limitePrecio)) return true;
    return Number(servicio.precio || 0) <= limitePrecio;
  });

  // renderizado formulario
  const renderFormulario = (modo) => (
    <Box component="form" onSubmit={handleSubmit} sx={{ display: "grid", gap: 2, p: 1 }}>
      <Typography variant="h6" component="h3">
        {modo === "editar" ? "Editar servicio" : "Nuevo servicio"}
      </Typography>
      {errorForm && <Alert severity="error">{errorForm}</Alert>}

      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: { xs: "1fr", sm: "repeat(2, 1fr)" },
          gap: 2,
        }}
      >
        <TextField
          label="Nombre"
          name="nombre"
          value={formData.nombre}
          onChange={handleChange}
          inputProps={{ maxLength: 100 }}
          required
          size="small"
        />

        <TextField
          label="Precio"
          name="precio"
          type="number"
          inputProps={{ min: 0.01, step: "any" }}
          value={formData.precio}
          onChange={handleChange}
          required
          size="small"
        />

        <TextField
          label="Descripción"
          name="descripcion"
          value={formData.descripcion}
          onChange={handleChange}
          inputProps={{ maxLength: 200 }}
          multiline
          rows={2}
          size="small"
          sx={{ gridColumn: { sm: "1 / -1" } }}
        />

        <FormControlLabel
          control={
            <Checkbox
              name="activo"
              checked={formData.activo}
              onChange={handleChange}
            />
          }
          label="Activo"
        />
      </Box>

      <Box sx={{ display: "flex", gap: 1, mt: 1 }}>
        <Button type="submit" variant="contained" disabled={guardando}>
          {guardando ? "Guardando..." : "GUARDAR"}
        </Button>
        <Button type="button" onClick={cancelarForm} disabled={guardando}>
          CANCELAR
        </Button>
      </Box>
    </Box>
  );

  // renderizado general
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
            Servicios
          </Typography>
          <Typography color="text.secondary">
            {esAdmin
              ? "Administra los servicios y busca por presupuesto máximo."
              : "Consulta los servicios disponibles y busca por presupuesto máximo."}
          </Typography>
        </Box>
        {esAdmin && !mostrarForm && editandoId === null && (
          <Button variant="contained" onClick={abrirCrear}>
            Agregar Servicio
          </Button>
        )}
      </Box>

      {error && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
        </Alert>
      )}

      {esAdmin && mostrarForm && (
        <Paper variant="outlined" sx={{ p: 2.5, mb: 3, borderRadius: 2 }}>
          {renderFormulario("crear")}
        </Paper>
      )}

      {cargando ? (
        <Typography role="status">Cargando servicios...</Typography>
      ) : !error && servicios.length === 0 ? (
        <Paper variant="outlined" sx={{ p: 4, textAlign: "center", borderRadius: 2 }}>
          <Typography>No existen servicios registrados todavía.</Typography>
        </Paper>
      ) : (
        !error && (
          <Box sx={{ display: "grid", gap: 1.5 }}>
            <Paper variant="outlined" sx={{ px: 1.5, py: 0.5, borderRadius: 2 }}>
              <Box
                sx={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                }}
              >
                <Typography variant="body2" color="text.secondary">
                  Filtro: {serviciosFiltrados.length} de {servicios.length} servicios
                </Typography>
                <IconButton
                  onClick={() => setMostrarFiltros((actual) => !actual)}
                  color={mostrarFiltros || presupuestoMax !== "" ? "primary" : "default"}
                >
                  <FilterListIcon />
                </IconButton>
              </Box>
              <Collapse in={mostrarFiltros}>
                <Box sx={{ pb: 1.5, pt: 0.5, maxWidth: 360 }}>
                  <TextField
                    label="Presupuesto máximo ($)"
                    type="number"
                    inputProps={{ min: 0, step: "any" }}
                    value={presupuestoMax}
                    onChange={(e) => setPresupuestoMax(e.target.value)}
                    placeholder="Ej: 100000"
                    size="small"
                    fullWidth
                  />
                </Box>
              </Collapse>
            </Paper>

            {serviciosFiltrados.length === 0 ? (
              <Paper variant="outlined" sx={{ p: 3, textAlign: "center", borderRadius: 2 }}>
                <Typography>No hay servicios dentro de ese presupuesto.</Typography>
              </Paper>
            ) : (
              <TableContainer
                component={Paper}
                variant="outlined"
                sx={{ borderRadius: 2, overflowX: "auto" }}
              >
                <Table aria-label="Tabla de servicios">
                  <TableHead>
                    <TableRow>
                      <TableCell><strong>ID</strong></TableCell>
                      <TableCell><strong>Servicio</strong></TableCell>
                      <TableCell><strong>Descripción</strong></TableCell>
                      <TableCell align="right"><strong>Precio</strong></TableCell>
                      <TableCell align="center"><strong>Estado</strong></TableCell>
                      {esAdmin && (
                        <TableCell align="right"><strong>Acciones</strong></TableCell>
                      )}
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {serviciosFiltrados.map((servicio) => {
                      const editandoEsteServicio = esAdmin && editandoId === servicio.id;

                      return (
                        <TableRow key={servicio.id} hover>
                          {editandoEsteServicio ? (
                            <TableCell colSpan={esAdmin ? 6 : 5}>
                              {renderFormulario("editar")}
                            </TableCell>
                          ) : (
                            <>
                              <TableCell>#{servicio.id}</TableCell>
                              <TableCell>{servicio.nombre}</TableCell>
                              <TableCell>
                                {servicio.descripcion || "Sin descripción"}
                              </TableCell>
                              <TableCell align="right">
                                ${Number(servicio.precio).toLocaleString("es-CL")}
                              </TableCell>
                              <TableCell align="center">
                                <Chip
                                  label={servicio.activo ? "Activo" : "Inactivo"}
                                  color={servicio.activo ? "success" : "default"}
                                  size="small"
                                />
                              </TableCell>
                              {esAdmin && (
                                <TableCell align="right">
                                  <Box
                                    sx={{
                                      display: "flex",
                                      justifyContent: "flex-end",
                                      gap: 1,
                                    }}
                                  >
                                    <Button
                                      size="small"
                                      variant="outlined"
                                      onClick={() => abrirEditar(servicio)}
                                    >
                                      Editar
                                    </Button>
                                    <Button
                                      size="small"
                                      color="error"
                                      variant="outlined"
                                      onClick={() => handleEliminar(servicio.id)}
                                      disabled={eliminandoId === servicio.id}
                                    >
                                      {eliminandoId === servicio.id
                                        ? "Eliminando..."
                                        : "Eliminar"}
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
        )
      )}
    </Box>
  );
}