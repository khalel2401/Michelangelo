import { useState } from "react";
import Alert from "@mui/material/Alert";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import MenuItem from "@mui/material/MenuItem";
import Paper from "@mui/material/Paper";
import Table from "@mui/material/Table";
import TableBody from "@mui/material/TableBody";
import TableCell from "@mui/material/TableCell";
import TableContainer from "@mui/material/TableContainer";
import TableHead from "@mui/material/TableHead";
import TableRow from "@mui/material/TableRow";
import TextField from "@mui/material/TextField";
import Typography from "@mui/material/Typography";
import {
  crearAsignacionPersonal,
  eliminarAsignacionPersonal,
} from "../Services/contratacionS.js";

const fechaActualLocal = () => {
  const fecha = new Date();
  const anio = fecha.getFullYear();
  const mes = String(fecha.getMonth() + 1).padStart(2, "0");
  const dia = String(fecha.getDate()).padStart(2, "0");
  return `${anio}-${mes}-${dia}`;
};

const obtenerDiaEvento = (evento) => String(evento?.fecha ?? "").slice(0, 10);

const eventoYaSucedio = (evento) => {
  const diaEvento = obtenerDiaEvento(evento);
  return Boolean(diaEvento) && diaEvento < fechaActualLocal();
};

const obtenerEventoDeAsignacion = (asignacion, eventos) =>
  asignacion.evento ||
  eventos.find(
    (evento) =>
      String(evento.id) ===
      String(asignacion.id_evento ?? asignacion.evento?.id),
  );

const formatearFecha = (fecha) => {
  if (!fecha) return "—";
  const fechaLocal = new Date(`${String(fecha).slice(0, 10)}T00:00:00`);
  return Number.isNaN(fechaLocal.getTime())
    ? fecha
    : new Intl.DateTimeFormat("es-CL", { dateStyle: "medium" }).format(fechaLocal);
};

export default function ContratacionesManager({
  personas,
  eventos,
  asignaciones,
  setAsignaciones,
  cargandoAsignaciones,
  errorAsignaciones,
  setErrorAsignaciones,
  cargarAsignaciones,
}) {
  const [asignacion, setAsignacion] = useState({
    idPersonal: "",
    idEvento: "",
    fechaContratacion: fechaActualLocal(),
    salario: "",
  });
  const [errorFormulario, setErrorFormulario] = useState(null);
  const [guardando, setGuardando] = useState(false);
  const [eliminandoId, setEliminandoId] = useState(null);

  const cambiarAsignacion = (event) => {
    const { name, value } = event.target;
    setAsignacion((actual) => ({ ...actual, [name]: value }));
    setErrorFormulario(null);
  };

  const guardarAsignacion = async (event) => {
    event.preventDefault();
    setGuardando(true);
    setErrorFormulario(null);

    const eventoSeleccionado = eventos.find(
      (evento) => String(evento.id) === asignacion.idEvento,
    );
    const yaAsignado = asignaciones.some(
      (item) =>
        String(item.id_personal ?? item.personal?.id) === asignacion.idPersonal &&
        String(item.id_evento ?? item.evento?.id) === asignacion.idEvento,
    );
    const asignadoEseDia = asignaciones.some((item) => {
      if (String(item.id_personal ?? item.personal?.id) !== asignacion.idPersonal) {
        return false;
      }

      const eventoAsignado = obtenerEventoDeAsignacion(item, eventos);
      return obtenerDiaEvento(eventoAsignado) === obtenerDiaEvento(eventoSeleccionado);
    });

    if (yaAsignado || asignadoEseDia) {
      setErrorFormulario(
        yaAsignado
          ? "Este personal ya está asignado a ese evento."
          : "Este personal ya tiene una asignación para un evento en ese día.",
      );
      setGuardando(false);
      return;
    }

    const datos = {
      idPersonal: Number(asignacion.idPersonal),
      idEvento: Number(asignacion.idEvento),
      salario: Number(asignacion.salario),
      ...(asignacion.fechaContratacion
        ? { fechaContratacion: asignacion.fechaContratacion }
        : {}),
    };

    try {
      const resultado = await crearAsignacionPersonal(datos);
      if (!resultado.success) {
        setErrorFormulario(
          resultado.message || "No se pudo asignar el personal al evento",
        );
        return;
      }

      setAsignaciones((actuales) => [...actuales, resultado.data]);
      setAsignacion({
        idPersonal: "",
        idEvento: "",
        fechaContratacion: fechaActualLocal(),
        salario: "",
      });
    } finally {
      setGuardando(false);
    }
  };

  const quitarAsignacion = async (item) => {
    if (
      !window.confirm(
        `¿Quieres quitar a ${item.personal?.nombre || "este personal"} del evento "${item.evento?.nombre || item.evento?.local || "seleccionado"}"?`,
      )
    ) {
      return;
    }

    setEliminandoId(item.id);
    const resultado = await eliminarAsignacionPersonal(item.id);
    if (resultado.success) {
      setAsignaciones((actuales) =>
        actuales.filter((asignacionActual) => asignacionActual.id !== item.id),
      );
    } else {
      setErrorAsignaciones(resultado.message || "No se pudo quitar la asignación");
    }
    setEliminandoId(null);
  };

  const asignacionesActivas = asignaciones.filter((item) => {
    const evento = obtenerEventoDeAsignacion(item, eventos);
    return !eventoYaSucedio(evento);
  });

  const asignacionesAgrupadas = Object.values(
    asignacionesActivas.reduce((grupos, item) => {
      const persona =
        item.personal ||
        personas.find(
          (actual) => String(actual.id) === String(item.id_personal),
        );
      const idPersonal = item.id_personal ?? item.personal?.id ?? persona?.id;
      const clave = idPersonal == null ? `asignacion-${item.id}` : String(idPersonal);

      if (!grupos[clave]) {
        grupos[clave] = { clave, persona, items: [] };
      }
      grupos[clave].items.push(item);

      return grupos;
    }, {}),
  );

  return (
    <Box sx={{ display: "grid", gap: 2 }}>
      {errorAsignaciones && (
        <Alert
          severity="error"
          action={
            <Button color="inherit" size="small" onClick={cargarAsignaciones}>
              Reintentar
            </Button>
          }
        >
          {errorAsignaciones}
        </Alert>
      )}

      <Paper
        component="form"
        variant="outlined"
        onSubmit={guardarAsignacion}
        sx={{ p: 2.5, borderRadius: 2 }}
      >
        <Typography variant="h6" component="h3" gutterBottom>
          Asignar personal a un evento
        </Typography>
        {errorFormulario && (
          <Alert severity="error" sx={{ mb: 2 }}>
            {errorFormulario}
          </Alert>
        )}
        {(personas.length === 0 || eventos.length === 0) &&
          !cargandoAsignaciones &&
          !errorAsignaciones && (
            <Alert severity="info" sx={{ mb: 2 }}>
              Para crear una asignación, primero registra personal y al menos un evento.
            </Alert>
          )}
        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: { xs: "1fr", md: "repeat(4, 1fr)" },
            gap: 1.5,
          }}
        >
          <TextField
            select
            label="Personal"
            name="idPersonal"
            value={asignacion.idPersonal}
            onChange={cambiarAsignacion}
            required
            size="small"
            disabled={personas.length === 0}
          >
            {personas.map((persona) => (
              <MenuItem key={persona.id} value={String(persona.id)}>
                {persona.nombre} {persona.apellido}
              </MenuItem>
            ))}
          </TextField>
          <TextField
            select
            label="Evento"
            name="idEvento"
            value={asignacion.idEvento}
            onChange={cambiarAsignacion}
            required
            size="small"
            disabled={eventos.length === 0}
          >
            {eventos.map((evento) => {
              const duplicado = asignaciones.some(
                (item) =>
                  String(item.id_personal ?? item.personal?.id) === asignacion.idPersonal &&
                  String(item.id_evento ?? item.evento?.id) === String(evento.id),
              );
              const asignadoEseDia =
                Boolean(asignacion.idPersonal) &&
                asignaciones.some((item) => {
                  if (
                    String(item.id_personal ?? item.personal?.id) !==
                    asignacion.idPersonal
                  ) {
                    return false;
                  }

                  const eventoAsignado = obtenerEventoDeAsignacion(item, eventos);
                  return (
                    obtenerDiaEvento(eventoAsignado) === obtenerDiaEvento(evento)
                  );
                });
              const bloqueado = duplicado || asignadoEseDia;

              return (
                <MenuItem
                  key={evento.id}
                  value={String(evento.id)}
                  disabled={bloqueado}
                >
                  {evento.nombre || evento.local || `Evento ${evento.id}`} ·{" "}
                  {formatearFecha(evento.fecha)}
                  {duplicado
                    ? " (ya asignado)"
                    : asignadoEseDia
                      ? " (ya tiene evento ese día)"
                      : ""}
                </MenuItem>
              );
            })}
          </TextField>
          <TextField
            label="Fecha de asignación"
            name="fechaContratacion"
            type="date"
            value={asignacion.fechaContratacion}
            onChange={cambiarAsignacion}
            required
            size="small"
            slotProps={{ inputLabel: { shrink: true } }}
          />
          <TextField
            label="Salario"
            name="salario"
            type="number"
            value={asignacion.salario}
            onChange={cambiarAsignacion}
            required
            size="small"
            slotProps={{ htmlInput: { min: 0, step: 1 } }}
          />
        </Box>
        <Button
          type="submit"
          variant="contained"
          sx={{ mt: 1.5 }}
          disabled={
            guardando ||
            cargandoAsignaciones ||
            personas.length === 0 ||
            eventos.length === 0
          }
        >
          {guardando ? "Asignando..." : "Asignar a evento"}
        </Button>
      </Paper>

      {cargandoAsignaciones ? (
        <Typography role="status">Cargando asignaciones...</Typography>
      ) : !errorAsignaciones && asignacionesActivas.length === 0 ? (
        <Paper variant="outlined" sx={{ p: 4, textAlign: "center", borderRadius: 2 }}>
          <Typography>
            {asignaciones.length === 0
              ? "Aún no hay personal asignado a eventos."
              : "No hay asignaciones activas; las de eventos finalizados están en Historial."}
          </Typography>
        </Paper>
      ) : (
        !errorAsignaciones && (
          <TableContainer
            component={Paper}
            variant="outlined"
            sx={{ borderRadius: 2, overflowX: "auto" }}
          >
            <Table aria-label="Asignaciones de personal a eventos">
              <TableHead>
                <TableRow>
                  <TableCell><strong>Personal</strong></TableCell>
                  <TableCell><strong>Evento</strong></TableCell>
                  <TableCell><strong>Fecha del evento</strong></TableCell>
                  <TableCell><strong>Fecha de asignación</strong></TableCell>
                  <TableCell align="right"><strong>Salario</strong></TableCell>
                  <TableCell align="right"><strong>Acciones</strong></TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {asignacionesAgrupadas.map((grupo) => (
                  <TableRow key={grupo.clave} hover>
                    <TableCell>
                      {grupo.persona
                        ? `${grupo.persona.nombre} ${grupo.persona.apellido}`
                        : "Personal no disponible"}
                    </TableCell>
                    <TableCell>
                      <Box component="ul" sx={{ m: 0, pl: 2.5 }}>
                        {grupo.items.map((item) => {
                          const evento = obtenerEventoDeAsignacion(item, eventos);
                          return (
                            <li key={item.id}>
                              {evento?.nombre ||
                                evento?.local ||
                                `Evento ${item.id_evento ?? ""}`}
                            </li>
                          );
                        })}
                      </Box>
                    </TableCell>
                    <TableCell>
                      <Box component="ul" sx={{ m: 0, pl: 2.5 }}>
                        {grupo.items.map((item) => {
                          const evento = obtenerEventoDeAsignacion(item, eventos);
                          return (
                            <li key={item.id}>
                              {formatearFecha(evento?.fecha)}
                            </li>
                          );
                        })}
                      </Box>
                    </TableCell>
                    <TableCell>
                      <Box component="ul" sx={{ m: 0, pl: 2.5 }}>
                        {grupo.items.map((item) => (
                          <li key={item.id}>{formatearFecha(item.fecha)}</li>
                        ))}
                      </Box>
                    </TableCell>
                    <TableCell align="right">
                      <Box
                        component="ul"
                        sx={{ m: 0, pr: 1, listStylePosition: "inside" }}
                      >
                        {grupo.items.map((item) => (
                          <li key={item.id}>{item.salario ?? "—"}</li>
                        ))}
                      </Box>
                    </TableCell>
                    <TableCell align="right">
                      <Box
                        component="ul"
                        sx={{
                          m: 0,
                          p: 0,
                          listStyle: "none",
                          display: "grid",
                          gap: 0.5,
                        }}
                      >
                        {grupo.items.map((item) => (
                          <li key={item.id}>
                            <Button
                              size="small"
                              color="error"
                              variant="outlined"
                              onClick={() => quitarAsignacion(item)}
                              disabled={eliminandoId === item.id}
                            >
                              {eliminandoId === item.id ? "Quitando..." : "Quitar"}
                            </Button>
                          </li>
                        ))}
                      </Box>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        )
      )}
    </Box>
  );
}
