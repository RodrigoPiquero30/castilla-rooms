import { useState, useEffect } from 'react';
import {
  Box, Container, Typography, Card, CardContent, TextField, Button,
  Alert, CircularProgress, Grid, Dialog, DialogTitle, DialogContent,
  DialogActions, Snackbar, Chip,
} from '@mui/material';
import NavBar from '../../components/NavBar';
import api from '../../middleware/Api';
import { useAuth } from '../../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import type { Agencia } from '../../types';

const estadoChip: Record<string, { label: string; color: 'success' | 'warning' | 'error' }> = {
  verificado: { label: 'Verificado', color: 'success' },
  sin_verificar: { label: 'Pendiente verificación', color: 'warning' },
  bloqueada: { label: 'Bloqueada', color: 'error' },
};

export default function AgenciaPerfilPage() {
  const { logout } = useAuth();
  const navigate = useNavigate();
  const [perfil, setPerfil] = useState<Agencia | null>(null);
  const [form, setForm] = useState({ razon_social: '', domicilio_social: '', nombre_contacto: '', telefono: '', password: '' });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [apiError, setApiError] = useState('');
  const [snack, setSnack] = useState('');
  const [confirmarEliminar, setConfirmarEliminar] = useState(false);
  const [eliminando, setEliminando] = useState(false);

  useEffect(() => {
    api.get('/agencia/perfil')
      .then((r) => {
        const d = r.data.data as Agencia;
        setPerfil(d);
        setForm({ razon_social: d.razon_social, domicilio_social: d.domicilio_social, nombre_contacto: d.nombre_contacto, telefono: d.telefono, password: '' });
      })
      .catch(() => setApiError('Error al cargar el perfil'))
      .finally(() => setLoading(false));
  }, []);

  const validate = () => {
    const e: Record<string, string> = {};
    if (!form.razon_social || form.razon_social.length < 3) e.razon_social = 'Mínimo 3 caracteres';
    else if (form.razon_social.length > 100) e.razon_social = 'Máximo 100 caracteres';
    if (!form.domicilio_social || form.domicilio_social.length < 5) e.domicilio_social = 'Mínimo 5 caracteres';
    else if (form.domicilio_social.length > 150) e.domicilio_social = 'Máximo 150 caracteres';
    if (!form.nombre_contacto || form.nombre_contacto.length < 2) e.nombre_contacto = 'Mínimo 2 caracteres';
    else if (form.nombre_contacto.length > 100) e.nombre_contacto = 'Máximo 100 caracteres';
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
      const body: Record<string, string> = { razon_social: form.razon_social, domicilio_social: form.domicilio_social, nombre_contacto: form.nombre_contacto, telefono: form.telefono };
      if (form.password) body.password = form.password;
      await api.put('/agencia/perfil', body);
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
      await api.delete('/agencia/perfil');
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
        <Typography variant="h4" fontWeight={700} gutterBottom>Perfil de Agencia</Typography>

        <Card sx={{ mb: 3 }}>
          <CardContent sx={{ p: 3 }}>
            <Typography variant="subtitle2" color="text.secondary" gutterBottom>Datos de cuenta no editables</Typography>
            <Typography><strong>Email:</strong> {perfil?.email}</Typography>
            <Typography><strong>CIF:</strong> {perfil?.cif}</Typography>
            <Box sx={{ mt: 1 }}>
              <Chip label={estadoChip[perfil?.estado ?? 'sin_verificar']?.label} color={estadoChip[perfil?.estado ?? 'sin_verificar']?.color} />
            </Box>
          </CardContent>
        </Card>

        <Card>
          <CardContent sx={{ p: 3 }}>
            <Typography variant="h6" gutterBottom>Editar datos</Typography>
            <Grid container spacing={2}>
              <Grid item xs={12}><TextField fullWidth label="Razón Social" value={form.razon_social} inputProps={{ maxLength: 100 }} onChange={(e) => setForm({ ...form, razon_social: e.target.value })} error={!!errors.razon_social} helperText={errors.razon_social} /></Grid>
              <Grid item xs={12}><TextField fullWidth label="Domicilio Social" value={form.domicilio_social} inputProps={{ maxLength: 150 }} onChange={(e) => setForm({ ...form, domicilio_social: e.target.value })} error={!!errors.domicilio_social} helperText={errors.domicilio_social} /></Grid>
              <Grid item xs={12}><TextField fullWidth label="Nombre de Contacto" value={form.nombre_contacto} inputProps={{ maxLength: 100 }} onChange={(e) => setForm({ ...form, nombre_contacto: e.target.value })} error={!!errors.nombre_contacto} helperText={errors.nombre_contacto} /></Grid>
              <Grid item xs={12}><TextField fullWidth label="Teléfono" value={form.telefono} inputProps={{ maxLength: 15 }} onChange={(e) => setForm({ ...form, telefono: e.target.value })} error={!!errors.telefono} helperText={errors.telefono} /></Grid>
              <Grid item xs={12}><TextField fullWidth label="Nueva contraseña (opcional)" type="password" value={form.password} inputProps={{ maxLength: 72 }} onChange={(e) => setForm({ ...form, password: e.target.value })} error={!!errors.password} helperText={errors.password ?? 'Deja en blanco para no cambiarla'} /></Grid>
            </Grid>
            <Button fullWidth variant="contained" sx={{ mt: 3 }} onClick={handleGuardar} disabled={saving}>
              {saving ? <CircularProgress size={24} color="inherit" /> : 'Guardar cambios'}
            </Button>
          </CardContent>
        </Card>

        <Button color="error" fullWidth variant="outlined" sx={{ mt: 3 }} onClick={() => setConfirmarEliminar(true)}>
          Eliminar cuenta de agencia
        </Button>
         {apiError && <Alert severity="error" sx={{ mb: 2 }}>{apiError}</Alert>}

        <Dialog open={confirmarEliminar} onClose={() => setConfirmarEliminar(false)}>
          <DialogTitle>¿Eliminar cuenta de agencia?</DialogTitle>
          <DialogContent>
            <Alert severity="warning">Solo puedes eliminar tu cuenta si ninguno de tus apartamentos tiene reservas con check-in futuro.</Alert>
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
