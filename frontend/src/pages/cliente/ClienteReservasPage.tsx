import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Box, Container, Typography, Card, CardContent, Chip, Grid,
  CircularProgress, Alert, Rating, Dialog, DialogContent,
  DialogTitle, Button, Divider, Tabs, Tab,
  DialogActions, DialogContentText,
} from '@mui/material';
import QrCodeIcon from '@mui/icons-material/QrCode';
import CancelOutlinedIcon from '@mui/icons-material/CancelOutlined';
import LocationOnIcon from '@mui/icons-material/LocationOn';
import EventIcon from '@mui/icons-material/Event';
import NavBar from '../../components/NavBar';
import api from '../../middleware/Api';
import type { Reserva } from '../../types';

const estadoColor: Record<string, 'success' | 'warning' | 'error' | 'default'> = {
  confirmada: 'success', cancelada: 'error',
};

function puedecancelar(fechaCheckin: string): boolean {
  const limite = new Date(fechaCheckin);
  limite.setDate(limite.getDate() - 2);
  return new Date() < limite;
}

export default function ClienteReservasPage() {
  const navigate = useNavigate();
  const [reservas, setReservas] = useState<Reserva[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [tab, setTab] = useState(0);
  const [cancelId, setCancelId] = useState<string | null>(null);
  const [cancelLoading, setCancelLoading] = useState(false);
  const [cancelError, setCancelError] = useState('');

  useEffect(() => {
    api.get('/cliente/reservas')
      .then((r) => setReservas(r.data.data))
      .catch(() => setError('Error al cargar las reservas'))
      .finally(() => setLoading(false));
  }, []);

  async function handleCancelar() {
    if (!cancelId) return;
    setCancelLoading(true);
    setCancelError('');
    try {
      await api.post(`/cliente/reservas/${cancelId}/cancelar`);
      setReservas((prev) =>
        prev.map((r) => r.id === cancelId ? { ...r, estado: 'cancelada' } : r),
      );
      setCancelId(null);
    } catch (e: unknown) {
      const msg = (e as { response?: { data?: { error?: string } } }).response?.data?.error ?? 'Error al cancelar la reserva';
      setCancelError(msg);
    } finally {
      setCancelLoading(false);
    }
  }

  const hoy = new Date(); hoy.setHours(0, 0, 0, 0);
  const futuras = reservas.filter((r) => r.estado !== 'cancelada' && new Date(r.fecha_checkin) >= hoy);
  const pasadas = reservas.filter((r) => r.estado !== 'cancelada' && new Date(r.fecha_checkin) < hoy);
  const canceladas = reservas.filter((r) => r.estado === 'cancelada');
  const lista = tab === 0 ? futuras : tab === 1 ? pasadas : canceladas;

  const fmt = (d: string) => new Date(d).toLocaleDateString('es-ES', { day: '2-digit', month: 'short', year: 'numeric' });

  return (
    <Box sx={{ minHeight: '100vh', bgcolor: 'background.default' }}>
      <NavBar />
      <Container maxWidth="md" sx={{ py: 4 }}>
        <Typography variant="h4" fontWeight={700} gutterBottom>Mis Reservas</Typography>

        <Tabs value={tab} onChange={(_, v) => setTab(v)} sx={{ mb: 3 }}>
          <Tab label={`Próximas (${futuras.length})`} />
          <Tab label={`Pasadas (${pasadas.length})`} />
          <Tab label={`Canceladas (${canceladas.length})`} />
        </Tabs>

        {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

        {loading ? (
          <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}><CircularProgress /></Box>
        ) : lista.length === 0 ? (
          <Alert severity="info">No tienes reservas en esta categoría.</Alert>
        ) : (
          lista.map((r) => (
            <Card key={r.id} sx={{ mb: 2, opacity: r.estado === 'cancelada' || new Date(r.fecha_checkout) < new Date() ? 0.65 : 1 }}>
              <CardContent>
                <Grid container spacing={2} alignItems="center">
                  <Grid item xs={12} sm={8}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 0.5 }}>
                      <Chip label={r.estado} color={estadoColor[r.estado]} size="small" />
                    </Box>
                    <Typography variant="h6" fontWeight={600}>{r.apartamento?.nombre}</Typography>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                      <LocationOnIcon fontSize="small" color="action" />
                      <Typography variant="body2" color="text.secondary">
                        {r.apartamento?.municipio}, {r.apartamento?.provincia}
                      </Typography>
                    </Box>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mt: 0.5 }}>
                      <Rating value={r.apartamento?.estrellas ?? 0} readOnly size="small" />
                      <Typography variant="caption" color="text.secondary">
                        {r.apartamento?.agencia?.razon_social}
                      </Typography>
                    </Box>
                    <Divider sx={{ my: 1 }} />
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                      <EventIcon fontSize="small" color="action" />
                      <Typography variant="body2">
                        {fmt(r.fecha_checkin)} → {fmt(r.fecha_checkout)}
                      </Typography>
                    </Box>
                    <Typography variant="body2" color="primary.main" fontWeight={700}>
                      {Number(r.importe_total).toFixed(2)} €
                    </Typography>
                  </Grid>
                  <Grid item xs={12} sm={4} sx={{ textAlign: 'right', display: 'flex', flexDirection: 'column', gap: 1, alignItems: 'flex-end' }}>
                    {r.estado === 'confirmada' && (
                      <Button
                        variant="outlined"
                        startIcon={<QrCodeIcon />}
                        onClick={() => navigate(`/cliente/reservas/${r.id}/qr`, { state: { reserva: r } })}
                      >
                        Ver QR
                      </Button>
                    )}
                    {r.estado === 'confirmada' && puedecancelar(r.fecha_checkin) && (
                      <Button
                        variant="outlined"
                        color="error"
                        size="small"
                        startIcon={<CancelOutlinedIcon />}
                        onClick={() => { setCancelId(r.id); setCancelError(''); }}
                      >
                        Cancelar
                      </Button>
                    )}
                  </Grid>
                </Grid>
              </CardContent>
            </Card>
          ))
        )}
      </Container>

      {/* Diálogo confirmación cancelación */}
      <Dialog open={!!cancelId} onClose={() => !cancelLoading && setCancelId(null)} maxWidth="xs" fullWidth>
        <DialogTitle>Cancelar reserva</DialogTitle>
        <DialogContent>
          <DialogContentText>
            ¿Estás seguro de que quieres cancelar esta reserva? Esta acción no se puede deshacer.
          </DialogContentText>
          {cancelError && <Alert severity="error" sx={{ mt: 2 }}>{cancelError}</Alert>}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setCancelId(null)} disabled={cancelLoading}>
            Volver
          </Button>
          <Button
            onClick={handleCancelar}
            color="error"
            variant="contained"
            disabled={cancelLoading}
          >
            {cancelLoading ? 'Cancelando...' : 'Confirmar cancelación'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
