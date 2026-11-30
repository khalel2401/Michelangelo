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
import Paper from "@mui/material/Paper";
import Stack from "@mui/material/Stack";
import Table from "@mui/material/Table";
import TableBody from "@mui/material/TableBody";
import TableCell from "@mui/material/TableCell";
import TableContainer from "@mui/material/TableContainer";
import TableHead from "@mui/material/TableHead";
import TableRow from "@mui/material/TableRow";
import TextField from "@mui/material/TextField";
import Typography from "@mui/material/Typography";
import { getCotizaciones, actualizarCotizacion } from "../Services/cotizacionS.js";
import { obtenerPagosPorCotizacion } from "../Services/pagoS.js";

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
  const [rechazandoId, setRechazandoId] = useState(null);
  const [consultandoPagoId, setConsultandoPagoId] = useState(null);
  const [error, setError] = useState("");
  const [mensaje, setMensaje] = useState("");
  const [pagoSeleccionado, setPagoSeleccionado] = useState(null);
  const [cotizacionARechazar, setCotizacionARechazar] = useState(null);
  const [observacionRechazo, setObservacionRechazo] = useState("");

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

  const verPago = async (cotizacion) => {
    setConsultandoPagoId(cotizacion.id);
    setError("");

    const response = await obtenerPagosPorCotizacion(cotizacion.id);
    if (response.success) {
      setPagoSeleccionado({
        cotizacionId: cotizacion.id,
        pagos: Array.isArray(response.data) ? response.data : [],
      });
    } else {
      setError(response.message);
    }

    setConsultandoPagoId(null);
  };

  const confirmarRechazo = async () => {
    if (!cotizacionARechazar) return;

    const observacion = observacionRechazo.trim();
    if (!observacion) {
      setError("Ingresa el motivo del rechazo.");
      return;
    }

    setRechazandoId(cotizacionARechazar.id);
    setError("");
    setMensaje("");

    const response = await actualizarCotizacion(cotizacionARechazar.id, {
      estado: "rechazado",
      observacion,
    });

    if (response.success) {
      setCotizaciones((actuales) =>
        actuales.map((actual) =>
          actual.id === cotizacionARechazar.id
            ? { ...actual, estado: "rechazado", observacion, abono: 0 }
            : actual
        )
      );
      setMensaje(
        `La cotización #${cotizacionARechazar.id} fue rechazada y volvió a pendientes de pago.`
      );
      setCotizacionARechazar(null);
      setObservacionRechazo("");
    } else {
      setError(response.message);
    }

    setRechazandoId(null);
  };

  const estadoDe = (cotizacion) => String(cotizacion.estado ?? "pendiente").toLowerCase();
  const pendientesDePago = cotizaciones.filter(
    (cotizacion) => ["pendiente", "rechazado"].includes(estadoDe(cotizacion))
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
        Revisa los pagos y aprueba o rechaza las cotizaciones indicando el motivo.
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
                              color={
                                estadoDe(cotizacion) === "rechazado"
                                  ? "error"
                                  : seccion.puedeAprobar
                                    ? "success"
                                    : "warning"
                              }
                              size="small"
                              sx={{ textTransform: "capitalize" }}
                            />
                          </TableCell>
                          <TableCell align="right">
                            {seccion.puedeAprobar ? (
                              <Stack
                                direction="column"
                                spacing={1}
                                sx={{ minWidth: 120 }}
                              >
                                <Button
                                  size="small"
                                  variant="contained"
                                  fullWidth
                                  onClick={() => verPago(cotizacion)}
                                  disabled={consultandoPagoId !== null}
                                >
                                  {consultandoPagoId === cotizacion.id
                                    ? "Consultando..."
                                    : "Ver pago"}
                                </Button>
                                <Button
                                  size="small"
                                  variant="contained"
                                  color="error"
                                  fullWidth
                                  onClick={() => {
                                    setError("");
                                    setObservacionRechazo("");
                                    setCotizacionARechazar(cotizacion);
                                  }}
                                  disabled={rechazandoId !== null || aprobandoId !== null}
                                >
                                  Rechazar
                                </Button>
                                <Button
                                  size="small"
                                  variant="contained"
                                  color="success"
                                  fullWidth
                                  onClick={() => aprobarCotizacion(cotizacion)}
                                  disabled={aprobandoId !== null}
                                >
                                  {aprobandoId === cotizacion.id ? "Aprobando..." : "Aprobar"}
                                </Button>
                              </Stack>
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

      <Dialog
        open={Boolean(pagoSeleccionado)}
        onClose={() => setPagoSeleccionado(null)}
        fullWidth
        maxWidth="sm"
      >
        <DialogTitle>Pagos de cotización #{pagoSeleccionado?.cotizacionId}</DialogTitle>
        <DialogContent dividers>
          {pagoSeleccionado?.pagos.length ? (
            <Stack spacing={2}>
              {pagoSeleccionado.pagos.map((pago) => (
                <Card key={pago.id} variant="outlined">
                  <CardContent>
                    <Typography variant="h6" component="h3" gutterBottom>
                      Pago #{pago.id}
                    </Typography>
                    <Typography>
                      <strong>Monto:</strong> ${Number(pago.monto).toLocaleString("es-CL")}
                    </Typography>
                    <Typography>
                      <strong>Fecha:</strong> {formatearFecha(pago.createdAt)}
                    </Typography>
                    <Typography>
                      <strong>ID de cotización:</strong> {pago.cotizacionId}
                    </Typography>
                    <Typography>
                      <strong>ID de tarjeta:</strong> {pago.tarjetaId}
                    </Typography>
                    <Typography>
                      <strong>Titular:</strong> {pago.tarjeta?.titular || "No disponible"}
                    </Typography>
                    <Typography>
                      <strong>Tipo de tarjeta:</strong> {pago.tarjeta?.tipo || "No disponible"}
                    </Typography>
                  </CardContent>
                </Card>
              ))}
            </Stack>
          ) : (
            <Alert severity="info">
              No hay pagos registrados para esta cotización.
            </Alert>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setPagoSeleccionado(null)}>Cerrar</Button>
        </DialogActions>
      </Dialog>

      <Dialog
        open={Boolean(cotizacionARechazar)}
        onClose={() => {
          if (rechazandoId === null) {
            setCotizacionARechazar(null);
          }
        }}
        fullWidth
        maxWidth="sm"
      >
        <DialogTitle>
          Rechazar cotización #{cotizacionARechazar?.id}
        </DialogTitle>
        <DialogContent dividers>
          <Stack spacing={2} sx={{ pt: 1 }}>
            <Typography>
              La cotización volverá a pendientes de pago y su abono se reiniciará a $0.
            </Typography>
            {error && <Alert severity="error">{error}</Alert>}
            <TextField
              label="Motivo del rechazo"
              value={observacionRechazo}
              onChange={(event) => setObservacionRechazo(event.target.value)}
              multiline
              minRows={3}
              inputProps={{ maxLength: 500 }}
              helperText={`Motivo obligatorio. ${observacionRechazo.length}/500 caracteres`}
              required
              fullWidth
            />
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button
            onClick={() => setCotizacionARechazar(null)}
            disabled={rechazandoId !== null}
          >
            Cancelar
          </Button>
          <Button
            variant="contained"
            color="error"
            onClick={confirmarRechazo}
            disabled={rechazandoId !== null || !observacionRechazo.trim()}
          >
            {rechazandoId !== null ? "Rechazando..." : "Confirmar rechazo"}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
