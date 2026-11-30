import { useEffect, useState } from "react";
import Alert from "@mui/material/Alert";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Card from "@mui/material/Card";
import CardContent from "@mui/material/CardContent";
import Checkbox from "@mui/material/Checkbox";
import Chip from "@mui/material/Chip";
import Collapse from "@mui/material/Collapse";
import FormControlLabel from "@mui/material/FormControlLabel";
import IconButton from "@mui/material/IconButton";
import MenuItem from "@mui/material/MenuItem";
import Paper from "@mui/material/Paper";
import TextField from "@mui/material/TextField";
import Typography from "@mui/material/Typography";
import SearchIcon from "@mui/icons-material/Search";
import { alpha } from "@mui/material/styles";
import Slider from "@mui/material/Slider";
import { getLocales, crearLocal, actualizarLocal, borrarLocal } from "../Services/localS.js";

const formVacio = {
    nombre: "",
    precio: "",
    contacto: "",
    nombreDueno: "",
    aforo: "",
    direccion: "",
    disponibilidad: true,
    imagen: "",
}

const botonConBrillo = (color = "primary") => (theme) => ({
  boxShadow: `0 2px 8px ${alpha(theme.palette[color].main, 0.16)}`,
  transition: "box-shadow 180ms ease, transform 180ms ease",
  "&:hover:not(.Mui-disabled)": {
    boxShadow: `0 0 20px ${alpha(theme.palette[color].main, 0.55)}`,
    transform: "translateY(-4px)",
  },
});

export function LocalManager({ role }){
  const esAdmin = role === "admin";
  const [locales, setLocales] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState(null);

  const [mostrarForm, setMostrarForm] = useState(false);
  const [editandoId, setEditandoId] = useState(null); // null = creando, id = editando
  const [formData, setFormData] = useState(formVacio);
  const [guardando, setGuardando] = useState(false);
  const [errorForm, setErrorForm] = useState(null);
  const [eliminandoId, setEliminandoId] = useState(null);
  const [mostrarFiltros, setMostrarFiltros] = useState(false);
  const [filtroDisponibilidad, setFiltroDisponibilidad] = useState("todos");
  const [rangoAforoSeleccionado, setRangoAforoSeleccionado] = useState(null);
  const [rangoPrecioSeleccionado, setRangoPrecioSeleccionado] = useState(null);

  console.log("Renderizando LocalManager, estado actual:", { 
    locales, 
    cargando, 
    error, 
    mostrarForm, 
    editandoId, 
    formData, 
    guardando, 
    errorForm, 
    eliminandoId });

  useEffect(() => {
    fetchLocales();
  }, []);
  
  const fetchLocales = async () => {
    setCargando(true);
    setError(null);

    try {
        const data = await getLocales();
        if (!data.success) {
          throw new Error(data.message);
        }
        setLocales(Array.isArray(data.data) ? data.data : []);
    } catch (err) {
        setError(err.message);
    } finally {
        setCargando(false);
    }
  };

 const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData({
      ...formData,
      [name]: type === "checkbox" ? checked : value,
    });
  };

 const abrirCrear = () => {
    setEditandoId(null);
    setFormData(formVacio);
    setErrorForm(null);
    setMostrarForm(true);
  };

 const abrirEditar = (local) => {
    setEditandoId(local.id);
    setFormData({
    nombre: local.nombre,
    precio: local.precio,
    contacto: local.contacto,
    nombreDueno: local.nombreDueno,
    aforo: local.aforo,
    direccion: local.direccion,
    disponibilidad: local.disponibilidad,
    imagen: local.imagen || "",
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
    setGuardando(true);
    setErrorForm(null);

    const datosLocal = {
      ...formData,
      precio: Number(formData.precio),
      aforo: Number(formData.aforo),
      imagen: formData.imagen.trim(),
    };

    try {
      const res = editandoId
        ? await actualizarLocal(editandoId, datosLocal)
        : await crearLocal(datosLocal);

      if (res.success) {
        if (editandoId) {
          setLocales((actuales) => actuales.map((local) => (local.id === editandoId ? res.data : local)));
        } else {
          setLocales((actuales) => [...actuales, res.data]);
        }
        cancelarForm();
      } else {
        setErrorForm(res.message);
      }
    } catch (err) {
      setErrorForm(err.message || "No se pudo guardar el local");
    } finally {
      setGuardando(false);
    }
  };

  const handleEliminar = async (id) => {
    const confirmar = window.confirm("¿Seguro que quieres eliminar este local?");
    if (!confirmar) return;

    setEliminandoId(id);
    const res = await borrarLocal(id);

    if (res.success) {
      setLocales(locales.filter((v) => v.id !== id));
    } else {
      alert(res.message);
    }

    setEliminandoId(null);
  };

  const aforoMaximoDisponible = Math.max(
    1,
    ...locales.map((local) => Number(local.aforo)).filter(Number.isFinite),
  );
  const precioMaximoDisponible = Math.max(
    1,
    ...locales.map((local) => Number(local.precio)).filter(Number.isFinite),
  );
  const normalizarRango = (rango, maximo) => {
    if (!rango) return [0, maximo];
    const minimo = Math.max(0, Math.min(rango[0], maximo));
    return [minimo, Math.max(minimo, Math.min(rango[1], maximo))];
  };
  const rangoAforo = normalizarRango(rangoAforoSeleccionado, aforoMaximoDisponible);
  const rangoPrecio = normalizarRango(rangoPrecioSeleccionado, precioMaximoDisponible);
  const formatearValor = (valor) => new Intl.NumberFormat("es-CL", {
    maximumFractionDigits: 2,
  }).format(valor);

  const localesFiltrados = locales.filter((local) => {
    const coincideDisponibilidad =
      filtroDisponibilidad === "todos" ||
      (filtroDisponibilidad === "disponible" && local.disponibilidad) ||
      (filtroDisponibilidad === "no-disponible" && !local.disponibilidad);
    const aforo = Number(local.aforo);
    const precio = Number(local.precio);
    const coincideAforo =
      Number.isFinite(aforo) && aforo >= rangoAforo[0] && aforo <= rangoAforo[1];
    const coincidePrecio =
      Number.isFinite(precio) && precio >= rangoPrecio[0] && precio <= rangoPrecio[1];

    return coincideDisponibilidad && coincideAforo && coincidePrecio;
  });
  const hayFiltrosActivos =
    filtroDisponibilidad !== "todos" ||
    rangoAforo[0] > 0 ||
    rangoAforo[1] < aforoMaximoDisponible ||
    rangoPrecio[0] > 0 ||
    rangoPrecio[1] < precioMaximoDisponible;

  const renderFormulario = (esEdicion) => (
    <form onSubmit={handleSubmit} style={{ display: "grid", gap: 20 }}>
      <Typography variant="h6" component="h3">
        {esEdicion ? "Editar local" : "Nuevo local"}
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
        label="Precio"
        name="precio"
        type="number"
        inputProps={{ min: 0, step: "any" }}
        value={formData.precio}
        onChange={handleChange}
        required
        size="small"
      />
      <TextField
        label="Número de contacto"
        name="contacto"
        value={formData.contacto}
        onChange={handleChange}
        inputProps={{ minLength: 8, maxLength: 12 }}
        required
        size="small"
      />
      <TextField
        label="Dueño del local"
        name="nombreDueno"
        value={formData.nombreDueno}
        onChange={handleChange}
        required
        size="small"
      />
      <TextField
        label="Aforo"
        name="aforo"
        type="number"
        inputProps={{ min: 0, step: 1 }}
        value={formData.aforo}
        onChange={handleChange}
        required
        size="small"
      />
      <TextField
        label="Dirección"
        name="direccion"
        value={formData.direccion}
        onChange={handleChange}
        required
        size="small"
      />
      <TextField
        label="URL de imagen"
        name="imagen"
        type="url"
        value={formData.imagen}
        onChange={handleChange}
        required
        size="small"
      />
      <FormControlLabel
        control={
          <Checkbox
            name="disponibilidad"
            checked={formData.disponibilidad}
            onChange={handleChange}
          />
        }
        label="Disponible"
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
      <Typography variant="h4" component="h2" align="center" gutterBottom>
        Locales
      </Typography>
      {cargando && <Typography role="status" align="center">Cargando locales...</Typography>}
      {error && <Alert severity="error" sx={{ maxWidth: 700, mx: "auto", mb: 2 }}>{error}</Alert>}

      {!cargando && !error && locales.length === 0 && (
        <Typography align="center" sx={{ mb: 2 }}>No existen locales.</Typography>
      )}

      {!cargando && !error && locales.length > 0 && (
        <>
          <Paper variant="outlined" sx={{ maxWidth: 1050, mx: "auto", px: 1.5, py: 0.5, mb: 2, borderRadius: 2 }}>
            <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
              <Typography variant="body2" color="text.secondary">
                Filtro: {localesFiltrados.length} de {locales.length} locales
              </Typography>
              <IconButton
                aria-label={mostrarFiltros ? "Ocultar filtros de locales" : "Mostrar filtros de locales"}
                aria-expanded={mostrarFiltros}
                onClick={() => setMostrarFiltros((actual) => !actual)}
                color={mostrarFiltros || hayFiltrosActivos ? "primary" : "default"}
              >
                <SearchIcon />
              </IconButton>
            </Box>
            <Collapse in={mostrarFiltros}>
              <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", sm: "repeat(2, minmax(0, 1fr))" }, gap: 2, pb: 1.5 }}>
                <TextField
                  select
                  label="Disponibilidad"
                  value={filtroDisponibilidad}
                  onChange={(event) => setFiltroDisponibilidad(event.target.value)}
                  size="small"
                  fullWidth
                >
                  <MenuItem value="todos">Todos</MenuItem>
                  <MenuItem value="disponible">Disponible</MenuItem>
                  <MenuItem value="no-disponible">No disponible</MenuItem>
                </TextField>
                <Box sx={{ px: 1 }}>
                  <Typography id="aforo-slider-label" variant="body2" gutterBottom>
                    Aforo: {formatearValor(rangoAforo[0])} – {formatearValor(rangoAforo[1])}
                  </Typography>
                  <Slider
                    aria-labelledby="aforo-slider-label"
                    value={rangoAforo}
                    onChange={(_, value) => {
                      if (Array.isArray(value)) setRangoAforoSeleccionado(value);
                    }}
                    min={0}
                    max={aforoMaximoDisponible}
                    step={1}
                    valueLabelDisplay="auto"
                  />
                </Box>
                <Box sx={{ px: 1 }}>
                  <Typography id="precio-slider-label" variant="body2" gutterBottom>
                    Precio: {formatearValor(rangoPrecio[0])} – {formatearValor(rangoPrecio[1])}
                  </Typography>
                  <Slider
                    aria-labelledby="precio-slider-label"
                    value={rangoPrecio}
                    onChange={(_, value) => {
                      if (Array.isArray(value)) setRangoPrecioSeleccionado(value);
                    }}
                    min={0}
                    max={precioMaximoDisponible}
                    step={Math.max(0.01, precioMaximoDisponible / 100)}
                    valueLabelDisplay="auto"
                  />
                </Box>
              </Box>
            </Collapse>
          </Paper>
          {localesFiltrados.length === 0 ? (
            <Typography align="center" sx={{ mb: 3 }}>
              No hay locales que coincidan con los filtros.
            </Typography>
          ) : (
            <Box
              sx={{
                display: "grid",
                gridTemplateColumns: "repeat(3, 340px)",
                justifyContent: "center",
                alignItems: "stretch",
                gap: 3,
                mb: 3,
              }}
            >
          {localesFiltrados.map((local) => {
            const editandoEsteLocal = editandoId === local.id;

            return (
              <Card
                key={local.id}
                variant="outlined"
                sx={(theme) => ({
                  width: 340,
                  aspectRatio: editandoEsteLocal ? "auto" : "1 / 1",
                  minHeight: editandoEsteLocal ? 0 : 300,
                  display: "flex",
                  flexDirection: "column",
                  borderRadius: 3,
                  border: `1px solid ${theme.palette.brand.crimson}`,
                  boxShadow: `0 2px 8px ${alpha(theme.palette.brand.crimson, 0.16)}`,
                  animation: "localFadeIn 450ms ease-out both",
                  "@keyframes localFadeIn": {
                    from: { opacity: 0 },
                    to: { opacity: 1 },
                  },
                  "@media (prefers-reduced-motion: reduce)": {
                    animation: "none",
                  },
                  transition: "box-shadow 180ms ease",
                  "&:hover, &:focus-within": {
                    boxShadow: `0 0 20px ${alpha(theme.palette.brand.crimson, 0.55)}`,
                  },
                  "&:hover .local-card-image, &:focus-within .local-card-image": {
                    opacity: 0,
                  },
                  "&:hover .local-card-details, &:focus-within .local-card-details": {
                    opacity: 1,
                    visibility: "visible",
                  },
                })}
              >
                <Box sx={{ position: "relative", height: 150, flexShrink: 0, overflow: "hidden" }}>
                  <Box
                    className="local-card-image"
                    component="img"
                    src={local.imagen}
                    alt={`Imagen de ${local.nombre}`}
                    sx={{
                      width: "100%",
                      height: "100%",
                      objectFit: "cover",
                      transition: "opacity 180ms ease",
                    }}
                  />
                  <Box
                    className="local-card-details"
                    sx={{
                      position: "absolute",
                      inset: 0,
                      p: 1.5,
                      bgcolor: "background.paper",
                      opacity: 0,
                      visibility: "hidden",
                      overflowY: "auto",
                      transition: "opacity 180ms ease, visibility 180ms ease",
                    }}
                  >
                    <Chip
                      label={local.disponibilidad ? "Disponible" : "No disponible"}
                      color={local.disponibilidad ? "success" : "default"}
                      size="small"
                      sx={{ mb: 0.5 }}
                    />
                    <Box sx={{ display: "grid", gap: 0.5 }}>
                      <Typography variant="body2"><strong>Precio:</strong> {local.precio}</Typography>
                      <Typography variant="body2"><strong>Contacto:</strong> {local.contacto}</Typography>
                      <Typography variant="body2"><strong>Dueño:</strong> {local.nombreDueno}</Typography>
                      <Typography variant="body2"><strong>Aforo:</strong> {local.aforo}</Typography>
                    </Box>
                  </Box>
                </Box>
                <CardContent sx={{ p: 2.5, display: "flex", flex: 1, flexDirection: "column" }}>
                  {editandoEsteLocal ? (
                    renderFormulario(true)
                  ) : (
                    <>
                      <Typography variant="h5" component="h3" gutterBottom>
                        {local.nombre}
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        <strong>Dirección:</strong> {local.direccion}
                      </Typography>
                      {esAdmin && (
                        <Box sx={{ display: "flex", gap: 1, mt: 2, pt: 1.5, borderTop: 1, borderColor: "divider" }}>
                          <Button size="small" variant="outlined" onClick={() => abrirEditar(local)} sx={botonConBrillo()}>
                            Editar
                          </Button>
                          <Button
                            size="small"
                            color="error"
                            variant="outlined"
                            onClick={() => handleEliminar(local.id)}
                            disabled={eliminandoId === local.id}
                            sx={botonConBrillo("error")}
                          >
                            {eliminandoId === local.id ? "Eliminando..." : "Eliminar"}
                          </Button>
                        </Box>
                      )}
                    </>
                  )}
                </CardContent>
              </Card>
            );
          })}
            </Box>
          )}
        </>
      )}

      {esAdmin && (mostrarForm ? (
        <Paper variant="outlined" sx={{ maxWidth: 500, mx: "auto", p: 3, borderRadius: 3 }}>
          {renderFormulario(false)}
        </Paper>
      ) : (
        <Box sx={{ display: "flex", justifyContent: "center" }}>
          <Button variant="contained" onClick={abrirCrear} sx={botonConBrillo()}>
            Agregar nuevo local
          </Button>
        </Box>
      ))}
    </Box>
  );
}