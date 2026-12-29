import { useState, useEffect } from 'react';
import {
  Box, Container, Typography, Grid, Card, CardContent, Button,
  Alert, CircularProgress, Chip, Divider,
} from '@mui/material';
import ApartmentIcon from '@mui/icons-material/Apartment';
import BarChartIcon from '@mui/icons-material/BarChart';
import EuroIcon from '@mui/icons-material/Euro';
import PersonIcon from '@mui/icons-material/Person';
import { useNavigate } from 'react-router-dom';
import NavBar from '../../components/NavBar';
import api from '../../middleware/Api';
import { useAuth } from '../../context/AuthContext';
import type { Agencia, Apartamento } from '../../types';

const estadoChip: Record<string, { label: string; color: 'success' | 'warning' | 'error' }> = {
  verificado: { label: 'Verificado', color: 'success' },
  sin_verificar: { label: 'Pendiente verificación', color: 'warning' },
  bloqueada: { label: 'Bloqueada', color: 'error' },
};

export default function AgenciaDashboardPage() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [perfil, setPerfil] = useState<Agencia | null>(null);
  const [apartamentos, setApartamentos] = useState<Apartamento[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      api.get('/agencia/perfil'),
      api.get('/agencia/apartamentos'),
    ]).then(([perfilRes, apRes]) => {
      setPerfil(perfilRes.data.data);
      setApartamentos(apRes.data.data);
    }).catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const totalReservasActivas = apartamentos.reduce((acc, ap) => acc + (ap.reservasActivas ?? 0), 0);
  const totalIngresos = apartamentos.reduce((acc, ap) => acc + (ap.ingresosAnio ?? 0), 0);

  return (
    <Box sx={{ minHeight: '100vh', bgcolor: 'background.default' }}>
      <NavBar />
      <Container maxWidth="lg" sx={{ py: 4 }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 4, flexWrap: 'wrap', gap: 2 }}>
          <Box>
            <Typography variant="h4" fontWeight={700}>
              {user?.razon_social ?? 'Mi Agencia'}
            </Typography>
            {perfil && (
              <Chip
                label={estadoChip[perfil.estado]?.label}
                color={estadoChip[perfil.estado]?.color}
                sx={{ mt: 1 }}
              />
            )}
          </Box>
        </Box>

        {perfil?.estado === 'sin_verificar' && (
          <Alert severity="warning" sx={{ mb: 3 }}>
            Tu cuenta está pendiente de verificación por el administrador. Podrás publicar apartamentos una vez verificada.
          </Alert>
        )}
        {perfil?.estado === 'bloqueada' && (
          <Alert severity="error" sx={{ mb: 3 }}>
            Tu cuenta ha sido bloqueada. Contacta con el administrador para más información.
          </Alert>
        )}

        {loading ? (
          <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}><CircularProgress /></Box>
        ) : (
          <Grid container spacing={3}>
            {/* Stats */}
            <Grid item xs={12} sm={4}>
              <Card sx={{ textAlign: 'center', p: 2 }}>
                <CardContent>
                  <ApartmentIcon sx={{ fontSize: 40, color: 'primary.main' }} />
                  <Typography variant="h4" fontWeight={700}>{apartamentos.length}</Typography>
                  <Typography color="text.secondary">Apartamentos</Typography>
                </CardContent>
              </Card>
            </Grid>
            <Grid item xs={12} sm={4}>
              <Card sx={{ textAlign: 'center', p: 2 }}>
                <CardContent>
                  <BarChartIcon sx={{ fontSize: 40, color: 'secondary.main' }} />
                  <Typography variant="h4" fontWeight={700}>{totalReservasActivas}</Typography>
                  <Typography color="text.secondary">Reservas activas</Typography>
                </CardContent>
              </Card>
            </Grid>
            <Grid item xs={12} sm={4}>
              <Card sx={{ textAlign: 'center', p: 2 }}>
                <CardContent>
                  <EuroIcon sx={{ fontSize: 40, color: 'success.main', mb: 0.5 }} />
                  <Typography variant="h4" fontWeight={700}>{totalIngresos.toFixed(0)}€</Typography>
                  <Typography color="text.secondary">Ingresos este año</Typography>
                </CardContent>
              </Card>
            </Grid>

            {/* Acciones */}
            <Grid item xs={12}>
              <Divider sx={{ my: 1 }} />
              <Typography variant="h6" fontWeight={600} sx={{ mb: 2 }}>Acceso rápido</Typography>
              <Grid container spacing={2}>
                <Grid item xs={12} sm={4}>
                  <Button fullWidth variant="contained" size="large" startIcon={<ApartmentIcon />}
                    onClick={() => navigate('/agencia/apartamentos')}>
                    Gestionar apartamentos
                  </Button>
                </Grid>
                <Grid item xs={12} sm={4}>
                  <Button fullWidth variant="outlined" size="large" startIcon={<BarChartIcon />}
                    onClick={() => navigate('/agencia/ventas')}>
                    Ver ventas del año
                  </Button>
                </Grid>
                <Grid item xs={12} sm={4}>
                  <Button fullWidth variant="outlined" size="large" startIcon={<PersonIcon />}
                    onClick={() => navigate('/agencia/perfil')}>
                    Mi perfil
                  </Button>
                </Grid>
              </Grid>
            </Grid>
          </Grid>
        )}
      </Container>
    </Box>
  );
}
