import { useState } from "react";
import { Link as RouterLink, useNavigate } from "react-router-dom";
import { alpha } from "@mui/material/styles";
import Alert from "@mui/material/Alert";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Checkbox from "@mui/material/Checkbox";
import FormControlLabel from "@mui/material/FormControlLabel";
import FilledInput from "@mui/material/FilledInput";
import IconButton from "@mui/material/IconButton";
import InputAdornment from "@mui/material/InputAdornment";
import InputLabel from "@mui/material/InputLabel";
import FormControl from "@mui/material/FormControl";
import Link from "@mui/material/Link";
import TextField from "@mui/material/TextField";
import Typography from "@mui/material/Typography";
import Visibility from "@mui/icons-material/Visibility";
import VisibilityOff from "@mui/icons-material/VisibilityOff";
import { API_URL } from "../api/config";

const Registro = ({ onRegistered }) => {
  const navigate = useNavigate();
  const [nombre, setNombre] = useState("");
  const [apellido, setApellido] = useState("");
  const [email, setEmail] = useState("");
  const [telefono, setTelefono] = useState("");
  const [password, setPassword] = useState("");
  const [confirmarPassword, setConfirmarPassword] = useState("");
  const [mostrarPassword, setMostrarPassword] = useState(false);
  const [mostrarConfirmacion, setMostrarConfirmacion] = useState(false);
  const [aceptaTerminos, setAceptaTerminos] = useState(false);
  const [error, setError] = useState(null);
  const [cargando, setCargando] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError(null);

    if (password !== confirmarPassword) {
      setError("Las contraseñas no coinciden.");
      return;
    }

    setCargando(true);
    try {
      const response = await fetch(`${API_URL}/usuarios`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          nombre: nombre.trim(),
          apellido: apellido.trim(),
          email: email.trim(),
          password,
          telefono: telefono.trim() || undefined,
          rol: "cliente",
        }),
      });
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || data.mensaje || "No se pudo completar el registro.");
      }

      onRegistered?.();
      navigate("/");
    } catch (registrationError) {
      setError(registrationError.message || "No se pudo completar el registro.");
    } finally {
      setCargando(false);
    }
  };

  return (
    <Box
      component="form"
      onSubmit={handleSubmit}
      sx={{
        width: "100%",
        maxWidth: 480,
        mx: "auto",
        p: { xs: 2, sm: 3 },
        display: "flex",
        flexDirection: "column",
        gap: 1.75,
        boxSizing: "border-box",
      }}
    >
          <Typography variant="h5" component="h1" align="center" gutterBottom>
            Crear cuenta
          </Typography>

          <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", sm: "repeat(2, minmax(0, 1fr))" }, gap: 2 }}>
            <TextField
              label="Nombre"
              variant="filled"
              fullWidth
              required
              value={nombre}
              onChange={(event) => setNombre(event.target.value)}
              slotProps={{ htmlInput: { minLength: 2, maxLength: 100, autoComplete: "given-name" } }}
            />
            <TextField
              label="Apellido"
              variant="filled"
              fullWidth
              required
              value={apellido}
              onChange={(event) => setApellido(event.target.value)}
              slotProps={{ htmlInput: { minLength: 2, maxLength: 100, autoComplete: "family-name" } }}
            />
          </Box>

          <TextField
            label="Email"
            type="email"
            variant="filled"
            fullWidth
            required
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            slotProps={{ htmlInput: { maxLength: 254, autoComplete: "email" } }}
          />

          <TextField
            label="Teléfono (opcional)"
            type="tel"
            variant="filled"
            fullWidth
            value={telefono}
            onChange={(event) => setTelefono(event.target.value)}
            slotProps={{
              htmlInput: {
                pattern: "\\+?[1-9][0-9]{1,14}",
                title: "Usa formato internacional, por ejemplo +56912345678.",
                maxLength: 16,
                autoComplete: "tel",
              },
            }}
          />

          <FormControl fullWidth variant="filled">
            <InputLabel htmlFor="registro-password">Contraseña</InputLabel>
            <FilledInput
              id="registro-password"
              type={mostrarPassword ? "text" : "password"}
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              required
              inputProps={{ minLength: 6, maxLength: 100, autoComplete: "new-password" }}
              endAdornment={
                <InputAdornment position="end">
                  <IconButton
                    aria-label={mostrarPassword ? "Ocultar contraseña" : "Mostrar contraseña"}
                    onClick={() => setMostrarPassword((visible) => !visible)}
                    edge="end"
                  >
                    {mostrarPassword ? <VisibilityOff /> : <Visibility />}
                  </IconButton>
                </InputAdornment>
              }
            />
          </FormControl>

          <FormControl fullWidth variant="filled">
            <InputLabel htmlFor="registro-confirmar-password">Confirmar contraseña</InputLabel>
            <FilledInput
              id="registro-confirmar-password"
              type={mostrarConfirmacion ? "text" : "password"}
              value={confirmarPassword}
              onChange={(event) => setConfirmarPassword(event.target.value)}
              required
              inputProps={{ minLength: 6, maxLength: 100, autoComplete: "new-password" }}
              endAdornment={
                <InputAdornment position="end">
                  <IconButton
                    aria-label={mostrarConfirmacion ? "Ocultar contraseña" : "Mostrar contraseña"}
                    onClick={() => setMostrarConfirmacion((visible) => !visible)}
                    edge="end"
                  >
                    {mostrarConfirmacion ? <VisibilityOff /> : <Visibility />}
                  </IconButton>
                </InputAdornment>
              }
            />
          </FormControl>

          <FormControlLabel
            control={
              <Checkbox
                checked={aceptaTerminos}
                onChange={(event) => setAceptaTerminos(event.target.checked)}
                required
              />
            }
            label={
              <Typography variant="body2">
                Acepto los{" "}
                <Link component={RouterLink} to="/legal" target="_blank" rel="noopener noreferrer">
                  términos y condiciones
                </Link>
              </Typography>
            }
          />

          {error && <Alert severity="error" role="alert">{error}</Alert>}

          <Button
            type="submit"
            variant="contained"
            fullWidth
            disabled={cargando}
            sx={(theme) => ({
              mt: 1,
              backgroundColor: theme.palette.brand.crimson,
              boxShadow: `0 2px 8px ${alpha(theme.palette.brand.crimson, 0.16)}`,
              transition: "box-shadow 180ms ease, transform 180ms ease",
              "&:hover:not(.Mui-disabled)": {
                backgroundColor: theme.palette.brand.crimsonDark,
                boxShadow: `0 0 20px ${alpha(theme.palette.brand.crimson, 0.55)}`,
                transform: "translateY(-2px)",
              },
            })}
          >
            {cargando ? "Registrando..." : "Registrarse"}
          </Button>

          <Typography variant="body2" align="center">
            ¿Ya tienes cuenta?{" "}
            <Link component={RouterLink} to="/" underline="hover">
              Inicia sesión
            </Link>
          </Typography>
    </Box>
  );
};

export default Registro;
