import { useState } from 'react';
import { useNavigate, Link as RouterLink } from 'react-router-dom';
import {
  Box, Container, Card, CardContent, Typography, TextField,
  Button, Alert, CircularProgress, Link, Grid,
} from '@mui/material';
import NavBar from '../../components/NavBar';
import api from '../../middleware/Api';
import { useAuth } from '../../context/AuthContext';

type FormState = {
  nombre: string; apellidos: string; email: string;
  dni: string; telefono: string; fecha_nacimiento: string; password: string;
};

export default function RegisterClientePage() {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [form, setForm] = useState<FormState>({
    nombre: '', apellidos: '', email: '', dni: '', telefono: '', fecha_nacimiento: '', password: '',
  });
  const [errors, setErrors] = useState<Partial<FormState>>({});
  const [apiError, setApiError] = useState('');
  const [loading, setLoading] = useState(false);

  const isValidBirthDate = (dateStr: string): boolean => {
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return false;
    if (d.getFullYear() < 1900) return false;
    const hoy = new Date();
    if (d > hoy) return false;
    const edad = hoy.getFullYear() - d.getFullYear();
    const m = hoy.getMonth() - d.getMonth();
    if (edad > 120) return false;
    return edad > 18 || (edad === 18 && (m > 0 || (m === 0 && hoy.getDate() >= d.getDate())));
  };

  const validate = () => {
    const e: Partial<FormState> = {};
    if (!form.nombre || form.nombre.length < 2) e.nombre = 'Mínimo 2 caracteres';
    else if (form.nombre.length > 50) e.nombre = 'Máximo 50 caracteres';
    if (!form.apellidos || form.apellidos.length < 2) e.apellidos = 'Mínimo 2 caracteres';
    else if (form.apellidos.length > 100) e.apellidos = 'Máximo 100 caracteres';
    if (!form.email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) e.email = 'Email no válido';
    else if (form.email.length > 100) e.email = 'Máximo 100 caracteres';
    if (!form.dni || !/^\d{8}[A-Za-z]$/.test(form.dni)) e.dni = 'DNI inválido (8 dígitos + 1 letra)';
    if (!form.telefono || !/^\+?[0-9]{9,15}$/.test(form.telefono)) e.telefono = 'Teléfono no válido';
    if (!form.fecha_nacimiento) e.fecha_nacimiento = 'La fecha de nacimiento es requerida';
    else if (!isValidBirthDate(form.fecha_nacimiento)) e.fecha_nacimiento = 'Introduce una fecha de nacimiento válida (debes ser mayor de 18 años)';
    if (!form.password || form.password.length < 6) e.password = 'Mínimo 6 caracteres';
    else if (form.password.length > 72) e.password = 'Máximo 72 caracteres';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    setLoading(true);
    setApiError('');
    try {
      const res = await api.post('/auth/cliente/register', form);
      const { token, cliente } = res.data.data;
      login(token, { id: cliente.id, rol: 'cliente', email: cliente.email, nombre: cliente.nombre });
      navigate('/cliente/dashboard');
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { error?: string } } })?.response?.data?.error;
      setApiError(msg ?? 'Error al registrarse');
    } finally {
      setLoading(false);
    }
  };

  const f = (field: keyof FormState) => ({
    value: form[field],
    onChange: (e: React.ChangeEvent<HTMLInputElement>) => setForm({ ...form, [field]: e.target.value }),
    error: !!errors[field],
    helperText: errors[field],
  });

  return (
    <Box sx={{ minHeight: '100vh', bgcolor: 'background.default' }}>
      <NavBar />
      <Container maxWidth="sm" sx={{ py: 4 }}>
        <Card>
          <CardContent sx={{ p: 4 }}>
            <Typography variant="h5" fontWeight={700} textAlign="center" gutterBottom>
              Crear cuenta de cliente
            </Typography>

            {apiError && <Alert severity="error" sx={{ mb: 2 }}>{apiError}</Alert>}

            <Box component="form" onSubmit={handleSubmit} noValidate>
              <Grid container spacing={2} sx={{ mt: 0 }}>
                <Grid item xs={6}><TextField fullWidth label="Nombre" inputProps={{ maxLength: 50 }} {...f('nombre')} /></Grid>
                <Grid item xs={6}><TextField fullWidth label="Apellidos" inputProps={{ maxLength: 100 }} {...f('apellidos')} /></Grid>
                <Grid item xs={12}><TextField fullWidth label="Email" type="email" inputProps={{ maxLength: 100 }} {...f('email')} /></Grid>
                <Grid item xs={6}><TextField fullWidth label="DNI" placeholder="12345678A" inputProps={{ maxLength: 9 }} {...f('dni')} /></Grid>
                <Grid item xs={6}><TextField fullWidth label="Teléfono" inputProps={{ maxLength: 15 }} {...f('telefono')} /></Grid>
                <Grid item xs={12}>
                  <TextField
                    fullWidth label="Fecha de nacimiento" type="date"
                    InputLabelProps={{ shrink: true }}
                    inputProps={{
                      min: '1900-01-01',
                      max: new Date().toISOString().split('T')[0],
                    }}
                    {...f('fecha_nacimiento')}
                  />
                </Grid>
                <Grid item xs={12}><TextField fullWidth label="Contraseña" type="password" inputProps={{ maxLength: 72 }} {...f('password')} /></Grid>
              </Grid>

              <Button
                type="submit" fullWidth variant="contained" size="large"
                sx={{ mt: 3 }} disabled={loading}
              >
                {loading ? <CircularProgress size={24} color="inherit" /> : 'Crear cuenta'}
              </Button>
            </Box>

            <Typography variant="body2" textAlign="center" sx={{ mt: 3 }}>
              ¿Ya tienes cuenta?{' '}
              <Link component={RouterLink} to="/login/cliente">Inicia sesión</Link>
            </Typography>  
            <Typography variant="body2" textAlign="center">
              ¿Eres una agencia?{' '}
              <Link component={RouterLink} to="/register/agencia">Regístrate aquí</Link>
            </Typography>
          </CardContent>
        </Card>
      </Container>
    </Box>
  );
}
