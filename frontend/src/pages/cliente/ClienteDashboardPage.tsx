import { useState, useEffect } from 'react';
import {
  Box, Container, Typography, Grid, Card, CardContent, Button,
  Rating, Chip, CircularProgress, Alert, Divider,
} from '@mui/material';
import CalendarTodayIcon from '@mui/icons-material/CalendarToday';
import ExploreIcon from '@mui/icons-material/Explore';
import HistoryIcon from '@mui/icons-material/History';
import LocationOnIcon from '@mui/icons-material/LocationOn';
import { useNavigate } from 'react-router-dom';
import NavBar from '../../components/NavBar';
import api from '../../middleware/Api';
import { useAuth } from '../../context/AuthContext';
import type { Reserva } from '../../types';

export default function ClienteDashboardPage() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [proxima, setProxima] = useState<Reserva | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/cliente/reservas/proxima')
      .then((res) => setProxima(res.data.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const formatDate = (d: string) => new Date(d).toLocaleDateString('es-ES', { day: '2-digit', month: 'long', year: 'numeric' });
  const noches = (r: Reserva) => Math.ceil((new Date(r.fecha_checkout).getTime() - new Date(r.fecha_checkin).getTime()) / 86400000);

  return (
    <Box sx={{ minHeight: '100vh', bgcolor: 'background.default' }}>
      <NavBar />
      <Container maxWidth="lg" sx={{ py: 4 }}>
        <Typography variant="h4" fontWeight={700} gutterBottom>
          ¡Hola, {user?.nombre ?? 'Cliente'}!
        </Typography>
        <Typography color="text.secondary" sx={{ mb: 4 }}>
          Bienvenido a tu panel de gestión de reservas
        </Typography>

        <Grid container spacing={3}>
          {/* Próxima reserva */}
          <Grid item xs={12} md={8}>
            <Card sx={{ height: '100%' }}>
              <CardContent sx={{ p: 3 }}>
                <Typography variant="h6" fontWeight={600} gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <CalendarTodayIcon color="primary" /> Tu próxima reserva
                </Typography>
                <Divider sx={{ mb: 2 }} />
                {loading ? (
                  <Box sx={{ display: 'flex', justifyContent: 'center', py: 4 }}>
                    <CircularProgress />
                  </Box>
                ) : proxima ? (
                  <Box>
                    <Typography variant="h5" fontWeight={700}>{proxima.apartamento?.nombre}</Typography>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                      <LocationOnIcon fontSize="small" color="action" />
                      <Typography color="text.secondary">
                        {proxima.apartamento?.municipio}, {proxima.apartamento?.provincia}
                      </Typography>
                    </Box>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, my: 1 }}>
                      <Rating value={proxima.apartamento?.estrellas ?? 0} readOnly size="small" />
                    </Box>
                    <Chip label="Confirmada" color="success" size="small" sx={{ mb: 2 }} />
                    <Grid container spacing={2}>
                      <Grid item xs={6}>
                        <Typography variant="caption" color="text.secondary">Check-in</Typography>
                        <Typography fontWeight={600}>{formatDate(proxima.fecha_checkin)}</Typography>
                      </Grid>
                      <Grid item xs={6}>
                        <Typography variant="caption" color="text.secondary">Check-out</Typography>
                        <Typography fontWeight={600}>{formatDate(proxima.fecha_checkout)}</Typography>
                      </Grid>
                      <Grid item xs={6}>
                        <Typography variant="caption" color="text.secondary">Noches</Typography>
                        <Typography fontWeight={600}>{noches(proxima)}</Typography>
                      </Grid>
                      <Grid item xs={6}>
                        <Typography variant="caption" color="text.secondary">Total</Typography>
                        <Typography fontWeight={600} color="primary.main">{Number(proxima.importe_total).toFixed(2)} €</Typography>
                      </Grid>
                    </Grid>
                  </Box>
                ) : (
                  <Alert severity="info" sx={{ mt: 1 }}>
                    No tienes reservas próximas. ¡Explora nuestros alojamientos!
                  </Alert>
                )}
              </CardContent>
            </Card>
          </Grid>

          {/* Acciones rápidas */}
          <Grid item xs={12} md={4}>
            <Grid container spacing={2} direction="column" sx={{ height: '100%' }}>
              <Grid item>
                <Card sx={{ cursor: 'pointer', '&:hover': { bgcolor: 'primary.light', '& *': { color: 'white' } } }}
                  onClick={() => navigate('/cliente/explorar')}>
                  <CardContent sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                    <ExploreIcon color="primary" sx={{ fontSize: 36 }} />
                    <Box>
                      <Typography fontWeight={600}>Explorar alojamientos</Typography>
                      <Typography variant="caption" color="text.secondary">Descubre los mejores apartamentos</Typography>
                    </Box>
                  </CardContent>
                </Card>
              </Grid>
              <Grid item>
                <Card sx={{ cursor: 'pointer', '&:hover': { bgcolor: 'secondary.light', '& *': { color: 'white' } } }}
                  onClick={() => navigate('/cliente/reservas')}>
                  <CardContent sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                    <HistoryIcon color="secondary" sx={{ fontSize: 36 }} />
                    <Box>
                      <Typography fontWeight={600}>Mis reservas</Typography>
                      <Typography variant="caption" color="text.secondary">Historial completo y QR</Typography>
                    </Box>
                  </CardContent>
                </Card>
              </Grid>
              <Grid item>
                <Button fullWidth variant="outlined" onClick={() => navigate('/cliente/perfil')}>
                  Gestionar mi perfil
                </Button>
              </Grid>
            </Grid>
          </Grid>
        </Grid>
      </Container>
    </Box>
  );
}
