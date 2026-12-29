import { useState, useEffect } from 'react';
import {
  Box, Container, Typography, Button, Card, CardContent, Grid, Rating,
  Chip, CircularProgress, Alert, Dialog, DialogTitle, DialogContent,
  DialogActions, TextField, MenuItem, Snackbar, IconButton, Tooltip,
  Tabs, Tab,
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import LocationOnIcon from '@mui/icons-material/LocationOn';
import EventIcon from '@mui/icons-material/Event';
import NavBar from '../../components/NavBar';
import api from '../../middleware/Api';
import type { Apartamento } from '../../types';

const PROVINCIAS = ['Ávila','Burgos','León','Palencia','Salamanca','Segovia','Soria','Valladolid','Zamora'];

type AptForm = { nombre: string; municipio: string; provincia: string; descripcion: string; precio_noche: string };
const formVacio: AptForm = { nombre: '', municipio: '', provincia: '', descripcion: '', precio_noche: '' };

export default function AgenciaApartamentosPage() {
  const [apartamentos, setApartamentos] = useState<Apartamento[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [snack, setSnack] = useState('');
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editando, setEditando] = useState<Apartamento | null>(null);
  const [form, setForm] = useState<AptForm>(formVacio);
  const [formErrors, setFormErrors] = useState<Partial<AptForm>>({});
  const [saving, setSaving] = useState(false);
  const [deleteDialog, setDeleteDialog] = useState<Apartamento | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [tab, setTab] = useState(0);

  const cargar = () => {
    setLoading(true);
    api.get('/agencia/apartamentos')
      .then((r) => setApartamentos(r.data.data))
      .catch(() => setError('Error al cargar los apartamentos'))
      .finally(() => setLoading(false));
  };

  useEffect(() => { cargar(); }, []);

  const abrirCrear = () => { setEditando(null); setForm(formVacio); setFormErrors({}); setDialogOpen(true); };
  const abrirEditar = (ap: Apartamento) => {
    setEditando(ap);
    setForm({ nombre: ap.nombre, municipio: ap.municipio, provincia: ap.provincia, descripcion: ap.descripcion, precio_noche: String(ap.precio_noche) });
    setFormErrors({});
    setDialogOpen(true);
  };

  const validate = () => {
    const e: Partial<AptForm> = {};
    if (!form.nombre || form.nombre.length < 3) e.nombre = 'Mínimo 3 caracteres';
    else if (form.nombre.length > 100) e.nombre = 'Máximo 100 caracteres';
    if (!form.municipio || form.municipio.length < 2) e.municipio = 'Mínimo 2 caracteres';
    else if (form.municipio.length > 100) e.municipio = 'Máximo 100 caracteres';
    if (!form.provincia) e.provincia = 'Selecciona una provincia';
    if (!form.descripcion || form.descripcion.length < 10) e.descripcion = 'Mínimo 10 caracteres';
    else if (form.descripcion.length > 100) e.descripcion = 'Máximo 100 caracteres';
    if (!form.precio_noche || isNaN(Number(form.precio_noche)) || Number(form.precio_noche) <= 0) e.precio_noche = 'Debe ser un precio mayor que 0';
    else if (Number(form.precio_noche) > 99999999.99) e.precio_noche = 'Máximo 8 dígitos enteros';
    setFormErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleGuardar = async () => {
    if (!validate()) return;
    setSaving(true);
    try {
      const body = { ...form, precio_noche: Number(form.precio_noche) };
      if (editando) {
        await api.put(`/agencia/apartamentos/${editando.id}`, body);
        setSnack('Apartamento actualizado correctamente');
      } else {
        await api.post('/agencia/apartamentos', body);
        setSnack('Apartamento creado correctamente');
      }
      setDialogOpen(false);
      cargar();
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { error?: string } } })?.response?.data?.error;
      setError(msg ?? 'Error al guardar');
    } finally {
      setSaving(false);
    }
  };

  const handleEliminar = async () => {
    if (!deleteDialog) return;
    setDeleting(true);
    try {
      await api.delete(`/agencia/apartamentos/${deleteDialog.id}`);
      setSnack('Apartamento dado de baja correctamente');
      setDeleteDialog(null);
      cargar();
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { error?: string } } })?.response?.data?.error;
      setError(msg ?? 'Error al dar de baja');
      setDeleteDialog(null);
    } finally {
      setDeleting(false);
    }
  };

  return (
    <Box sx={{ minHeight: '100vh', bgcolor: 'background.default' }}>
      <NavBar />
      <Container maxWidth="lg" sx={{ py: 4 }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
          <Typography variant="h4" fontWeight={700}>Mis Apartamentos</Typography>
          <Button variant="contained" startIcon={<AddIcon />} onClick={abrirCrear}>
            Nuevo apartamento
          </Button>
        </Box>

        {error && <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError('')}>{error}</Alert>}

        {!loading && (
          <Tabs value={tab} onChange={(_, v) => setTab(v)} sx={{ mb: 3 }}>
            <Tab label={`Activos (${apartamentos.filter(a => a.activo).length})`} />
            <Tab label={`Baja (${apartamentos.filter(a => !a.activo).length})`} />
          </Tabs>
        )}

        {loading ? (
          <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}><CircularProgress /></Box>
        ) : apartamentos.filter(a => tab === 0 ? a.activo : !a.activo).length === 0 ? (
          <Alert severity="info">{tab === 0 ? 'Aún no tienes apartamentos activos. ¡Crea el primero!' : 'No tienes apartamentos inactivos.'}</Alert>
        ) : (
          <Grid container spacing={3}>
            {apartamentos.filter(a => tab === 0 ? a.activo : !a.activo).map((ap) => (
              <Grid item xs={12} sm={6} md={4} key={ap.id}>
                <Card sx={{ height: '100%', opacity: ap.activo ? 1 : 0.6 }}>
                  <CardContent>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                      <Chip label={ap.provincia} size="small" color="primary" />
                      {!ap.activo && <Chip label="Baja" size="small" color="error" />}
                    </Box>
                    <Typography variant="h6" sx={{ mt: 1 }}>{ap.nombre}</Typography>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                      <LocationOnIcon fontSize="small" color="action" />
                      <Typography variant="body2" color="text.secondary">{ap.municipio}</Typography>
                    </Box>
                    <Rating value={ap.estrellas} readOnly size="small" sx={{ my: 1 }} />
                    <Typography variant="h6" color="primary.main" fontWeight={700}>
                      {Number(ap.precio_noche).toFixed(2)} €/noche
                    </Typography>
                    <Box sx={{ mt: 1 }}>
                      <Typography variant="caption" color="text.secondary">
                        Reservas activas: <strong>{ap.reservasActivas ?? 0}</strong> ·
                        Ingresos año: <strong>{(ap.ingresosAnio ?? 0).toFixed(2)} €</strong>
                      </Typography>
                    </Box>
                    {ap.proximaReserva && (
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, mt: 0.5 }}>
                        <EventIcon fontSize="small" color="success" />
                        <Typography variant="caption" color="success.main">
                          Próxima: {new Date(ap.proximaReserva.fecha_checkin).toLocaleDateString('es-ES')}
                        </Typography>
                      </Box>
                    )}
                    <Box sx={{ display: 'flex', gap: 1, mt: 2 }}>
                      <Tooltip title="Editar">
                        <span>
                          <IconButton size="small" color="primary" onClick={() => abrirEditar(ap)} disabled={!ap.activo}>
                            <EditIcon fontSize="small" />
                          </IconButton>
                        </span>
                      </Tooltip>
                      <Tooltip title="Dar de baja">
                        <span>
                          <IconButton size="small" color="error" onClick={() => setDeleteDialog(ap)} disabled={!ap.activo}>
                            <DeleteIcon fontSize="small" />
                          </IconButton>
                        </span>
                      </Tooltip>
                    </Box>
                  </CardContent>
                </Card>
              </Grid>
            ))}
          </Grid>
        )}
      </Container>

      {/* Diálogo crear/editar */}
      <Dialog open={dialogOpen} onClose={() => setDialogOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>{editando ? 'Editar apartamento' : 'Nuevo apartamento'}</DialogTitle>
        <DialogContent>
          <Grid container spacing={2} sx={{ mt: 0.5 }}>
            <Grid item xs={12}><TextField fullWidth label="Nombre" inputProps={{ maxLength: 100 }} value={form.nombre} onChange={(e) => setForm({ ...form, nombre: e.target.value })} error={!!formErrors.nombre} helperText={formErrors.nombre} /></Grid>
            <Grid item xs={6}><TextField fullWidth label="Municipio" inputProps={{ maxLength: 100 }} value={form.municipio} onChange={(e) => setForm({ ...form, municipio: e.target.value })} error={!!formErrors.municipio} helperText={formErrors.municipio} /></Grid>
            <Grid item xs={6}>
              <TextField fullWidth select label="Provincia" value={form.provincia} onChange={(e) => setForm({ ...form, provincia: e.target.value })} error={!!formErrors.provincia} helperText={formErrors.provincia}>
                {PROVINCIAS.map((p) => <MenuItem key={p} value={p}>{p}</MenuItem>)}
              </TextField>
            </Grid>
            <Grid item xs={12}><TextField fullWidth multiline rows={3} label="Descripción" inputProps={{ maxLength: 100 }} value={form.descripcion} onChange={(e) => setForm({ ...form, descripcion: e.target.value })} error={!!formErrors.descripcion} helperText={formErrors.descripcion ?? `${form.descripcion.length}/100`} /></Grid>
            <Grid item xs={12}><TextField fullWidth label="Precio por noche (€)" type="number" inputProps={{ min: 0.01, max: 99999999.99, step: 0.01 }} value={form.precio_noche} onChange={(e) => setForm({ ...form, precio_noche: e.target.value })} error={!!formErrors.precio_noche} helperText={formErrors.precio_noche} /></Grid>
          </Grid>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDialogOpen(false)}>Cancelar</Button>
          <Button variant="contained" onClick={handleGuardar} disabled={saving}>
            {saving ? <CircularProgress size={20} /> : 'Guardar'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Diálogo confirmar baja */}
      <Dialog open={!!deleteDialog} onClose={() => setDeleteDialog(null)}>
        <DialogTitle>¿Dar de baja este apartamento?</DialogTitle>
        <DialogContent>
          <Alert severity="warning">Solo puedes dar de baja apartamentos sin reservas con check-in futuro.</Alert>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteDialog(null)}>Cancelar</Button>
          <Button color="error" onClick={handleEliminar} disabled={deleting}>
            {deleting ? <CircularProgress size={20} /> : 'Dar de baja'}
          </Button>
        </DialogActions>
      </Dialog>

      <Snackbar open={!!snack} autoHideDuration={4000} onClose={() => setSnack('')} message={snack} />
    </Box>
  );
}
