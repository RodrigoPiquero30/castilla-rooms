import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Box, Container, Typography, Button, Rating, Chip, CircularProgress,
  Alert, Card, CardContent, Divider, Stack,
} from '@mui/material';
import LocationOnIcon from '@mui/icons-material/LocationOn';
import BusinessIcon from '@mui/icons-material/Business';
import EuroIcon from '@mui/icons-material/Euro';
import NavBar from '../../components/NavBar';
import api from '../../middleware/Api';
import type { Apartamento } from '../../types';

export default function ClienteApartamentoDetallePage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [apartamento, setApartamento] = useState<Apartamento | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!id) return;
    api.get(`/cliente/apartamentos/${id}`)
      .then((res) => setApartamento(res.data.data))
      .catch(() => setError('Apartamento no encontrado'))
      .finally(() => setLoading(false));
  }, [id]);

  const handleReservar = () => navigate(`/cliente/checkout/${id}`);

  if (loading) return (
    <Box sx={{ minHeight: '100vh', bgcolor: 'background.default' }}>
      <NavBar />
      <Box sx={{ display: 'flex', justifyContent: 'center', py: 10 }}>
        <CircularProgress size={56} />
      </Box>
    </Box>
  );

  if (error || !apartamento) return (
    <Box sx={{ minHeight: '100vh', bgcolor: 'background.default' }}>
      <NavBar />
      <Container sx={{ py: 4 }}>
        <Alert severity="error">{error || 'Apartamento no encontrado'}</Alert>
        <Button sx={{ mt: 2 }} onClick={() => navigate('/cliente/explorar')}>Volver al explorador</Button>
      </Container>
    </Box>
  );

  return (
    <Box sx={{ minHeight: '100vh', bgcolor: 'background.default' }}>
      <NavBar />
      <Container maxWidth="md" sx={{ py: 4 }}>
        <Button variant="text" onClick={() => navigate(-1)} sx={{ mb: 2 }}> Volver</Button>

        <Card>
          <CardContent sx={{ p: 4 }}>
            <Stack direction="row" spacing={1} sx={{ mb: 2 }}>
              <Chip label={apartamento.provincia} color="primary" />
              <Chip label={apartamento.municipio} variant="outlined" icon={<LocationOnIcon />} />
            </Stack>

            <Typography variant="h4" fontWeight={700} gutterBottom>
              {apartamento.nombre}
            </Typography>

            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 3 }}>
              <Rating value={apartamento.estrellas} readOnly />
              <Typography color="text.secondary">{apartamento.estrellas} de 5 estrellas</Typography>
            </Box>

            <Divider sx={{ my: 3 }} />

            <Typography variant="h6" gutterBottom>Descripción</Typography>
            <Typography color="text.secondary" sx={{ mb: 3, lineHeight: 1.8 }}>
              {apartamento.descripcion}
            </Typography>

            <Divider sx={{ my: 3 }} />

           <Stack direction={{ xs: 'column', sm: 'row' }} justifyContent="space-between" spacing={9} sx={{ mb: 4 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <BusinessIcon color="action" />
                <Box>
                  <Typography variant="caption" color="text.secondary">Gestionado por</Typography>
                  <Typography fontWeight={600}>{apartamento.agencia?.razon_social ?? 'Agencia'}</Typography>
                </Box>
              </Box>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1  }}>
                <EuroIcon color="action" />
                <Box>
                  <Typography variant="caption" color="text.secondary">Precio por noche</Typography>
                  <Typography variant="h5" fontWeight={700} color="primary.main">
                    {Number(apartamento.precio_noche).toFixed(2)} €
                  </Typography>
                </Box>
              </Box>
            </Stack>

            <Button variant="contained" size="large" fullWidth onClick={handleReservar}>
              Reservar ahora
            </Button>
          </CardContent>
        </Card>
      </Container>
    </Box>
  );
}
