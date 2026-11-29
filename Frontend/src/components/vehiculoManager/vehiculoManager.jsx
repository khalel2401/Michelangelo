import { useEffect, useState } from "react";
import { 
    getVehiculos,
    crearVehiculo,
    actualizarVehiculo,
    borrarVehiculo
} from "../../Services/vehiculoS.js";
import { VehiculoSelector } from "./vehiculoSelector.jsx";
import Typography from "@mui/material/Typography";
import Alert from "@mui/material/Alert";
import Table from "@mui/material/Table";
import Paper from "@mui/material/Paper";
import TableBody from "@mui/material/TableBody";
import TableContainer from "@mui/material/TableContainer";
import TableCell from "@mui/material/TableCell";
import TableHead from "@mui/material/TableHead";
import TablePagination from "@mui/material/TablePagination";
import TableRow from "@mui/material/TableRow";
import TableSortLabel from "@mui/material/TableSortLabel";
import Chip from "@mui/material/Chip";
import Button from "@mui/material/Button";
import Box from "@mui/material/Box";
import TextField from "@mui/material/TextField";
import FormControlLabel from "@mui/material/FormControlLabel";
import Checkbox from "@mui/material/Checkbox";
import { alpha } from "@mui/material/styles";
import Switch from "@mui/material/Switch";
import FilterListIcon from "@mui/icons-material/FilterList";
import IconButton from "@mui/material/IconButton";
import Tooltip from "@mui/material/Tooltip";
import ImageOutlinedIcon from "@mui/icons-material/ImageOutlined";
import { visuallyHidden } from "@mui/utils";


const URL_IMAGEN_VEHICULO_DEFAULT = `${import.meta.env.BASE_URL}ErrorCat.png`;

const vehiculoFormVacio ={
    marca: "", 
    modelo: "", 
    patente: "", 
    disponible: true,
    precio: "0",
    imagen: "",
};

const formatearPrecio = (precio) => new Intl.NumberFormat("es-CL", {
    style: "currency",
    currency: "CLP",
}).format(precio);

const botonConBrillo = (color = "primary") => (theme) => ({
    boxShadow: `0 2px 8px ${alpha(theme.palette[color].main, 0.16)}`,
    transition: "box-shadow 180ms ease, transform 180ms ease",
    "&:hover:not(.Mui-disabled)": {
        boxShadow: `0 0 20px ${alpha(theme.palette[color].main, 0.55)}`,
        transform: "translateY(-4px)",
    },
});

function VehiculoImagenPreview({ imageUrl }) {
    const [imagenActual, setImagenActual] = useState(imageUrl || URL_IMAGEN_VEHICULO_DEFAULT);

    useEffect(() => {
        setImagenActual(imageUrl || URL_IMAGEN_VEHICULO_DEFAULT);
    }, [imageUrl]);

    const manejarErrorImagen = () => {
        if (URL_IMAGEN_VEHICULO_DEFAULT && imagenActual !== URL_IMAGEN_VEHICULO_DEFAULT) {
            setImagenActual(URL_IMAGEN_VEHICULO_DEFAULT);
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
                            alt="Vista previa del vehículo"
                            onError={manejarErrorImagen}
                            sx={{ display: "block", maxWidth: 280, maxHeight: 180, objectFit: "contain" }}
                        />
                    ) : (
                        <Typography variant="body2">No hay una imagen disponible para este vehículo.</Typography>
                    )}
                </Box>
            }
        >
            <IconButton size="small" aria-label="Mostrar imagen del vehículo">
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

export function vehiculoManager() {
    const [vehiculos, setVehiculos] = useState([]);
    const [seleccionVehiculoPrueba, setSeleccionVehiculoPrueba] = useState(null);
    const [mostrarSelector, setMostrarSelector] = useState(false);
    const [orden, setOrden] = useState("asc");
    const [ordenPor, setOrdenPor] = useState("patente");
    const [cargando, setCargando] = useState(true);  
    const [error, setError] = useState(null);
      
    const [mostrarForm, setMostrarForm] = useState(false);
    const [editandoId, setEditandoId] = useState(null);
    const [formData, setFormData] = useState(vehiculoFormVacio);
    const [guardando, setGuardando] = useState(false);
    const [errorForm, setErrorForm] = useState(null);
    const [eliminandoId, setEliminandoId] = useState(null);
    const vehiculosOrdenados = [...vehiculos].sort(getComparator(orden, ordenPor));

    const handleSort = (propiedad) => {
        const mismaColumna = ordenPor === propiedad;
        setOrden(mismaColumna && orden === "asc" ? "desc" : "asc");
        setOrdenPor(propiedad);
    };

    console.log("Renderizando vehiculoManager, estado actual:", {
        vehiculos,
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
        fetchVehiculos();
    }, []);

    const fetchVehiculos = async () => {
        setCargando(true);
        setError(null);
        try{
            const data = await getVehiculos();
            if(!data.success){
                throw new Error(data.message);
            }
            setVehiculos(Array.isArray(data.data) ? data.data : []);
        } catch (err) {
            setError(err.message);
        } finally {
            setCargando(false);
        }
    };

    const handleChange = (e) => {
        const { name, value, type, checked} = e.target;
        setFormData((prevFormData) => ({
            ...prevFormData,
            [name]: type === "checkbox" ? checked : value,
        }));

    };

    const abrirCrear = () => {
        setEditandoId(null);
        setFormData(vehiculoFormVacio);
        setErrorForm(null);
        setMostrarForm(true);
    };

    const abrirEditarVehiculo = (vehiculo) => {
        setEditandoId(vehiculo.id);
        setFormData({
            marca: vehiculo.marca, 
            modelo: vehiculo.modelo, 
            patente: vehiculo.patente, 
            disponible: vehiculo.disponible,
            precio: String(vehiculo.precio),
            imagen: vehiculo.imagen,
        });
        setErrorForm(null);
    };

    const cancelarForm = () => {
        setMostrarForm(false);
        setEditandoId(null);
        setFormData(vehiculoFormVacio);
        setErrorForm(null);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setGuardando(true);
        setErrorForm(null);

        const vehiculoData = {
            ...formData,
            disponible: formData.disponible === "true" || formData.disponible === true,
            precio: Number(formData.precio),
            imagen: formData.imagen.trim(),
        };
        
        try {
            const response = editandoId
                ? await actualizarVehiculo(editandoId, vehiculoData)
                : await crearVehiculo(vehiculoData);
                
            if (response.success) {
                if (editandoId) {
                    setVehiculos((prevVehiculos) =>
                        prevVehiculos.map((vehiculo) =>
                            vehiculo.id === editandoId ? response.data : vehiculo
                        )
                    );
                } else {
                    setVehiculos((prevVehiculos) => [...prevVehiculos, response.data]);
                }
                cancelarForm();
            } else {
                setErrorForm(response.message || "Error al guardar el vehículo");
            }
        } catch (err) {
            setErrorForm(err.message || "Error al guardar el vehículo");
        } finally {
            setGuardando(false);
        }
    };

    const handleDelete = async (id) => {
        const confirmar = window.confirm("¿Estás seguro de que deseas eliminar este vehículo?");
        if (!confirmar) return;
        
        setEliminandoId(id);
        const response = await borrarVehiculo(id);
        if (response.success) {
            setVehiculos((prevVehiculos) => prevVehiculos.filter((vehiculo) => vehiculo.id !== id));
        } else {
            alert(response.message || "Error al eliminar el vehículo");
        }
        setEliminandoId(null);
    };

    const renderformulario = (esEdicion) => (
        <Box component="form" onSubmit={handleSubmit} sx={{ mt: 2 }}>
            <Typography variant="h6" component="h6">
                {esEdicion ? "Editar Vehículo" : "Crear Vehículo"}
            </Typography>
            {errorForm && <Alert severity="error">{errorForm}</Alert>}
            <TextField
                label="Marca"
                name="marca"
                value={formData.marca}
                onChange={handleChange}
                required
                size="small"
            />
            <TextField
                label="Modelo"
                name="modelo"
                value={formData.modelo}
                onChange={handleChange}
                required
                size="small"
            />
            <TextField
                label="Patente"
                name="patente"
                value={formData.patente}
                onChange={handleChange}
                required
                size="small"
            />
            <TextField
                label="Precio"
                name="precio"
                type="number"
                inputProps={{ min: 0, step: 1 }}
                value={formData.precio}
                onChange={handleChange}
                required
                size="small"
            />
            <TextField
                label="URL de imagen"
                name="imagen"
                type="url"
                inputProps={{ maxLength: 2048 }}
                value={formData.imagen}
                onChange={handleChange}
                required
                size="small"
            />
            <FormControlLabel
                control={
                    <Checkbox
                        checked={formData.disponible}
                        onChange={handleChange}
                        name="disponible"
                    />
                }
                label="Disponible"
            />
            <Box sx={{ display: "flex", gap: 1 }}>
                <Button type="submit" variant="contained" disabled={guardando} sx={botonConBrillo()}>
                    {guardando ? "Guardando..." : esEdicion ? "Actualizar" : "Crear"}
                </Button>
                <Button type="button" onClick={cancelarForm} disabled={guardando} sx={botonConBrillo("secondary")}>
                    Cancelar
                </Button>
            </Box>
        </Box>
    );
            


    return (
        <Box sx={{ width: "100%", py: 2 }}>
            <Typography variant="h4" component="h2" align="center" gutterBottom>
                Vehículos Disponibles
            </Typography>
            <Paper variant="outlined" sx={{ maxWidth: 800, mx: "auto", p: 2, mb: 3 }}>
                <Typography variant="h6" component="h3" gutterBottom>
                    Prueba del selector de vehículos
                </Typography>
                <TextField
                    label="Selección devuelta"
                    value={JSON.stringify(seleccionVehiculoPrueba)}
                    slotProps={{ input: { readOnly: true } }}
                    fullWidth
                />
                <Box sx={{ display: "flex", justifyContent: "flex-end", gap: 1, mt: 1.5 }}>
                    <Button
                        variant="outlined"
                        onClick={() => setSeleccionVehiculoPrueba(null)}
                        disabled={seleccionVehiculoPrueba === null}
                    >
                        Clear
                    </Button>
                    <Button variant="contained" onClick={() => setMostrarSelector(true)}>
                        Test
                    </Button>
                </Box>
            </Paper>
            {error && <Alert severity="error" sx={{ maxWidth: 700, mx: "auto", mb: 2 }}>{error}</Alert>}
            {cargando && <Typography role="status" align="center">Cargando vehículos...</Typography>}

            {!cargando && !error && vehiculos.length === 0 && (
                <Typography align="center">No hay vehículos ingresados.</Typography>
            )}

            {!cargando && !error && vehiculos.length > 0 && (
                <TableContainer component={Paper} variant="outlined" sx={{ mb: 3, overflowX: "auto" }}>
                    <Table aria-label="Vehiculos">
                        
                        <TableHead>
                            <TableRow>
                                {[
                                    { id: "patente", label: "Vehículo" },
                                    { id: "imagen", label: "Imagen", sortable: false },
                                    { id: "marca", label: "Marca" },
                                    { id: "modelo", label: "Modelo" },
                                    { id: "precio", label: "Precio" },
                                    { id: "disponible", label: "Estado" },
                                ].map((columna) => columna.sortable === false ? (
                                    <TableCell key={columna.id} align="center">{columna.label}</TableCell>
                                ) : (
                                    <TableCell key={columna.id} sortDirection={ordenPor === columna.id ? orden : false}>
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
                            {vehiculosOrdenados.map((vehiculo) => {
                                const editandoVehiculo = editandoId === vehiculo.id;

                                if(editandoVehiculo){
                                    return (
                                        <TableRow key={vehiculo.id}>
                                            <TableCell colSpan={7}>
                                                {renderformulario(true)}
                                            </TableCell>
                                        </TableRow>
                                    );
                                }
                                return (
                                    <TableRow key={vehiculo.id} hover>
                                        <TableCell>{vehiculo.patente}</TableCell>
                                        <TableCell align="center">
                                            <VehiculoImagenPreview imageUrl={vehiculo.imagen} />
                                        </TableCell>
                                        <TableCell>{vehiculo.marca}</TableCell>
                                        <TableCell>{vehiculo.modelo}</TableCell>
                                        <TableCell align="right">{formatearPrecio(vehiculo.precio)}</TableCell>
                                        <TableCell>
                                            <Chip
                                                label={vehiculo.disponible ? "Disponible" : "No Disponible"}
                                                color={vehiculo.disponible ? "success" : "error"}
                                                size="small"
                                            />
                                        </TableCell>
                                        <TableCell align="right">
                                            <Button 
                                                size="small"
                                                variant="outlined" 
                                                onClick={() => abrirEditarVehiculo(vehiculo)} 
                                                sx={botonConBrillo()}
                                            >
                                                Editar
                                            </Button>
                                            <Button 
                                                size="small"
                                                variant="outlined" 
                                                color="error"
                                                onClick={() => handleDelete(vehiculo.id)} 
                                                disabled={eliminandoId === vehiculo.id}
                                                sx={botonConBrillo("error")}
                                            >
                                                {eliminandoId === vehiculo.id ? "Eliminando..." : "Eliminar"}
                                            </Button>
                                        </TableCell>
                                    </TableRow>
                                );
                            })}
                        </TableBody>

                    </Table>
                </TableContainer>
            )}

            {mostrarForm ? (
                <Paper variant="outlined" sx={{ maxWidth: 700, mx: "auto", p: 2 }}>
                    {renderformulario(false)}
                </Paper>
            ) : (
                <Box sx={{ display: "flex", justifyContent: "center", mb: 2 }}>
                    <Button variant="contained" onClick={abrirCrear} sx={botonConBrillo()}>
                        Crear Nuevo Vehículo
                    </Button>
                </Box>
            )}
            <VehiculoSelector
                open={mostrarSelector}
                onClose={() => setMostrarSelector(false)}
                onConfirm={setSeleccionVehiculoPrueba}
            />
        </Box>
    );
};