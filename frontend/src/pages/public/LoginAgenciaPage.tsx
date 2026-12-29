import { useState } from 'react';
import { useNavigate, Link as RouterLink } from 'react-router-dom';
import {
  Box, Container, Card, CardContent, Typography, TextField,
  Button, Alert, CircularProgress, Link, Divider,
} from '@mui/material';
import NavBar from '../../components/NavBar';
import api from '../../middleware/Api';
import { useAuth } from '../../context/AuthContext';

export default function LoginAgenciaPage() {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [form, setForm] = useState({ email: '', password: '' });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [apiError, setApiError] = useState('');
  const [loading, setLoading] = useState(false);

  const validate = () => {
    const e: Record<string, string> = {};
    if (!form.email) e.email = 'El email es requerido';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) e.email = 'Email no válido';
    if (!form.password) e.password = 'La contraseña es requerida';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    setLoading(true);
    setApiError('');
    try {
      const res = await api.post('/auth/agencia/login', form);
      const { token, agencia } = res.data.data;

      // Sin token: agencia no verificada, no se inicia sesión y se la lleva a pendiente
      if (!token) {
        navigate('/agencia/pendiente', { state: { razon_social: agencia.razon_social } });
        return;
      }

      login(token, {
        id: agencia.id,
        rol: 'agencia',
        email: agencia.email,
        razon_social: agencia.razon_social,
        estado: agencia.estado,
      });
      navigate('/agencia/dashboard');
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { error?: string } } })?.response?.data?.error;
      setApiError(msg ?? 'Error al iniciar sesión');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box sx={{ minHeight: '100vh', bgcolor: 'background.default' }}>
      <NavBar />
      <Container maxWidth="sm" sx={{ py: 8 }}>
        <Card>
          <CardContent sx={{ p: 4 }}>
            <Typography variant="h5" fontWeight={700} textAlign="center" gutterBottom>
              Iniciar sesión — Agencia
            </Typography>
            <Typography variant="body2" color="text.secondary" textAlign="center" sx={{ mb: 3 }}>
              Panel de gestión de tu agencia de alojamientos
            </Typography>

            {apiError && <Alert severity="error" sx={{ mb: 2 }}>{apiError}</Alert>}

            <Box component="form" onSubmit={handleSubmit} noValidate>
              <TextField
                fullWidth label="Email" type="email" margin="normal"
                value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })}
                error={!!errors.email} helperText={errors.email}
              />
              <TextField
                fullWidth label="Contraseña" type="password" margin="normal"
                value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })}
                error={!!errors.password} helperText={errors.password}
              />
              <Button
                type="submit" fullWidth variant="contained" size="large"
                sx={{ mt: 3 }} disabled={loading}
              >
                {loading ? <CircularProgress size={24} color="inherit" /> : 'Iniciar sesión'}
              </Button>
            </Box>

            <Divider sx={{ my: 3 }} />
            <Typography variant="body2" textAlign="center">
              ¿No tienes cuenta de agencia?{' '}
              <Link component={RouterLink} to="/register/agencia">Regístrate aquí</Link>
            </Typography>
            <Typography variant="body2" textAlign="center" sx={{ mt: 1 }}>
              ¿Eres cliente?{' '}
              <Link component={RouterLink} to="/login/cliente">Login de cliente</Link>
            </Typography>
          </CardContent>
        </Card>
      </Container>
    </Box>
  );
}
