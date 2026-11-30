// importaciones
import { useEffect, useState } from "react";
import Alert from "@mui/material/Alert";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Chip from "@mui/material/Chip";
import Collapse from "@mui/material/Collapse";
import FormControl from "@mui/material/FormControl";
import IconButton from "@mui/material/IconButton";
import InputLabel from "@mui/material/InputLabel";
import MenuItem from "@mui/material/MenuItem";
import OutlinedInput from "@mui/material/OutlinedInput";
import Paper from "@mui/material/Paper";
import Select from "@mui/material/Select";
import Table from "@mui/material/Table";
import TableBody from "@mui/material/TableBody";
import TableCell from "@mui/material/TableCell";
import TableContainer from "@mui/material/TableContainer";
import TableHead from "@mui/material/TableHead";
import TableRow from "@mui/material/TableRow";
import TextField from "@mui/material/TextField";
import Typography from "@mui/material/Typography";
import FilterListIcon from "@mui/icons-material/FilterList";

import { instance as axios } from "../Services/rootS.js";
import { getCotizaciones, crearCotizacion, actualizarCotizacion, borrarCotizacion } from "../Services/cotizacionS.js";
import { getLocales } from "../Services/localS.js";
import { getServicios } from "../Services/servicioS.js";
import { getArticulos } from "../Services/inventarioS.js";
import { InventarioSelector } from "./inventarioManager/inventarioSelector.jsx";
import { VehiculoSelector } from "./vehiculoManager/vehiculoSelector.jsx";

// formato formulario
const formVacio = {
  fecha: "",
  cantidadPersonas: "",
  abono: 0,
  localId: "",
  vehiculoId: "",
  vehiculoTotal: 0,
  serviciosIds: [],
  articulosIds: [],
  articulosTotal: 0,
};

// componente principal
export function cotizacionManager() {
  const [cotizaciones, setCotizaciones] = useState([]);
  const [locales, setLocales] = useState([]);
  const [servicios, setServicios] = useState([]);
  const [articulos, setArticulos] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState(null);

  // estados formulario y ui
  const [mostrarAlta, setMostrarAlta] = useState(false);
  const [editandoId, setEditandoId] = useState(null);
  const [formData, setFormData] = useState(formVacio);
  const [guardando, setGuardando] = useState(false);
  const [errorForm, setErrorForm] = useState(null);
  const [eliminandoId, setEliminandoId] = useState(null);
  const [mostrarSelectorArticulos, setMostrarSelectorArticulos] = useState(false);
  const [mostrarSelectorVehiculo, setMostrarSelectorVehiculo] = useState(false);

  // estados filtros
  const [mostrarFiltros, setMostrarFiltros] = useState(false);
  const [busquedaId, setBusquedaId] = useState("");
  const [filtroEstado, setFiltroEstado] = useState("todos");
  const [filtroFecha, setFiltroFecha] = useState("");

  useEffect(() => {
    fetchCotizaciones();
  }, []);

  // consulta datos
  const fetchCotizaciones = async () => {
    setCargando(true);
    setError(null);
    try {
      const data = await getCotizaciones();
      if (!data.success) throw new Error(data.message);
      setCotizaciones(Array.isArray(data.data) ? data.data : []);

      const resLocales = await getLocales();
      if (resLocales.success) setLocales(Array.isArray(resLocales.data) ? resLocales.data : []);

      const resServicios = await getServicios();
      if (resServicios.success) setServicios(Array.isArray(resServicios.data) ? resServicios.data : []);

      const resArticulos = await getArticulos();
      if (resArticulos.success) setArticulos(Array.isArray(resArticulos.data) ? resArticulos.data : []);
    } catch (err) {
      setError(err.message);
    } finally {
      setCargando(false);
    }
  };

  // utilidades fecha y disponibilidad
  const normalizarDia = (fecha) => {
    if (!fecha) return "";
    const str = String(fecha);
    if (str.includes("T")) return str.split("T")[0];
    const d = new Date(str);
    return Number.isNaN(d.getTime()) ? str.slice(0, 10) : d.toISOString().split("T")[0];
  };

  const localOcupadoEnFecha = (localId, fechaStr, cotizacionIgnoradaId = null) => {
    const diaObjetivo = normalizarDia(fechaStr);
    if (!localId || !diaObjetivo) return false;

    return cotizaciones.some((cot) => {
      if (cotizacionIgnoradaId !== null && Number(cot.id) === Number(cotizacionIgnoradaId)) {
        return false;
      }
      if ((cot.estado || "").toLowerCase() === "rechazada") {
        return false;
      }
      const localCot = cot.localId ?? cot.local?.id;
      const diaCot = normalizarDia(cot.fecha);
      return Number(localCot) === Number(localId) && diaCot === diaObjetivo;
    });
  };

  // manejadores formulario
  const handleChange = (e) => {
    const { name, value } = e.target;
    if (name === "serviciosIds" || name === "articulosIds") {
      const valores = typeof value === "string" ? value.split(",") : value;
      setFormData({ ...formData, [name]: valores.map(Number) });
    } else {
      setFormData({ ...formData, [name]: value });
    }
  };

  const calcularTotal = () => {
    let total = 0;
    if (formData.localId) {
      const localElegido = locales.find((l) => l.id === Number(formData.localId));
      if (localElegido) total += Number(localElegido.precio || 0);
    }
    formData.serviciosIds.forEach((id) => {
      const servElegido = servicios.find((s) => s.id === id);
      if (servElegido) total += Number(servElegido.precio || 0);
    });
    formData.articulosIds.forEach((id) => {
      const articuloElegido = articulos.find((a) => a.id === id);
      if (articuloElegido) total += Number(articuloElegido.precio || 0);
    });
    total += Number(formData.vehiculoTotal || 0);
    return total;
  };

  const manejarSeleccionArticulos = ({ articuloIds, total }) => {
    setFormData((actual) => ({
      ...actual,
      articulosIds: articuloIds,
      articulosTotal: total,
    }));
  };

  const manejarSeleccionVehiculo = ({ vehiculoId, total }) => {
    setFormData((actual) => ({
      ...actual,
      vehiculoId,
      vehiculoTotal: total,
    }));
  };

  const quitarArticuloSeleccionado = (articuloId) => {
    const articulosIds = formData.articulosIds.filter((id) => id !== articuloId);
    const articulosTotal = articulosIds.reduce((total, id) => {
      const articulo = articulos.find((item) => item.id === id);
      return total + Number(articulo?.precio || 0);
    }, 0);

    setFormData((actual) => ({ ...actual, articulosIds, articulosTotal }));
  };

  const iniciarAlta = () => {
    setEditandoId(null);
    setFormData(formVacio);
    setErrorForm(null);
    setMostrarAlta(true);
    setMostrarSelectorArticulos(false);
    setMostrarSelectorVehiculo(false);
  };

  const iniciarEdicion = (cotizacion) => {
    setEditandoId(cotizacion.id);

    const sIds = Array.isArray(cotizacion.cotizacionesServicios)
      ? cotizacion.cotizacionesServicios.map((cs) => cs.servicioId || cs.servicio?.id).filter(Boolean)
      : [];

    const aIds = Array.isArray(cotizacion.cotizacionesArticulos)
      ? cotizacion.cotizacionesArticulos.map((ca) => ca.articuloId || ca.articulo?.id).filter(Boolean)
      : [];
    const articulosTotal = Array.isArray(cotizacion.cotizacionesArticulos)
      ? cotizacion.cotizacionesArticulos.reduce((total, ca) => {
          const articulo = ca.articulo || articulos.find((item) => item.id === ca.articuloId);
          return total + Number(articulo?.precio || 0) * Number(ca.cantidadAsignada || 1);
        }, 0)
      : 0;

    setFormData({
      fecha: cotizacion.fecha ? new Date(cotizacion.fecha).toISOString().split("T")[0] : "",
      cantidadPersonas: cotizacion.cantidadPersonas || "",
      abono: cotizacion.abono || 0,
      localId: cotizacion.localId || "",
      vehiculoId: cotizacion.vehiculoId || "",
      vehiculoTotal: Number(cotizacion.vehiculo?.precio || 0),
      serviciosIds: sIds,
      articulosIds: aIds,
      articulosTotal,
    });

    setErrorForm(null);
    setMostrarAlta(false);
  };

  const cancelarForm = () => {
    setMostrarAlta(false);
    setEditandoId(null);
    setFormData(formVacio);
    setErrorForm(null);
    setMostrarSelectorArticulos(false);
    setMostrarSelectorVehiculo(false);
  };

  // datos cotizacion y guardado
  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorForm(null);

    if (localOcupadoEnFecha(formData.localId, formData.fecha, editandoId)) {
      setErrorForm("Ese local ya está ocupado en la fecha seleccionada.");
      return;
    }

    setGuardando(true);

    const datosCotizacion = {
      fecha: formData.fecha ? new Date(formData.fecha).toISOString() : undefined,
      localId: Number(formData.localId),
      vehiculoId: formData.vehiculoId ? Number(formData.vehiculoId) : null,
      cantidadPersonas: Number(formData.cantidadPersonas),
      valorTotal: calcularTotal(),
      abono: editandoId ? Number(formData.abono || 0) : 0,
    };

    try {
      const res = editandoId
        ? await actualizarCotizacion(editandoId, datosCotizacion)
        : await crearCotizacion(datosCotizacion);

      if (!res.success) {
        setErrorForm(res.message);
        setGuardando(false);
        return;
      }

      const cotizacionId = editandoId || res.data.id;
      const cotActual = editandoId
        ? cotizaciones.find((cotizacion) => cotizacion.id === editandoId)
        : null;
      const articulosAnteriores = cotActual?.cotizacionesArticulos || [];
      const articulosIdsAnteriores = new Set(
        articulosAnteriores.map((relacion) => relacion.articuloId || relacion.articulo?.id)
      );
      const articulosAEliminar = articulosAnteriores.filter((relacion) => {
        const articuloId = relacion.articuloId || relacion.articulo?.id;
        return !formData.articulosIds.includes(articuloId);
      });

      if (editandoId) {
        if (cotActual?.cotizacionesServicios?.length > 0) {
          await Promise.all(
            cotActual.cotizacionesServicios.map((cs) =>
              axios.delete(`/api/cotizaciones-servicios/${cs.id}`)
            )
          );
        }

        if (articulosAEliminar.length > 0) {
          await Promise.all(
            articulosAEliminar.map((ca) =>
              axios.delete(`/cotizaciones-articulos/${ca.id}`)
            )
          );
        }
      }

      if (formData.serviciosIds.length > 0) {
        await Promise.all(
          formData.serviciosIds.map((servicioId) =>
            axios.post("/api/cotizaciones-servicios", {
              cotizacionId,
              servicioId,
            })
          )
        );
      }

      if (formData.articulosIds.length > 0) {
        await Promise.all(
          formData.articulosIds.map((articuloId) =>
            axios.post("/cotizaciones-articulos", {
              cotizacionId,
              articuloId,
              cantidadAsignada: 1,
            })
          )
        );
      }

      await fetchCotizaciones();
      cancelarForm();
    } catch (err) {
      setErrorForm(
        err.response?.data?.mensaje ||
          err.response?.data?.message ||
          err.message ||
          "No se pudo guardar la cotización"
      );
    } finally {
      setGuardando(false);
    }
  };

  const handleEliminar = async (id) => {
    if (!window.confirm("¿Seguro que quieres eliminar esta cotización?")) return;

    setEliminandoId(id);
    const res = await borrarCotizacion(id);

    if (res.success) {
      setCotizaciones(cotizaciones.filter((v) => v.id !== id));
      if (editandoId === id) cancelarForm();
    } else {
      alert(res.message);
    }
    setEliminandoId(null);
  };

  const formatearFecha = (fecha) => {
    if (!fecha) return "—";
    const d = new Date(fecha);
    return Number.isNaN(d.getTime())
      ? fecha
      : new Intl.DateTimeFormat("es-CL", { timeZone: "UTC" }).format(d);
  };

  // logica filtros
  const cotizacionesFiltradas = cotizaciones.filter((cot) => {
    const coincideId =
      busquedaId.trim() === "" ||
      String(cot.id).includes(busquedaId.trim()) ||
      String(cot.usuarioId || "").includes(busquedaId.trim());
    const coincideEstado =
      filtroEstado === "todos" ||
      (cot.estado || "pendiente").toLowerCase() === filtroEstado.toLowerCase();
    const coincideFecha =
      filtroFecha === "" || (cot.fecha || cot.createdAt || "").includes(filtroFecha);

    return coincideId && coincideEstado && coincideFecha;
  });

  // renderizado formulario
  const renderFormulario = (modo) => (
    <Box component="form" onSubmit={handleSubmit} sx={{ display: "grid", gap: 2, p: 1 }}>
      <Typography variant="h6" component="h3">
        {modo === "editar" ? "Editar cotización" : "Nueva cotización"}
      </Typography>
      {errorForm && <Alert severity="error">{errorForm}</Alert>}

      <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", sm: "repeat(2, 1fr)" }, gap: 2 }}>
        <TextField
          label="Fecha del evento"
          name="fecha"
          type="date"
          value={formData.fecha}
          onChange={handleChange}
          required
          size="small"
          InputLabelProps={{ shrink: true }}
        />

        <TextField
          select
          label="Local"
          name="localId"
          value={formData.localId}
          onChange={handleChange}
          required
          size="small"
        >
          {locales.map((local) => (
            <MenuItem key={local.id} value={local.id}>
              {local.nombre} (Aforo: {local.aforo})
            </MenuItem>
          ))}
        </TextField>

        <FormControl size="small" fullWidth>
          <InputLabel id="servicios-label">Servicios</InputLabel>
          <Select
            labelId="servicios-label"
            multiple
            name="serviciosIds"
            value={formData.serviciosIds}
            onChange={handleChange}
            input={<OutlinedInput label="Servicios" />}
            renderValue={(selected) => `${selected.length} servicio(s)`}
          >
            {servicios.map((servicio) => (
              <MenuItem key={servicio.id} value={servicio.id}>
                {servicio.nombre} (${servicio.precio?.toLocaleString("es-CL")})
              </MenuItem>
            ))}
          </Select>
        </FormControl>

        <Box sx={{ display: "grid", gap: 1 }}>
          <Button
            type="button"
            variant="outlined"
            onClick={() => setMostrarSelectorArticulos(true)}
          >
            Seleccionar artículos ({formData.articulosIds.length})
          </Button>
        </Box>

        <Box sx={{ display: "grid", gap: 1 }}>
          <Button
            type="button"
            variant="outlined"
            onClick={() => setMostrarSelectorVehiculo(true)}
          >
            {formData.vehiculoId ? "Cambiar vehículo" : "Seleccionar vehículo"}
          </Button>
          {formData.vehiculoId && (
            <Chip
              label={`Vehículo #${formData.vehiculoId} · $${Number(formData.vehiculoTotal).toLocaleString("es-CL")}`}
              onDelete={() =>
                setFormData((actual) => ({
                  ...actual,
                  vehiculoId: "",
                  vehiculoTotal: 0,
                }))
              }
            />
          )}
        </Box>

        <TextField
          label="Cantidad de personas"
          name="cantidadPersonas"
          type="number"
          inputProps={{ min: 1, step: 1 }}
          value={formData.cantidadPersonas}
          onChange={handleChange}
          required
          size="small"
        />

        {/* Total bloqueado con cálculo automático */}
        <TextField
          label="Valor total (Calculado automático)"
          value={`$ ${calcularTotal().toLocaleString("es-CL")}`}
          size="small"
          InputProps={{
            readOnly: true,
            sx: { bgcolor: "action.hover", fontWeight: "bold" },
          }}
          tabIndex={-1}
          fullWidth
        />
      </Box>

      <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", sm: "repeat(2, 1fr)" }, gap: 2 }}>
        {formData.serviciosIds.length > 0 && (
          <Box sx={{ display: "flex", flexDirection: "column", gap: 1 }}>
            <Typography variant="body2" color="text.secondary">
              Servicios seleccionados:
            </Typography>
            <Box sx={{ display: "flex", flexWrap: "wrap", gap: 1 }}>
              {formData.serviciosIds.map((id) => {
                const servicioObj = servicios.find((s) => s.id === id);
                return servicioObj ? (
                  <Chip key={id} label={servicioObj.nombre} size="small" color="primary" />
                ) : null;
              })}
            </Box>
          </Box>
        )}

        {formData.articulosIds.length > 0 && (
          <Box sx={{ display: "flex", flexDirection: "column", gap: 1 }}>
            <Typography variant="body2" color="text.secondary">
              Artículos seleccionados:
            </Typography>
            <Box sx={{ display: "flex", flexWrap: "wrap", gap: 1 }}>
              {formData.articulosIds.map((id) => {
                const articuloObj = articulos.find((a) => a.id === id);
                return articuloObj ? (
                  <Chip
                    key={id}
                    label={articuloObj.nombre}
                    size="small"
                    color="secondary"
                    onDelete={() => quitarArticuloSeleccionado(id)}
                  />
                ) : null;
              })}
            </Box>
          </Box>
        )}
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
            Cotizaciones
          </Typography>
          <Typography color="text.secondary">
            Administra las cotizaciones, estados y valores.
          </Typography>
        </Box>
        {!mostrarAlta && editandoId === null && (
          <Button variant="contained" onClick={iniciarAlta}>
            Agregar Cotización
          </Button>
        )}
      </Box>

      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

      {mostrarAlta && (
        <Paper variant="outlined" sx={{ p: 2.5, mb: 3, borderRadius: 2 }}>
          {renderFormulario("crear")}
        </Paper>
      )}

      {cargando ? (
        <Typography role="status">Cargando cotizaciones...</Typography>
      ) : !error && cotizaciones.length === 0 ? (
        <Paper variant="outlined" sx={{ p: 4, textAlign: "center", borderRadius: 2 }}>
          <Typography>No existen cotizaciones registradas todavía.</Typography>
        </Paper>
      ) : !error && (
        <Box sx={{ display: "grid", gap: 1.5 }}>
          <Paper variant="outlined" sx={{ px: 1.5, py: 0.5, borderRadius: 2 }}>
            <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
              <Typography variant="body2" color="text.secondary">
                Filtro: {cotizacionesFiltradas.length} de {cotizaciones.length} cotizaciones
              </Typography>
              <IconButton
                onClick={() => setMostrarFiltros((actual) => !actual)}
                color={
                  mostrarFiltros || busquedaId || filtroEstado !== "todos" || filtroFecha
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
                  label="Buscar por ID de Cotización / Usuario"
                  value={busquedaId}
                  onChange={(e) => setBusquedaId(e.target.value)}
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
                  <MenuItem value="pendiente">Pendiente</MenuItem>
                  <MenuItem value="aprobada">Aprobada</MenuItem>
                  <MenuItem value="rechazada">Rechazada</MenuItem>
                  <MenuItem value="finalizada">Finalizada</MenuItem>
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

          {cotizacionesFiltradas.length === 0 ? (
            <Paper variant="outlined" sx={{ p: 3, textAlign: "center", borderRadius: 2 }}>
              <Typography>No hay cotizaciones que coincidan con los filtros.</Typography>
            </Paper>
          ) : (
            <TableContainer component={Paper} variant="outlined" sx={{ borderRadius: 2, overflowX: "auto" }}>
              <Table aria-label="Tabla de cotizaciones">
                <TableHead>
                  <TableRow>
                    <TableCell><strong>ID</strong></TableCell>
                    <TableCell><strong>Local</strong></TableCell>
                    <TableCell><strong>Extras (Serv./Art./Veh.)</strong></TableCell>
                    <TableCell align="center"><strong>Personas</strong></TableCell>
                    <TableCell align="right"><strong>Total / Abono</strong></TableCell>
                    <TableCell align="center"><strong>Fecha</strong></TableCell>
                    <TableCell align="center"><strong>Estado</strong></TableCell>
                    <TableCell align="right"><strong>Acciones</strong></TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {cotizacionesFiltradas.map((cotizacion) => {
                    const editando = editandoId === cotizacion.id;
                    const localAsociado =
                      locales.find((l) => l.id === cotizacion.localId) || cotizacion.local;

                    let nombresServicios = "";
                    if (cotizacion.cotizacionesServicios && cotizacion.cotizacionesServicios.length > 0) {
                      nombresServicios = cotizacion.cotizacionesServicios
                        .map(
                          (cs) =>
                            cs.servicio?.nombre ||
                            servicios.find((s) => s.id === cs.servicioId)?.nombre
                        )
                        .filter(Boolean)
                        .join(", ");
                    }

                    const nombreVehiculo = cotizacion.vehiculo
                      ? `${cotizacion.vehiculo.marca} ${cotizacion.vehiculo.modelo} (${cotizacion.vehiculo.patente})`
                      : cotizacion.vehiculoId
                      ? `Vehículo #${cotizacion.vehiculoId}`
                      : "";

                    let nombresArticulos = "";
                    if (cotizacion.cotizacionesArticulos && cotizacion.cotizacionesArticulos.length > 0) {
                      nombresArticulos = cotizacion.cotizacionesArticulos
                        .map(
                          (ca) =>
                            ca.articulo?.nombre ||
                            articulos.find((a) => a.id === ca.articuloId)?.nombre
                        )
                        .filter(Boolean)
                        .join(", ");
                    }

                    return (
                      <TableRow key={cotizacion.id} hover>
                        {editando ? (
                          <TableCell colSpan={8}>
                            {renderFormulario("editar")}
                          </TableCell>
                        ) : (
                          <>
                            <TableCell>#{cotizacion.id}</TableCell>
                            <TableCell>
                              {localAsociado ? localAsociado.nombre : "Sin asignar"}
                            </TableCell>

                            <TableCell sx={{ maxWidth: 220 }}>
                              <Typography
                                variant="body2"
                                sx={{ whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}
                              >
                                <Box component="span" sx={{ fontWeight: "bold", color: "primary.main" }}>
                                  S:
                                </Box>{" "}
                                {nombresServicios || "—"}
                              </Typography>
                              <Typography
                                variant="body2"
                                sx={{ whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}
                              >
                                <Box component="span" sx={{ fontWeight: "bold", color: "secondary.main" }}>
                                  A:
                                </Box>{" "}
                                {nombresArticulos || "—"}
                              </Typography>
                              <Typography
                                variant="body2"
                                sx={{ whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}
                              >
                                <Box component="span" sx={{ fontWeight: "bold", color: "text.primary" }}>
                                  V:
                                </Box>{" "}
                                {nombreVehiculo || "—"}
                              </Typography>
                            </TableCell>

                            <TableCell align="center">{cotizacion.cantidadPersonas}</TableCell>
                            <TableCell align="right">
                              Total: ${cotizacion.valorTotal?.toLocaleString("es-CL")}
                              <br />
                              <Typography variant="caption" color="text.secondary">
                                Abono: ${cotizacion.abono?.toLocaleString("es-CL")}
                              </Typography>
                            </TableCell>
                            <TableCell align="center">
                              {formatearFecha(cotizacion.fecha || cotizacion.createdAt)}
                            </TableCell>
                            <TableCell align="center">
                              <Chip
                                label={cotizacion.estado || "pendiente"}
                                color={
                                  cotizacion.estado === "aprobada"
                                    ? "success"
                                    : cotizacion.estado === "rechazada"
                                    ? "error"
                                    : cotizacion.estado === "finalizada"
                                    ? "secondary"
                                    : "default"
                                }
                                size="small"
                                sx={{ textTransform: "capitalize" }}
                              />
                            </TableCell>
                            <TableCell align="right">
                              <Box sx={{ display: "flex", justifyContent: "flex-end", gap: 1 }}>
                                <Button
                                  size="small"
                                  variant="outlined"
                                  onClick={() => iniciarEdicion(cotizacion)}
                                >
                                  Editar
                                </Button>
                                <Button
                                  size="small"
                                  color="error"
                                  variant="outlined"
                                  onClick={() => handleEliminar(cotizacion.id)}
                                  disabled={eliminandoId === cotizacion.id}
                                >
                                  {eliminandoId === cotizacion.id ? "Eliminando..." : "Eliminar"}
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
      <InventarioSelector
        open={mostrarSelectorArticulos}
        onClose={() => setMostrarSelectorArticulos(false)}
        onConfirm={manejarSeleccionArticulos}
        initialSelectedIds={formData.articulosIds}
      />
      <VehiculoSelector
        open={mostrarSelectorVehiculo}
        onClose={() => setMostrarSelectorVehiculo(false)}
        onConfirm={manejarSeleccionVehiculo}
      />
    </Box>
  );
}