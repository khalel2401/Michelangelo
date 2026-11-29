import { useEffect, useState } from "react";
import Alert from "@mui/material/Alert";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Chip from "@mui/material/Chip";
import CircularProgress from "@mui/material/CircularProgress";
import Paper from "@mui/material/Paper";
import Table from "@mui/material/Table";
import TableBody from "@mui/material/TableBody";
import TableCell from "@mui/material/TableCell";
import TableContainer from "@mui/material/TableContainer";
import TableHead from "@mui/material/TableHead";
import TableRow from "@mui/material/TableRow";
import Typography from "@mui/material/Typography";
import { alpha } from "@mui/material/styles";

import PaymentModal from "../components/modeloPago.jsx";
import { getCotizaciones } from "../Services/cotizacionS.js";
import { instance as axios } from "../Services/rootS.js";
import { obtenerUsuario } from "../Services/sesionS.js";

const botonConBrillo = (theme) => ({
  color: theme.palette.primary.contrastText,
  backgroundColor: theme.palette.primary.main,
  boxShadow: `0 2px 8px ${alpha(theme.palette.primary.main, 0.28)}`,
  transition: "box-shadow 180ms ease, transform 180ms ease",
  "&:hover": {
    backgroundColor: theme.palette.primary.dark,
    boxShadow: `0 0 20px ${alpha(theme.palette.primary.main, 0.7)}`,
    transform: "translateY(-3px)",
  },
});

const formatearFecha = (fecha) => {
  if (!fecha) return "—";
  const date = new Date(fecha);
  return Number.isNaN(date.getTime())
    ? fecha
    : new Intl.DateTimeFormat("es-CL", { timeZone: "UTC" }).format(date);
};

export default function MisCotizaciones() {
  const [cotizaciones, setCotizaciones] = useState([]);
  const [tarjetas, setTarjetas] = useState([]);
  const [cotizacionSeleccionada, setCotizacionSeleccionada] = useState(null);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");

  const cargarDatos = async () => {
    setCargando(true);
    setError("");

    try {
      const cotizacionesResponse = await getCotizaciones();
      if (!cotizacionesResponse.success) {
        throw new Error(cotizacionesResponse.message);
      }

      setCotizaciones(
        Array.isArray(cotizacionesResponse.data) ? cotizacionesResponse.data : []
      );

      const usuario = obtenerUsuario();
      if (usuario?.id) {
        const tarjetasResponse = await axios.get(`/tarjetas/${usuario.id}`);
        setTarjetas(
          Array.isArray(tarjetasResponse.data) ? tarjetasResponse.data : []
        );
      } else {
        setTarjetas([]);
      }
    } catch (err) {
      setError(err.response?.data?.message || err.message || "No se pudieron cargar las cotizaciones");
    } finally {
      setCargando(false);
    }
  };

  useEffect(() => {
    cargarDatos();
  }, []);

  const handlePaid = (pago) => {
    setCotizaciones((actuales) =>
      actuales.map((cotizacion) =>
        cotizacion.id === pago.cotizacion?.id
          ? {
              ...cotizacion,
              estado: pago.cotizacion.estado,
              abono: pago.cotizacion.abono,
            }
          : cotizacion
      )
    );
  };

  const handleAddCard = async (cardData) => {
    const response = await axios.post("/tarjetas", cardData);
    return response.data;
  };

  if (cargando) {
    return (
      <Box sx={{ display: "flex", justifyContent: "center", py: 6 }}>
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Box>
      <Typography variant="h4" component="h1" gutterBottom>
        Mis cotizaciones
      </Typography>

      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

      {cotizaciones.length === 0 ? (
        <Alert severity="info">No hay cotizaciones disponibles.</Alert>
      ) : (
        <TableContainer component={Paper} variant="outlined" sx={{ borderRadius: 2, overflowX: "auto" }}>
          <Table aria-label="Tabla de mis cotizaciones">
            <TableHead>
              <TableRow>
                <TableCell><strong>ID</strong></TableCell>
                <TableCell><strong>Local</strong></TableCell>
                <TableCell><strong>Extras (Serv./Art.)</strong></TableCell>
                <TableCell align="center"><strong>Personas</strong></TableCell>
                <TableCell align="right"><strong>Total / Abono</strong></TableCell>
                <TableCell align="center"><strong>Fecha</strong></TableCell>
                <TableCell align="center"><strong>Estado</strong></TableCell>
                <TableCell><strong>Observación</strong></TableCell>
                <TableCell align="right"><strong>Acciones</strong></TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {cotizaciones.map((cotizacion) => {
                const estado = cotizacion.estado || "pendiente";
                const puedePagar = ["pendiente", "rechazado"].includes(estado);
                const nombresServicios = cotizacion.cotizacionesServicios
                  ?.map((item) => item.servicio?.nombre)
                  .filter(Boolean)
                  .join(", ");
                const nombresArticulos = cotizacion.cotizacionesArticulos
                  ?.map((item) => item.articulo?.nombre)
                  .filter(Boolean)
                  .join(", ");

                return (
                  <TableRow key={cotizacion.id} hover>
                    <TableCell>#{cotizacion.id}</TableCell>
                    <TableCell>{cotizacion.local?.nombre || "Sin asignar"}</TableCell>
                    <TableCell sx={{ maxWidth: 200 }}>
                      <Typography variant="body2" noWrap>
                        <Box component="span" sx={{ fontWeight: "bold", color: "primary.main" }}>S:</Box>{" "}
                        {nombresServicios || "—"}
                      </Typography>
                      <Typography variant="body2" noWrap>
                        <Box component="span" sx={{ fontWeight: "bold", color: "secondary.main" }}>A:</Box>{" "}
                        {nombresArticulos || "—"}
                      </Typography>
                    </TableCell>
                    <TableCell align="center">{cotizacion.cantidadPersonas}</TableCell>
                    <TableCell align="right">
                      Total: ${Number(cotizacion.valorTotal).toLocaleString("es-CL")}
                      <br />
                      <Typography variant="caption" color="text.secondary">
                        Abono: ${Number(cotizacion.abono).toLocaleString("es-CL")}
                      </Typography>
                    </TableCell>
                    <TableCell align="center">
                      {formatearFecha(cotizacion.fecha || cotizacion.createdAt)}
                    </TableCell>
                    <TableCell align="center">
                      <Chip
                        label={estado}
                        color={
                          estado === "rechazado"
                            ? "error"
                            : estado === "pendiente"
                              ? "warning"
                              : "success"
                        }
                        size="small"
                        sx={{ textTransform: "capitalize" }}
                      />
                    </TableCell>
                    <TableCell sx={{ maxWidth: 260 }}>
                      {estado === "rechazado" ? (
                        <Typography
                          variant="body2"
                          color="error.main"
                          sx={{ whiteSpace: "normal", overflowWrap: "anywhere" }}
                        >
                          {cotizacion.observacion || "El administrador no indicó un motivo."}
                        </Typography>
                      ) : (
                        "—"
                      )}
                    </TableCell>
                    <TableCell align="right">
                      {puedePagar ? (
                        <Button
                          size="small"
                          variant="contained"
                          onClick={() => setCotizacionSeleccionada(cotizacion)}
                          sx={botonConBrillo}
                        >
                          Pagar
                        </Button>
                      ) : (
                        <Typography variant="body2" color="text.secondary">—</Typography>
                      )}
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </TableContainer>
      )}

      <PaymentModal
        cotizacion={cotizacionSeleccionada}
        tarjetas={tarjetas}
        onAddCard={handleAddCard}
        onPaid={handlePaid}
        onClose={() => setCotizacionSeleccionada(null)}
      />
    </Box>
  );
}
