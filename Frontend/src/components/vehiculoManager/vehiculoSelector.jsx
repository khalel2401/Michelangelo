import { useEffect, useState } from "react";
import Alert from "@mui/material/Alert";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Card from "@mui/material/Card";
import CardContent from "@mui/material/CardContent";
import Chip from "@mui/material/Chip";
import CircularProgress from "@mui/material/CircularProgress";
import Dialog from "@mui/material/Dialog";
import DialogActions from "@mui/material/DialogActions";
import DialogContent from "@mui/material/DialogContent";
import DialogTitle from "@mui/material/DialogTitle";
import FormControlLabel from "@mui/material/FormControlLabel";
import Paper from "@mui/material/Paper";
import Radio from "@mui/material/Radio";
import Typography from "@mui/material/Typography";
import { getVehiculos } from "../../Services/vehiculoS.js";

const URL_IMAGEN_VEHICULO_DEFAULT = `${import.meta.env.BASE_URL}ErrorCat.png`;

const formatearPrecio = (precio) => new Intl.NumberFormat("es-CL", {
    style: "currency",
    currency: "CLP",
}).format(precio);

function ImagenVehiculo({ imageUrl, patente }) {
    const [imagenActual, setImagenActual] = useState(imageUrl || URL_IMAGEN_VEHICULO_DEFAULT);

    useEffect(() => {
        setImagenActual(imageUrl || URL_IMAGEN_VEHICULO_DEFAULT);
    }, [imageUrl]);

    const manejarErrorImagen = () => {
        if (imagenActual !== URL_IMAGEN_VEHICULO_DEFAULT) {
            setImagenActual(URL_IMAGEN_VEHICULO_DEFAULT);
        } else {
            setImagenActual(null);
        }
    };

    return (
        <Box
            sx={{
                height: 150,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                bgcolor: imagenActual === URL_IMAGEN_VEHICULO_DEFAULT ? "grey.900" : "action.hover",
                overflow: "hidden",
            }}
        >
            {imagenActual ? (
                <Box
                    component="img"
                    src={imagenActual}
                    alt={`Imagen del vehículo ${patente}`}
                    onError={manejarErrorImagen}
                    sx={{ width: "100%", height: "100%", objectFit: "contain" }}
                />
            ) : (
                <Typography variant="body2" color="text.secondary">
                    Imagen no disponible
                </Typography>
            )}
        </Box>
    );
}

export function VehiculoSelector({ open, onClose, onConfirm }) {
    const [vehiculos, setVehiculos] = useState([]);
    const [vehiculoSeleccionadoId, setVehiculoSeleccionadoId] = useState(null);
    const [cargando, setCargando] = useState(false);
    const [error, setError] = useState(null);

    useEffect(() => {
        if (!open) {
            setVehiculoSeleccionadoId(null);
            return undefined;
        }

        let activo = true;

        const cargarVehiculos = async () => {
            setCargando(true);
            setError(null);

            try {
                const response = await getVehiculos();
                if (!response.success) {
                    throw new Error(response.message || "No se pudieron cargar los vehículos.");
                }

                if (activo) {
                    setVehiculos(Array.isArray(response.data) ? response.data : []);
                }
            } catch (err) {
                if (activo) {
                    setError(err.message || "No se pudieron cargar los vehículos.");
                }
            } finally {
                if (activo) {
                    setCargando(false);
                }
            }
        };

        cargarVehiculos();

        return () => {
            activo = false;
        };
    }, [open]);

    const confirmarSeleccion = () => {
        if (!vehiculoSeleccionado || !vehiculoSeleccionado.disponible) {
            return;
        }

        onConfirm({
            vehiculoId: vehiculoSeleccionado.id,
            total: Number(vehiculoSeleccionado.precio || 0),
        });
        onClose();
    };

    const vehiculoSeleccionado = vehiculos.find(
        (vehiculo) => vehiculo.id === vehiculoSeleccionadoId
    );

    return (
        <Dialog open={open} onClose={onClose} fullWidth maxWidth="lg">
            <DialogTitle>Seleccionar un vehículo</DialogTitle>
            <DialogContent dividers sx={{ overflowX: "hidden", px: { xs: 1.5, sm: 3 } }}>
                <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                    Selecciona un vehículo y confirma para devolver su ID y el precio total.
                </Typography>

                {cargando && (
                    <Box sx={{ display: "flex", justifyContent: "center", alignItems: "center", gap: 1, py: 4 }}>
                        <CircularProgress size={24} />
                        <Typography role="status">Cargando vehículos...</Typography>
                    </Box>
                )}

                {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

                {!cargando && !error && vehiculos.length === 0 && (
                    <Typography align="center" sx={{ py: 4 }}>
                        No hay vehículos disponibles para seleccionar.
                    </Typography>
                )}

                {!cargando && !error && vehiculos.length > 0 && (
                    <Box
                        sx={{
                            display: "grid",
                            gridTemplateColumns: { xs: "minmax(0, 1fr)", lg: "minmax(0, 2fr) minmax(240px, 1fr)" },
                            gap: 2,
                            minWidth: 0,
                        }}
                    >
                        <Box
                            sx={{
                                display: "grid",
                                gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 220px), 1fr))",
                                alignContent: "start",
                                gap: 2,
                                width: "100%",
                                minWidth: 0,
                                p: 0.5,
                            }}
                        >
                            {vehiculos.map((vehiculo) => {
                                const seleccionado = vehiculoSeleccionadoId === vehiculo.id;

                                return (
                                    <Card
                                        key={vehiculo.id}
                                        variant="outlined"
                                        sx={{
                                            display: "flex",
                                            flexDirection: "column",
                                            width: "100%",
                                            minWidth: 0,
                                            borderColor: seleccionado ? "primary.main" : "divider",
                                            borderWidth: seleccionado ? 2 : 1,
                                        }}
                                    >
                                        <ImagenVehiculo imageUrl={vehiculo.imagen} patente={vehiculo.patente} />
                                        <CardContent sx={{ flexGrow: 1 }}>
                                            <Typography variant="subtitle1" component="h3" sx={{ overflowWrap: "anywhere" }}>
                                                {vehiculo.marca} {vehiculo.modelo}
                                            </Typography>
                                            <Typography variant="body2" color="text.secondary">
                                                Patente: {vehiculo.patente}
                                            </Typography>
                                            <Typography variant="body2" color="text.secondary">
                                                Precio: {formatearPrecio(vehiculo.precio)}
                                            </Typography>
                                            <Chip
                                                label={vehiculo.disponible ? "Disponible" : "No disponible"}
                                                color={vehiculo.disponible ? "success" : "error"}
                                                size="small"
                                                sx={{
                                                    mt: 1,
                                                    maxWidth: "100%",
                                                    height: "auto",
                                                    "& .MuiChip-label": {
                                                        display: "block",
                                                        whiteSpace: "normal",
                                                        textAlign: "center",
                                                        py: 0.5,
                                                    },
                                                }}
                                            />
                                        </CardContent>
                                        <FormControlLabel
                                            control={
                                                <Radio
                                                    checked={seleccionado}
                                                    disabled={!vehiculo.disponible}
                                                    onChange={() => setVehiculoSeleccionadoId(vehiculo.id)}
                                                />
                                            }
                                            label={
                                                !vehiculo.disponible
                                                    ? "No disponible"
                                                    : seleccionado
                                                        ? "Seleccionado"
                                                        : "Elegir vehículo"
                                            }
                                            sx={{
                                                mx: 1,
                                                mt: 0,
                                                mb: 1,
                                                "& .MuiFormControlLabel-label": {
                                                    whiteSpace: "normal",
                                                    lineHeight: 1.2,
                                                },
                                            }}
                                        />
                                    </Card>
                                );
                            })}
                        </Box>

                        <Paper variant="outlined" sx={{ p: 2, alignSelf: "start", minWidth: 0, overflowWrap: "anywhere" }}>
                            <Typography variant="h6" component="h2" gutterBottom>
                                Vehículo seleccionado
                            </Typography>
                            {vehiculoSeleccionado ? (
                                <>
                                    <Typography>{vehiculoSeleccionado.marca} {vehiculoSeleccionado.modelo}</Typography>
                                    <Typography variant="body2" color="text.secondary">
                                        Patente: {vehiculoSeleccionado.patente}
                                    </Typography>
                                    <Typography variant="body2" color="text.secondary">
                                        ID: {vehiculoSeleccionado.id}
                                    </Typography>
                                    <Typography variant="body2" color="text.secondary">
                                        Precio total: {formatearPrecio(vehiculoSeleccionado.precio)}
                                    </Typography>
                                </>
                            ) : (
                                <Typography variant="body2" color="text.secondary">
                                    Elige un vehículo para continuar.
                                </Typography>
                            )}
                        </Paper>
                    </Box>
                )}
            </DialogContent>
            <DialogActions>
                <Button onClick={onClose}>Cancelar</Button>
                <Button
                    variant="contained"
                    onClick={confirmarSeleccion}
                    disabled={cargando || !vehiculoSeleccionado?.disponible}
                >
                    Confirmar vehículo
                </Button>
            </DialogActions>
        </Dialog>
    );
}
