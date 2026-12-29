import { useState } from 'react';
import { useNavigate, Link as RouterLink } from 'react-router-dom';
import {
  Box, Container, Card, CardContent, Typography, TextField,
  Button, Alert, CircularProgress, Link, Grid,
} from '@mui/material';
import NavBar from '../../components/NavBar';
import api from '../../middleware/Api';

type FormState = {
  razon_social: string; cif: string; domicilio_social: string;
  nombre_contacto: string; email: string; telefono: string; password: string;
};

export default function RegisterAgenciaPage() {
  const navigate = useNavigate();
  const [form, setForm] = useState<FormState>({
    razon_social: '', cif: '', domicilio_social: '',
    nombre_contacto: '', email: '', telefono: '', password: '',
  });
  const [errors, setErrors] = useState<Partial<FormState>>({});
  const [apiError, setApiError] = useState('');
  const [loading, setLoading] = useState(false);

  const validate = () => {
    const e: Partial<FormState> = {};
    if (!form.razon_social || form.razon_social.length < 3) e.razon_social = 'Mínimo 3 caracteres';
    else if (form.razon_social.length > 100) e.razon_social = 'Máximo 100 caracteres';
    if (!form.cif || !/^[A-Za-z]\d{7}[A-Za-z0-9]$/.test(form.cif)) e.cif = 'CIF inválido (ej: B12345678)';
    if (!form.domicilio_social || form.domicilio_social.length < 5) e.domicilio_social = 'Mínimo 5 caracteres';
    else if (form.domicilio_social.length > 150) e.domicilio_social = 'Máximo 150 caracteres';
    if (!form.nombre_contacto || form.nombre_contacto.length < 2) e.nombre_contacto = 'Mínimo 2 caracteres';
    else if (form.nombre_contacto.length > 100) e.nombre_contacto = 'Máximo 100 caracteres';
    if (!form.email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) e.email = 'Email no válido';
    else if (form.email.length > 100) e.email = 'Máximo 100 caracteres';
    if (!form.telefono || !/^\+?[0-9]{9,15}$/.test(form.telefono)) e.telefono = 'Teléfono no válido';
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
      const res = await api.post('/auth/agencia/register', form);
      const { agencia } = res.data.data;
      // La agencia queda pendiente de verificación: no recibe token ni inicia sesión.
      navigate('/agencia/pendiente', { state: { razon_social: agencia.razon_social } });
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
              Registro de Agencia
            </Typography>
            <Typography variant="body2" color="text.secondary" textAlign="center" sx={{ mb: 2 }}>
              Tu cuenta quedará pendiente de verificación por el administrador
            </Typography>

            {apiError && <Alert severity="error" sx={{ mb: 2 }}>{apiError}</Alert>}

            <Box component="form" onSubmit={handleSubmit} noValidate>
              <Grid container spacing={2} sx={{ mt: 0 }}>
                <Grid item xs={12}><TextField fullWidth label="Razón Social" inputProps={{ maxLength: 100 }} {...f('razon_social')} /></Grid>
                <Grid item xs={6}><TextField fullWidth label="CIF" placeholder="B12345678" inputProps={{ maxLength: 9 }} {...f('cif')} /></Grid>
                <Grid item xs={6}><TextField fullWidth label="Teléfono" inputProps={{ maxLength: 15 }} {...f('telefono')} /></Grid>
                <Grid item xs={12}><TextField fullWidth label="Domicilio Social" inputProps={{ maxLength: 150 }} {...f('domicilio_social')} /></Grid>
                <Grid item xs={12}><TextField fullWidth label="Nombre del Contacto" inputProps={{ maxLength: 100 }} {...f('nombre_contacto')} /></Grid>
                <Grid item xs={12}><TextField fullWidth label="Email" type="email" inputProps={{ maxLength: 100 }} {...f('email')} /></Grid>
                <Grid item xs={12}><TextField fullWidth label="Contraseña" type="password" inputProps={{ maxLength: 72 }} {...f('password')} /></Grid>
              </Grid>

              <Button
                type="submit" fullWidth variant="contained" size="large"
                sx={{ mt: 3 }} disabled={loading}
              >
                {loading ? <CircularProgress size={24} color="inherit" /> : 'Registrar agencia'}
              </Button>
            </Box>

            <Typography variant="body2" textAlign="center" sx={{ mt: 3 }}>
              ¿Ya tienes cuenta?{' '}
              <Link component={RouterLink} to="/login/agencia">Inicia sesión</Link>
            </Typography>
            <Typography variant="body2" textAlign="center">
              ¿Eres un cliente?{' '}
              <Link component={RouterLink} to="/register/cliente">Regístrate aquí</Link>
            </Typography>
          </CardContent>
        </Card>
      </Container>
    </Box>
  );
}
