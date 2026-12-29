import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Box, Container, Card, CardContent, Typography, TextField,
  Button, Alert, CircularProgress,
} from '@mui/material';
import AdminPanelSettingsIcon from '@mui/icons-material/AdminPanelSettings';
import api from '../../middleware/Api';
import { useAuth } from '../../context/AuthContext';

export default function LoginAdminPage() {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [form, setForm] = useState({ usuario: '', password: '' });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [apiError, setApiError] = useState('');
  const [loading, setLoading] = useState(false);

  const validate = () => {
    const e: Record<string, string> = {};
    if (!form.usuario) e.usuario = 'El usuario es requerido';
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
      const res = await api.post('/auth/admin/login', form);
      const { token, admin } = res.data.data;
      login(token, { id: admin.usuario, rol: 'admin', usuario: admin.usuario });
      navigate('/admin/agencias');
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { error?: string } } })?.response?.data?.error;
      setApiError(msg ?? 'Credenciales incorrectas');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box sx={{ minHeight: '100vh', bgcolor: 'background.default', display: 'flex', alignItems: 'center' }}>
      <Container maxWidth="xs">
        <Card>
          <CardContent sx={{ p: 4 }}>
            <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', mb: 3 }}>
              <AdminPanelSettingsIcon sx={{ fontSize: 48, color: 'primary.main', mb: 1 }} />
              <Typography variant="h5" fontWeight={700}>Panel de Administración</Typography>
              <Typography variant="body2" color="text.secondary">castilla.rooms</Typography>
            </Box>

            {apiError && <Alert severity="error" sx={{ mb: 2 }}>{apiError}</Alert>}

            <Box component="form" onSubmit={handleSubmit} noValidate>
              <TextField
                fullWidth label="Usuario" margin="normal" autoComplete="username"
                value={form.usuario} onChange={(e) => setForm({ ...form, usuario: e.target.value })}
                error={!!errors.usuario} helperText={errors.usuario}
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
                {loading ? <CircularProgress size={24} color="inherit" /> : 'Acceder'}
              </Button>
            </Box>
          </CardContent>
        </Card>
      </Container>
    </Box>
  );
}
