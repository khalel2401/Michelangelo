import { useEffect, useState } from "react";
import Alert from "@mui/material/Alert";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Chip from "@mui/material/Chip";
import Paper from "@mui/material/Paper";
import Table from "@mui/material/Table";
import TableBody from "@mui/material/TableBody";
import TableCell from "@mui/material/TableCell";
import TableContainer from "@mui/material/TableContainer";
import TableHead from "@mui/material/TableHead";
import TableSortLabel from "@mui/material/TableSortLabel";
import TableRow from "@mui/material/TableRow";
import TextField from "@mui/material/TextField";
import Typography from "@mui/material/Typography";
import IconButton from "@mui/material/IconButton";
import Tooltip from "@mui/material/Tooltip";
import { alpha } from "@mui/material/styles";
import ImageOutlinedIcon from "@mui/icons-material/ImageOutlined";
import { visuallyHidden } from "@mui/utils";
import {
    getArticulos,
    actualizarArticulos,
    borrarArticulos,
    crearArticulos
} from "../../Services/inventarioS.js";
import { InventarioSelector } from "./inventarioSelector.jsx";

const URL_IMAGEN_ARTICULO_DEFAULT = `${import.meta.env.BASE_URL}ErrorCat.png`;

const articuloFormVacio = {
    nombre: "",
    cantidad: "",
    enUso: "0",
    precio: "0",
    imagen: "",
};

const formatearPrecio = (precio) => new Intl.NumberFormat("es-CL", {
    style: "currency",
    currency: "CLP",
    maximumFractionDigits: 2,
}).format(precio);

const botonConBrillo = (color = "primary") => (theme) => ({
    boxShadow: `0 2px 8px ${alpha(theme.palette[color].main, 0.16)}`,
    transition: "box-shadow 180ms ease, transform 180ms ease",
    "&:hover:not(.Mui-disabled)": {
        boxShadow: `0 0 20px ${alpha(theme.palette[color].main, 0.55)}`,
        transform: "translateY(-4px)",
    },
});

function ArticuloImagenPreview({ imageUrl }) {
    const [imagenActual, setImagenActual] = useState(imageUrl || URL_IMAGEN_ARTICULO_DEFAULT);

    useEffect(() => {
        setImagenActual(imageUrl || URL_IMAGEN_ARTICULO_DEFAULT);
    }, [imageUrl]);

    const manejarErrorImagen = () => {
        if (URL_IMAGEN_ARTICULO_DEFAULT && imagenActual !== URL_IMAGEN_ARTICULO_DEFAULT) {
            setImagenActual(URL_IMAGEN_ARTICULO_DEFAULT);
        } else {
            setImagenActual(null);
        }
    };

    return (
        <Tooltip
            arrow
            placement="left"
            title={
                <Box sx={{ p: 0.5 }}>
                    {imagenActual ? (
                        <Box
                            component="img"
                            src={imagenActual}
                            alt="Vista previa del artículo"
                            onError={manejarErrorImagen}
                            sx={{ display: "block", maxWidth: 280, maxHeight: 180, objectFit: "contain" }}
                        />
                    ) : (
                        <Typography variant="body2">No hay una imagen disponible para este artículo.</Typography>
                    )}
                </Box>
            }
        >
            <IconButton size="small" aria-label="Mostrar imagen del artículo">
                <ImageOutlinedIcon />
            </IconButton>
        </Tooltip>
    );
}

function descendingComparator(a, b, orderBy) {
    const valueA = a[orderBy];
    const valueB = b[orderBy];

    if (typeof valueA === "string" && typeof valueB === "string") {
        return valueB.localeCompare(valueA, undefined, { numeric: true, sensitivity: "base" });
    }

    return valueB < valueA ? -1 : valueB > valueA ? 1 : 0;
}

function getComparator(order, orderBy) {
    return order === "desc"
        ? (a, b) => descendingComparator(a, b, orderBy)
        : (a, b) => -descendingComparator(a, b, orderBy);
}

export function inventarioManager(){
    const [articulos, setArticulos] = useState([]);
    const [seleccionInventarioPrueba, setSeleccionInventarioPrueba] = useState({
        articuloIds: [],
        total: 0,
    });
    const [mostrarSelector, setMostrarSelector] = useState(false);
    const [orden, setOrden] = useState("asc");
    const [ordenPor, setOrdenPor] = useState("nombre");
    const [cargando, setCargando] = useState(true);
    const [error, setError] = useState(null);
    
    const [mostrarForm, setMostrarForm] = useState(false);
    const [editandoId, setEditandoId] = useState(null);
    const [formData, setFormData] = useState(articuloFormVacio);
    const [guardando, setGuardando] = useState(false);
    const [errorForm, setErrorForm] = useState(null);
    const [eliminandoId, setEliminandoId] = useState(null);
    const articulosOrdenados = [...articulos].sort(getComparator(orden, ordenPor));

    const handleSort = (propiedad) => {
        const mismaColumna = ordenPor === propiedad;
        setOrden(mismaColumna && orden === "asc" ? "desc" : "asc");
        setOrdenPor(propiedad);
    };

    console.log("Renderizando inventarioManager, estado actual:", {
        articulos,
        cargando,
        error,
        mostrarForm,
        editandoId,
        formData,
        guardando,
        errorForm,
        eliminandoId
    });

    useEffect(() => {
        fetchArticulos();
    }, []);

    const fetchArticulos = async () => {
        setCargando(true);
        setError(null);
        try{
            const data = await getArticulos();
            if(!data.success){
                throw new Error(data.message);
            }
            setArticulos(Array.isArray(data.data) ? data.data : []);
        } catch (err) {
            setError(err.message);
        } finally {
            setCargando(false);
        }

    }

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData((actual) => ({ ...actual, [name]: value }));
    };

    const abrirCrear = () => {
        setEditandoId(null);
        setFormData(articuloFormVacio);
        setErrorForm(null);
        setMostrarForm(true);
    };

    const abrirEditarArticulo = (articulo) => {
        setEditandoId(articulo.id);
        setFormData({
            nombre: articulo.nombre,
            cantidad: String(articulo.cantidad),
            enUso: String(articulo.enUso),
            precio: String(articulo.precio),
            imagen: articulo.imagen,
        });
        setErrorForm(null);
    };

    const cancelarForm = () => {
        setMostrarForm(false);
        setEditandoId(null);
        setFormData(articuloFormVacio);
        setErrorForm(null);
    };

    const handleSubmitArticulo = async (e) => {
        e.preventDefault();
        setGuardando(true);
        setErrorForm(null);

        const datosArticulo = {
            ...formData,
            cantidad: Number(formData.cantidad),
            enUso: Number(formData.enUso),
            precio: Number(formData.precio),
            imagen: formData.imagen.trim(),
        };

        try {
            const res = editandoId 
            ? await actualizarArticulos(editandoId, datosArticulo) 
            : await crearArticulos(datosArticulo);

            if (res.success) {
                if (editandoId){
                    setArticulos((actuales) => actuales.map((articulo) => (articulo.id === editandoId ? res.data : articulo)));
                } else {
                    setArticulos((actuales) => [...actuales, res.data]);
                }
                cancelarForm();
            } else {
                setErrorForm(res.message);
            }
        } catch (err) {
            setErrorForm(err.message || "no se pudo guardar el articulo");
        } finally {
            setGuardando(false);
        }
    };

    const handleEliminar = async (id) => {
        const confirmar = window.confirm("¿Seguro que quieres eliminar el articulo?");
        if (!confirmar) return;

        setEliminandoId(id);
        const res = await borrarArticulos(id);

        if (res.success) {
            setArticulos(articulos.filter((v) => v.id !== id));
        } else {
            alert(res.message);
        }

        setEliminandoId(null);
    };

    const renderFormulario = (esEdicion) => (
        <Box component="form" onSubmit={handleSubmitArticulo} sx={{ display: "grid", gap: 1.5 }}>
            <Typography variant="h6" component="h3">
                {esEdicion ? "Editar artículo" : "Nuevo artículo"}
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
                label="Cantidad total"
                name="cantidad"
                type="number"
                inputProps={{ min: 1, step: 1 }}
                value={formData.cantidad}
                onChange={handleChange}
                required
                size="small"
            />
            <TextField
                label="Cantidad en uso"
                name="enUso"
                type="number"
                inputProps={{ min: 0, max: formData.cantidad || undefined, step: 1 }}
                value={formData.enUso}
                onChange={handleChange}
                required
                size="small"
            />
            <TextField
                label="Precio"
                name="precio"
                type="number"
                inputProps={{ min: 0, step: "0.01" }}
                value={formData.precio}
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
            <Box sx={{ display: "flex", gap: 1 }}>
                <Button type="submit" variant="contained" disabled={guardando} sx={botonConBrillo()}>
                    {guardando ? "Guardando..." : "Guardar"}
                </Button>
                <Button type="button" onClick={cancelarForm} disabled={guardando} sx={botonConBrillo()}>
                    Cancelar
                </Button>
            </Box>
        </Box>
    );

    return (
        <Box sx={{ width: "100%", py: 2 }}>
            <Typography variant="h4" component="h2" align="center" gutterBottom>
                Inventario
            </Typography>
            <Paper variant="outlined" sx={{ maxWidth: 800, mx: "auto", p: 2, mb: 3 }}>
                <Typography variant="h6" component="h3" gutterBottom>
                    Prueba del selector de inventario
                </Typography>
                <TextField
                    label="Selección devuelta"
                    value={JSON.stringify(seleccionInventarioPrueba)}
                    slotProps={{ input: { readOnly: true } }}
                    multiline
                    minRows={2}
                    fullWidth
                />
                <Box sx={{ display: "flex", justifyContent: "flex-end", gap: 1, mt: 1.5 }}>
                    <Button
                        variant="outlined"
                        onClick={() => setSeleccionInventarioPrueba({ articuloIds: [], total: 0 })}
                        disabled={seleccionInventarioPrueba.articuloIds.length === 0}
                    >
                        Clear
                    </Button>
                    <Button variant="contained" onClick={() => setMostrarSelector(true)}>
                        Test
                    </Button>
                </Box>
            </Paper>
            {cargando && <Typography role="status" align="center">Cargando artículos...</Typography>}
            {error && <Alert severity="error" sx={{ maxWidth: 700, mx: "auto", mb: 2 }}>{error}</Alert>}

            {!cargando && !error && articulos.length === 0 && (
                <Typography align="center" sx={{ mb: 2 }}>No hay artículos ingresados.</Typography>
            )}

            {!cargando && !error && articulos.length > 0 && (
                <TableContainer component={Paper} variant="outlined" sx={{ mb: 3, overflowX: "auto" }}>
                    <Table aria-label="Artículos del inventario">
                        <TableHead>
                            <TableRow>
                                {[
                                    { id: "nombre", label: "Artículo" },
                                    { id: "imagen", label: "Imagen", sortable: false },
                                    { id: "cantidad", label: "Cantidad" },
                                    { id: "precio", label: "Precio" },
                                    { id: "enUso", label: "Estado" },
                                ].map((columna) => columna.sortable === false ? (
                                    <TableCell key={columna.id} align="center">{columna.label}</TableCell>
                                ) : (
                                    <TableCell key={columna.id} align={["cantidad", "precio"].includes(columna.id) ? "right" : "left"} sortDirection={ordenPor === columna.id ? orden : false}>
                                        <TableSortLabel
                                            active={ordenPor === columna.id}
                                            direction={ordenPor === columna.id ? orden : "asc"}
                                            onClick={() => handleSort(columna.id)}
                                        >
                                            {columna.label}
                                            {ordenPor === columna.id && (
                                                <Box component="span" sx={visuallyHidden}>
                                                    {orden === "desc" ? "orden descendente" : "orden ascendente"}
                                                </Box>
                                            )}
                                        </TableSortLabel>
                                    </TableCell>
                                ))}
                                <TableCell align="right">Acciones</TableCell>
                            </TableRow>
                        </TableHead>
                        <TableBody>
                            {articulosOrdenados.map((articulo) => {
                                const editandoEsteArticulo = editandoId === articulo.id;

                                if (editandoEsteArticulo) {
                                    return (
                                        <TableRow key={articulo.id}>
                                            <TableCell colSpan={6}>
                                                {renderFormulario(true)}
                                            </TableCell>
                                        </TableRow>
                                    );
                                }

                                return (
                                    <TableRow key={articulo.id} hover>
                                        <TableCell component="th" scope="row">
                                            {articulo.nombre}
                                        </TableCell>
                                        <TableCell align="center">
                                            <ArticuloImagenPreview imageUrl={articulo.imagen} />
                                        </TableCell>
                                        <TableCell align="right">{articulo.cantidad}</TableCell>
                                        <TableCell align="right">{formatearPrecio(articulo.precio)}</TableCell>
                                        <TableCell>
                                            <Chip
                                                label={`En uso: ${articulo.enUso} / ${articulo.cantidad}`}
                                                color={
                                                    articulo.enUso >= articulo.cantidad
                                                        ? "error"
                                                        : articulo.enUso > 0
                                                            ? "success"
                                                            : "default"
                                                }
                                                size="small"
                                            />
                                        </TableCell>
                                        <TableCell align="right">
                                            <Box sx={{ display: "inline-flex", gap: 1 }}>
                                                <Button size="small" variant="outlined" onClick={() => abrirEditarArticulo(articulo)} sx={botonConBrillo()}>
                                                    Editar
                                                </Button>
                                                <Button
                                                    size="small"
                                                    color="error"
                                                    variant="outlined"
                                                    onClick={() => handleEliminar(articulo.id)}
                                                    disabled={eliminandoId === articulo.id}
                                                    sx={botonConBrillo("error")}
                                                >
                                                    {eliminandoId === articulo.id ? "Eliminando..." : "Eliminar"}
                                                </Button>
                                            </Box>
                                        </TableCell>
                                    </TableRow>
                                );
                            })}
                        </TableBody>
                    </Table>
                </TableContainer>
            )}

            {mostrarForm ? (
                <Paper variant="outlined" sx={{ maxWidth: 500, mx: "auto", p: 3, borderRadius: 3 }}>
                    {renderFormulario(false)}
                </Paper>
            ) : (
                <Box sx={{ display: "flex", justifyContent: "center" }}>
                    <Button variant="contained" onClick={abrirCrear} sx={botonConBrillo()}>
                        Agregar artículo
                    </Button>
                </Box>
            )}
            <InventarioSelector
                open={mostrarSelector}
                onClose={() => setMostrarSelector(false)}
                onConfirm={setSeleccionInventarioPrueba}
            />
        </Box>
    );
}