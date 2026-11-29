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
import { getCotizaciones, actualizarCotizacion } from "../Services/cotizacionS.js";

const formatearFecha = (fecha) => {
  if (!fecha) return "—";
  const date = new Date(fecha);
  return Number.isNaN(date.getTime())
    ? fecha
    : new Intl.DateTimeFormat("es-CL", { timeZone: "UTC" }).format(date);
};

export default function AprobarPagos() {
  const [cotizaciones, setCotizaciones] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [aprobandoId, setAprobandoId] = useState(null);
  const [error, setError] = useState("");
  const [mensaje, setMensaje] = useState("");

  useEffect(() => {
    const cargarCotizaciones = async () => {
      const response = await getCotizaciones();
      if (response.success) {
        setCotizaciones(Array.isArray(response.data) ? response.data : []);
      } else {
        setError(response.message);
      }
      setCargando(false);
    };

    cargarCotizaciones();
  }, []);

  const aprobarCotizacion = async (cotizacion) => {
    setAprobandoId(cotizacion.id);
    setError("");
    setMensaje("");

    const response = await actualizarCotizacion(cotizacion.id, { estado: "lista" });
    if (response.success) {
      setCotizaciones((actuales) =>
        actuales.map((actual) =>
          actual.id === cotizacion.id ? { ...actual, estado: "lista" } : actual
        )
      );
      setMensaje(`La cotización #${cotizacion.id} fue aprobada y está lista.`);
    } else {
      setError(response.message);
    }

    setAprobandoId(null);
  };

  const estadoDe = (cotizacion) => String(cotizacion.estado ?? "pendiente").toLowerCase();
  const pendientesDePago = cotizaciones.filter(
    (cotizacion) => estadoDe(cotizacion) === "pendiente"
  );
  const pendientesDeAprobacion = cotizaciones.filter(
    (cotizacion) => ["pagada", "pagado"].includes(estadoDe(cotizacion))
  );
  const secciones = [
    {
      titulo: "Pendientes de pago",
      vacio: "No hay cotizaciones pendientes de pago.",
      cotizaciones: pendientesDePago,
      puedeAprobar: false,
    },
    {
      titulo: "Pagadas, pendientes de aprobación",
      vacio: "No hay pagos pendientes de aprobación.",
      cotizaciones: pendientesDeAprobacion,
      puedeAprobar: true,
    },
  ];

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
        Aprobar pagos
      </Typography>
      <Typography color="text.secondary" sx={{ mb: 3 }}>
        Revisa las cotizaciones pagadas y apruébalas cuando estén listas.
      </Typography>

      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
      {mensaje && <Alert severity="success" sx={{ mb: 2 }}>{mensaje}</Alert>}

      <Box sx={{ display: "grid", gap: 4 }}>
        {secciones.map((seccion) => (
          <Box key={seccion.titulo}>
            <Typography variant="h5" component="h2" gutterBottom>
              {seccion.titulo}
            </Typography>
            {seccion.cotizaciones.length === 0 ? (
              <Alert severity="info">{seccion.vacio}</Alert>
            ) : (
              <TableContainer component={Paper} variant="outlined" sx={{ borderRadius: 2, overflowX: "auto" }}>
                <Table aria-label={`Cotizaciones: ${seccion.titulo}`}>
                  <TableHead>
                    <TableRow>
                      <TableCell><strong>ID</strong></TableCell>
                      <TableCell><strong>Local</strong></TableCell>
                      <TableCell><strong>Extras (Serv./Art.)</strong></TableCell>
                      <TableCell align="center"><strong>Personas</strong></TableCell>
                      <TableCell align="right"><strong>Total / Abono</strong></TableCell>
                      <TableCell align="center"><strong>Fecha</strong></TableCell>
                      <TableCell align="center"><strong>Estado</strong></TableCell>
                      <TableCell align="right"><strong>Acciones</strong></TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {seccion.cotizaciones.map((cotizacion) => {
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
                              label={estadoDe(cotizacion)}
                              color={seccion.puedeAprobar ? "success" : "warning"}
                              size="small"
                              sx={{ textTransform: "capitalize" }}
                            />
                          </TableCell>
                          <TableCell align="right">
                            {seccion.puedeAprobar ? (
                              <Button
                                size="small"
                                variant="contained"
                                onClick={() => aprobarCotizacion(cotizacion)}
                                disabled={aprobandoId !== null}
                              >
                                {aprobandoId === cotizacion.id ? "Aprobando..." : "Aprobar"}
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
          </Box>
        ))}
      </Box>
    </Box>
  );
}
