import { useEffect, useState } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import {
  Box, Container, Typography, Card, CardContent, Button, Divider,
  Grid, CircularProgress, Alert, Chip, Rating,
} from '@mui/material';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import LocationOnIcon from '@mui/icons-material/LocationOn';
import EventIcon from '@mui/icons-material/Event';
import QRCode from 'react-qr-code';
import NavBar from '../../components/NavBar';
import api from '../../middleware/Api';
import type { Reserva } from '../../types';

export default function ClienteReservaQRPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const location = useLocation();
  const stateReserva = (location.state as { reserva?: Reserva; recienCreada?: boolean } | null) ?? null;

  const [reserva, setReserva] = useState<Reserva | null>(stateReserva?.reserva ?? null);
  const [loading, setLoading] = useState(!stateReserva?.reserva);
  const [error, setError] = useState('');

  useEffect(() => {
    if (reserva || !id) return;
    setLoading(true);
    api.get('/cliente/reservas')
      .then((r) => {
        const encontrada = (r.data.data as Reserva[]).find((x) => x.id === id);
        if (!encontrada) setError('Reserva no encontrada');
        else setReserva(encontrada);
      })
      .catch(() => setError('Error al cargar la reserva'))
      .finally(() => setLoading(false));
  }, [id, reserva]);

  const fmt = (d: string) => new Date(d).toLocaleDateString('es-ES', { day: '2-digit', month: 'long', year: 'numeric' });

  if (loading) return (
    <Box sx={{ minHeight: '100vh', bgcolor: 'background.default' }}>
      <NavBar />
      <Box sx={{ display: 'flex', justifyContent: 'center', py: 10 }}><CircularProgress /></Box>
    </Box>
  );

  if (error || !reserva) return (
    <Box sx={{ minHeight: '100vh', bgcolor: 'background.default' }}>
      <NavBar />
      <Container maxWidth="md" sx={{ py: 4 }}>
        <Alert severity="error">{error || 'Reserva no encontrada'}</Alert>
        <Button sx={{ mt: 2 }} startIcon={<ArrowBackIcon />} onClick={() => navigate('/cliente/reservas')}>
          Volver a mis reservas
        </Button>
      </Container>
    </Box>
  );

  const recienCreada = stateReserva?.recienCreada === true;

  return (
    <Box sx={{ minHeight: '100vh', bgcolor: 'background.default' }}>
      <NavBar />
      <Container maxWidth="md" sx={{ py: 4 }}>
        <Button startIcon={<ArrowBackIcon />} onClick={() => navigate('/cliente/reservas')} sx={{ mb: 2 }}>
          Volver a mis reservas
        </Button>

        <Card>
          <CardContent sx={{ p: 4, textAlign: 'center' }}>
            {recienCreada ? (
              <>
                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 1, mb: 1 }}>
                  <CheckCircleIcon color="success" sx={{ fontSize: 40 }} />
                  <Typography variant="h4" color="success.main" fontWeight={700}>¡Reserva confirmada!</Typography>
                </Box>
                <Typography color="text.secondary" sx={{ mb: 3 }}>
                  Guarda este QR  te servirá como comprobante en el alojamiento
                </Typography>
              </>
            ) : (
              <>
                <Typography variant="h4" fontWeight={700} gutterBottom>Comprobante de reserva</Typography>
                <Typography color="text.secondary" sx={{ mb: 3 }}>
                  Presenta este QR en el alojamiento para validar tu estancia
                </Typography>
              </>
            )}

            <Box sx={{ display: 'inline-flex', justifyContent: 'center', mb: 3, p: 3, bgcolor: 'white', borderRadius: 2, border: '1px solid', borderColor: 'divider' }}>
              <QRCode value={reserva.id} size={220} />
            </Box>

            <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
              Código de reserva: <strong>{reserva.id}</strong>
            </Typography>

            <Divider sx={{ my: 3 }} />

            {reserva.apartamento && (
              <Box sx={{ textAlign: 'left', mb: 3 }}>
                <Chip label={reserva.estado} color={reserva.estado === 'confirmada' ? 'success' : reserva.estado === 'cancelada' ? 'error' : 'default'} size="small" sx={{ mb: 1 }} />
                <Typography variant="h6" fontWeight={600}>{reserva.apartamento.nombre}</Typography>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, mb: 0.5 }}>
                  <LocationOnIcon fontSize="small" color="action" />
                  <Typography color="text.secondary">
                    {reserva.apartamento.municipio}, {reserva.apartamento.provincia}
                  </Typography>
                </Box>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mt: 0.5 }}>
                  <Rating value={reserva.apartamento.estrellas} readOnly size="small" />
                  {reserva.apartamento.agencia && (
                    <Typography variant="caption" color="text.secondary">
                      por {reserva.apartamento.agencia.razon_social}
                    </Typography>
                  )}
                </Box>
              </Box>
            )}

            <Grid container spacing={2} sx={{ textAlign: 'left', mb: 3 }}>
              <Grid item xs={6}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                  <EventIcon fontSize="small" color="action" />
                  <Typography variant="caption" color="text.secondary">Check-in</Typography>
                </Box>
                <Typography fontWeight={600}>{fmt(reserva.fecha_checkin)}</Typography>
              </Grid>
              <Grid item xs={6}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                  <EventIcon fontSize="small" color="action" />
                  <Typography variant="caption" color="text.secondary">Check-out</Typography>
                </Box>
                <Typography fontWeight={600}>{fmt(reserva.fecha_checkout)}</Typography>
              </Grid>
              <Grid item xs={12}>
                <Typography variant="caption" color="text.secondary">Total pagado</Typography>
                <Typography variant="h6" fontWeight={700} color="primary.main">
                  {Number(reserva.importe_total).toFixed(2)} €
                </Typography>
              </Grid>
            </Grid>

            
          </CardContent>
        </Card>
      </Container>
    </Box>
  );
}
