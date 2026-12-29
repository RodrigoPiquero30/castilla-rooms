import { useState, useEffect } from 'react';
import {
  Box, Container, Typography, Card, CardContent, TextField, Button,
  Alert, CircularProgress, Grid, Dialog, DialogTitle, DialogContent,
  DialogActions, Snackbar,
} from '@mui/material';
import NavBar from '../../components/NavBar';
import api from '../../middleware/Api';
import { useAuth } from '../../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import type { Cliente } from '../../types';

export default function ClientePerfilPage() {
  const { logout } = useAuth();
  const navigate = useNavigate();
  const [perfil, setPerfil] = useState<Cliente | null>(null);
  const [form, setForm] = useState({ nombre: '', apellidos: '', telefono: '', password: '' });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [apiError, setApiError] = useState('');
  const [snack, setSnack] = useState('');
  const [confirmarEliminar, setConfirmarEliminar] = useState(false);
  const [eliminando, setEliminando] = useState(false);

  useEffect(() => {
    api.get('/cliente/perfil')
      .then((r) => {
        setPerfil(r.data.data);
        setForm({ nombre: r.data.data.nombre, apellidos: r.data.data.apellidos, telefono: r.data.data.telefono, password: '' });
      })
      .catch(() => setApiError('Error al cargar el perfil'))
      .finally(() => setLoading(false));
  }, []);

  const validate = () => {
    const e: Record<string, string> = {};
    if (!form.nombre || form.nombre.length < 2) e.nombre = 'Mínimo 2 caracteres';
    else if (form.nombre.length > 50) e.nombre = 'Máximo 50 caracteres';
    if (!form.apellidos || form.apellidos.length < 2) e.apellidos = 'Mínimo 2 caracteres';
    else if (form.apellidos.length > 100) e.apellidos = 'Máximo 100 caracteres';
    if (!form.telefono || !/^\+?[0-9]{9,15}$/.test(form.telefono)) e.telefono = 'Teléfono no válido';
    if (form.password && form.password.length < 6) e.password = 'Mínimo 6 caracteres';
    else if (form.password && form.password.length > 72) e.password = 'Máximo 72 caracteres';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleGuardar = async () => {
    if (!validate()) return;
    setSaving(true);
    setApiError('');
    try {
      const body: Record<string, string> = { nombre: form.nombre, apellidos: form.apellidos, telefono: form.telefono };
      if (form.password) body.password = form.password;
      await api.put('/cliente/perfil', body);
      setSnack('Perfil actualizado correctamente');
      setForm((f) => ({ ...f, password: '' }));
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { error?: string } } })?.response?.data?.error;
      setApiError(msg ?? 'Error al guardar');
    } finally {
      setSaving(false);
    }
  };

  const handleEliminar = async () => {
    setEliminando(true);
    try {
      await api.delete('/cliente/perfil');
      logout();
      navigate('/');
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { error?: string } } })?.response?.data?.error;
      setApiError(msg ?? 'Error al eliminar la cuenta');
      setConfirmarEliminar(false);
    } finally {
      setEliminando(false);
    }
  };

  if (loading) return (
    <Box sx={{ minHeight: '100vh' }}><NavBar /><Box sx={{ display: 'flex', justifyContent: 'center', py: 10 }}><CircularProgress /></Box></Box>
  );

  return (
    <Box sx={{ minHeight: '100vh', bgcolor: 'background.default' }}>
      <NavBar />
      <Container maxWidth="sm" sx={{ py: 4 }}>
        <Typography variant="h4" fontWeight={700} gutterBottom>Mi perfil</Typography>

        {apiError && <Alert severity="error" sx={{ mb: 2 }}>{apiError}</Alert>}

        <Card sx={{ mb: 3 }}>
          <CardContent sx={{ p: 3 }}>
            <Typography variant="subtitle2" color="text.secondary" gutterBottom>Datos de cuenta no editables</Typography>
            <Typography><strong>Email:</strong> {perfil?.email}</Typography>
            <Typography><strong>DNI:</strong> {perfil?.dni}</Typography>
            <Typography><strong>Fecha de nacimiento:</strong> {perfil?.fecha_nacimiento ? new Date(perfil.fecha_nacimiento).toLocaleDateString('es-ES') : '-'}</Typography>
          </CardContent>
        </Card>

        <Card>
          <CardContent sx={{ p: 3 }}>
            <Typography variant="h6" gutterBottom>Editar datos</Typography>
            <Grid container spacing={2}>
              <Grid item xs={6}>
                <TextField fullWidth label="Nombre" value={form.nombre}
                  inputProps={{ maxLength: 50 }}
                  onChange={(e) => setForm({ ...form, nombre: e.target.value })}
                  error={!!errors.nombre} helperText={errors.nombre} />
              </Grid>
              <Grid item xs={6}>
                <TextField fullWidth label="Apellidos" value={form.apellidos}
                  inputProps={{ maxLength: 100 }}
                  onChange={(e) => setForm({ ...form, apellidos: e.target.value })}
                  error={!!errors.apellidos} helperText={errors.apellidos} />
              </Grid>
              <Grid item xs={12}>
                <TextField fullWidth label="Teléfono" value={form.telefono}
                  inputProps={{ maxLength: 15 }}
                  onChange={(e) => setForm({ ...form, telefono: e.target.value })}
                  error={!!errors.telefono} helperText={errors.telefono} />
              </Grid>
              <Grid item xs={12}>
                <TextField fullWidth label="Nueva contraseña (opcional)" type="password" value={form.password}
                  inputProps={{ maxLength: 72 }}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  error={!!errors.password} helperText={errors.password ?? 'Deja en blanco para no cambiarla'} />
              </Grid>
            </Grid>
            <Button fullWidth variant="contained" sx={{ mt: 3 }} onClick={handleGuardar} disabled={saving}>
              {saving ? <CircularProgress size={24} color="inherit" /> : 'Guardar cambios'}
            </Button>
          </CardContent>
        </Card>

        <Button color="error" fullWidth variant="outlined" sx={{ mt: 3 }} onClick={() => setConfirmarEliminar(true)}>
          Eliminar cuenta
        </Button>

        {/* Diálogo de confirmación */}
        <Dialog open={confirmarEliminar} onClose={() => setConfirmarEliminar(false)}>
          <DialogTitle>¿Eliminar cuenta?</DialogTitle>
          <DialogContent>
            <Alert severity="warning">Esta acción es irreversible. Solo puedes eliminar tu cuenta si no tienes reservas con check-in futuro.</Alert>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setConfirmarEliminar(false)}>Cancelar</Button>
            <Button color="error" onClick={handleEliminar} disabled={eliminando}>
              {eliminando ? <CircularProgress size={20} /> : 'Eliminar'}
            </Button>
          </DialogActions>
        </Dialog>

        <Snackbar open={!!snack} autoHideDuration={4000} onClose={() => setSnack('')} message={snack} />
      </Container>
    </Box>
  );
}
