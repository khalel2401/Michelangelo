import { useEffect, useState } from "react";
import Alert from "@mui/material/Alert";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Card from "@mui/material/Card";
import CardContent from "@mui/material/CardContent";
import Checkbox from "@mui/material/Checkbox";
import Chip from "@mui/material/Chip";
import CircularProgress from "@mui/material/CircularProgress";
import Dialog from "@mui/material/Dialog";
import DialogActions from "@mui/material/DialogActions";
import DialogContent from "@mui/material/DialogContent";
import DialogTitle from "@mui/material/DialogTitle";
import FormControlLabel from "@mui/material/FormControlLabel";
import Paper from "@mui/material/Paper";
import Typography from "@mui/material/Typography";
import { getArticulos } from "../../Services/inventarioS.js";

const URL_IMAGEN_ARTICULO_DEFAULT = `${import.meta.env.BASE_URL}ErrorCat.png`;
const IDS_ARTICULOS_VACIOS = [];

const formatearPrecio = (precio) => new Intl.NumberFormat("es-CL", {
    style: "currency",
    currency: "CLP",
    maximumFractionDigits: 2,
}).format(precio);

function resolverImagenArticulo(imageUrl) {
    return typeof imageUrl === "string" && imageUrl.trim()
        ? imageUrl.trim()
        : URL_IMAGEN_ARTICULO_DEFAULT;
}

function ImagenArticulo({ imageUrl, nombre }) {
    const [imagenActual, setImagenActual] = useState(() => resolverImagenArticulo(imageUrl));

    useEffect(() => {
        setImagenActual(resolverImagenArticulo(imageUrl));
    }, [imageUrl]);

    const manejarErrorImagen = () => {
        if (URL_IMAGEN_ARTICULO_DEFAULT && imagenActual !== URL_IMAGEN_ARTICULO_DEFAULT) {
            setImagenActual(URL_IMAGEN_ARTICULO_DEFAULT);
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
                bgcolor: imagenActual === URL_IMAGEN_ARTICULO_DEFAULT ? "grey.900" : "action.hover",
                overflow: "hidden",
            }}
        >
            {imagenActual ? (
                <Box
                    component="img"
                    src={imagenActual}
                    alt={`Imagen de ${nombre}`}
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

export function InventarioSelector({
    open,
    onClose,
    onConfirm,
    initialSelectedIds = IDS_ARTICULOS_VACIOS,
}) {
    const [articulos, setArticulos] = useState([]);
    const [articulosSeleccionados, setArticulosSeleccionados] = useState([]);
    const [cargando, setCargando] = useState(false);
    const [error, setError] = useState(null);

    useEffect(() => {
        if (!open) {
            setArticulosSeleccionados([]);
            return undefined;
        }

        setArticulosSeleccionados(initialSelectedIds);
        let activo = true;

        const cargarArticulos = async () => {
            setCargando(true);
            setError(null);

            try {
                const response = await getArticulos();
                if (!response.success) {
                    throw new Error(response.message || "No se pudieron cargar los artículos.");
                }

                if (activo) {
                    setArticulos(Array.isArray(response.data) ? response.data : []);
                }
            } catch (err) {
                if (activo) {
                    setError(err.message || "No se pudieron cargar los artículos.");
                }
            } finally {
                if (activo) {
                    setCargando(false);
                }
            }
        };

        cargarArticulos();

        return () => {
            activo = false;
        };
    }, [open, initialSelectedIds]);

    const alternarArticulo = (id) => {
        setArticulosSeleccionados((seleccionados) =>
            seleccionados.includes(id)
                ? seleccionados.filter((articuloId) => articuloId !== id)
                : [...seleccionados, id]
        );
    };

    const articulosEnCarrito = articulos.filter((articulo) =>
        articulosSeleccionados.includes(articulo.id)
    );
    const totalSeleccion = articulosEnCarrito.reduce(
        (suma, articulo) => suma + Number(articulo.precio || 0),
        0
    );

    const confirmarSeleccion = () => {
        if (articulosSeleccionados.length === 0) {
            return;
        }

        onConfirm({
            articuloIds: [...articulosSeleccionados],
            total: totalSeleccion,
        });
        onClose();
    };

    return (
        <Dialog open={open} onClose={onClose} fullWidth maxWidth="lg">
            <DialogTitle>Seleccionar artículos del inventario</DialogTitle>
            <DialogContent dividers sx={{ overflowX: "hidden", px: { xs: 1.5, sm: 3 } }}>
                <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                    Marca los artículos que quieras agregar al carrito y confirma para devolver sus IDs y el total.
                </Typography>
                {cargando && (
                    <Box sx={{ display: "flex", justifyContent: "center", alignItems: "center", gap: 1, py: 4 }}>
                        <CircularProgress size={24} />
                        <Typography role="status">Cargando artículos...</Typography>
                    </Box>
                )}

                {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

                {!cargando && !error && articulos.length === 0 && (
                    <Typography align="center" sx={{ py: 4 }}>
                        No hay artículos disponibles para seleccionar.
                    </Typography>
                )}

                {!cargando && !error && articulos.length > 0 && (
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
                            {articulos.map((articulo) => {
                                const seleccionado = articulosSeleccionados.includes(articulo.id);
                                const stockCompletoEnUso = articulo.enUso >= articulo.cantidad;

                                return (
                                    <Card
                                        key={articulo.id}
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
                                        <ImagenArticulo imageUrl={articulo.imagen} nombre={articulo.nombre} />
                                        <CardContent sx={{ flexGrow: 1 }}>
                                            <Typography variant="subtitle1" component="h3" sx={{ overflowWrap: "anywhere" }}>
                                                {articulo.nombre}
                                            </Typography>
                                            <Typography variant="body2" color="text.secondary">
                                                Cantidad: {articulo.cantidad}
                                            </Typography>
                                            <Typography variant="body2" color="text.secondary">
                                                Precio: {formatearPrecio(articulo.precio)}
                                            </Typography>
                                            <Chip
                                                label={`En uso: ${articulo.enUso} / ${articulo.cantidad}`}
                                                color={
                                                    stockCompletoEnUso
                                                        ? "error"
                                                        : articulo.enUso > 0
                                                            ? "success"
                                                            : "default"
                                                }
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
                                                <Checkbox
                                                    checked={seleccionado}
                                                    disabled={stockCompletoEnUso}
                                                    onChange={() => alternarArticulo(articulo.id)}
                                                />
                                            }
                                            label={
                                                stockCompletoEnUso
                                                    ? "Todo el stock está en uso"
                                                    : seleccionado
                                                        ? "En el carrito"
                                                        : "Agregar al carrito"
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
                                Carrito ({articulosEnCarrito.length})
                            </Typography>
                            {articulosEnCarrito.length === 0 ? (
                                <Typography variant="body2" color="text.secondary">
                                    Agrega artículos para continuar.
                                </Typography>
                            ) : (
                                <Box sx={{ display: "flex", flexWrap: "wrap", gap: 1 }}>
                                    {articulosEnCarrito.map((articulo) => (
                                        <Chip
                                            key={articulo.id}
                                            label={articulo.nombre}
                                            onDelete={() => alternarArticulo(articulo.id)}
                                        />
                                    ))}
                                </Box>
                            )}
                            <Typography variant="subtitle1" fontWeight="bold" sx={{ mt: 2 }}>
                                Total: {formatearPrecio(totalSeleccion)}
                            </Typography>
                        </Paper>
                    </Box>
                )}
            </DialogContent>
            <DialogActions>
                <Button onClick={onClose}>Cancelar</Button>
                <Button
                    variant="contained"
                    onClick={confirmarSeleccion}
                    disabled={cargando || articulosSeleccionados.length === 0}
                >
                    Confirmar selección ({articulosSeleccionados.length})
                </Button>
            </DialogActions>
        </Dialog>
    );
}