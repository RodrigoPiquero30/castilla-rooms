import { useState, useEffect } from 'react';
import {
  Box, Container, Typography, Grid, Card, CardContent, CardActions,
  Button, Rating, Chip, TextField, MenuItem, CircularProgress, Alert,
  InputAdornment, Stack,
} from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import LocationOnIcon from '@mui/icons-material/LocationOn';
import BusinessIcon from '@mui/icons-material/Business';
import StarIcon from '@mui/icons-material/Star';
import { useNavigate } from 'react-router-dom';
import NavBar from '../../components/NavBar';
import api from '../../middleware/Api';
import type { Apartamento } from '../../types';

const PROVINCIAS = ['Ávila', 'Burgos', 'León', 'Palencia', 'Salamanca', 'Segovia', 'Soria', 'Valladolid', 'Zamora'];

export default function ClienteExplorarPage() {
  const navigate = useNavigate();
  const [apartamentos, setApartamentos] = useState<Apartamento[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [provincia, setProvincia] = useState('');
  const [estrellas, setEstrellas] = useState('');

  const fetchApartamentos = async () => {
    setLoading(true);
    setError('');
    try {
      const params: Record<string, string> = {};
      if (provincia) params.provincia = provincia;
      if (estrellas) params.estrellas = estrellas;
      const res = await api.get('/cliente/apartamentos', { params });
      setApartamentos(res.data.data);
    } catch {
      setError('Error al cargar los apartamentos. Inténtalo de nuevo.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchApartamentos(); }, []);

  const handleFiltrar = () => fetchApartamentos();
  const handleLimpiar = () => { setProvincia(''); setEstrellas('')};

  return (
    <Box sx={{ minHeight: '100vh', bgcolor: 'background.default' }}>
      <NavBar />

      <Box sx={{ bgcolor: 'primary.main', color: 'white', py: 6, textAlign: 'center' }}>
        <Typography variant="h3" fontWeight={800} gutterBottom>
          Explorar alojamientos
        </Typography>
        <Typography variant="h6" sx={{ opacity: 0.9 }}>
          Los mejores apartamentos turísticos de Castilla y León
        </Typography>
      </Box>

      <Container maxWidth="lg" sx={{ py: 4 }}>
        <Card sx={{ mb: 4, p: 2 }}>
          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} alignItems="center">
            <TextField
              select label="Provincia" value={provincia}
              onChange={(e) => setProvincia(e.target.value)}
              size="small" sx={{ minWidth: 180 }}
              InputProps={{ startAdornment: <InputAdornment position="start"><LocationOnIcon fontSize="small" /></InputAdornment> }}
            >
              <MenuItem value="">Todas las provincias</MenuItem>
              {PROVINCIAS.map((p) => <MenuItem key={p} value={p}>{p}</MenuItem>)}
            </TextField>
            <TextField
              select label="Estrellas" value={estrellas}
              onChange={(e) => setEstrellas(e.target.value)}
              size="small" sx={{ minWidth: 180 }}
            >
              <MenuItem value="">Cualquier valoración</MenuItem>
              {[1, 2, 3, 4, 5].map((n) => (
                <MenuItem key={n} value={String(n)}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                    {n} <StarIcon fontSize="small" sx={{ color: 'warning.main' }} />
                  </Box>
                </MenuItem>
              ))}
            </TextField>
            <Button variant="contained" startIcon={<SearchIcon />} onClick={handleFiltrar}>
              Buscar
            </Button>
            <Button variant="outlined" onClick={handleLimpiar}>Limpiar</Button>
          </Stack>
        </Card>

        {error && <Alert severity="error" sx={{ mb: 3 }}>{error}</Alert>}

        {loading ? (
          <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}>
            <CircularProgress size={56} />
          </Box>
        ) : apartamentos.length === 0 ? (
          <Alert severity="info">No se encontraron apartamentos con los filtros seleccionados.</Alert>
        ) : (
          <>
            <Typography variant="subtitle1" color="text.secondary" sx={{ mb: 2 }}>
              {apartamentos.length} alojamiento{apartamentos.length !== 1 ? 's' : ''} disponible{apartamentos.length !== 1 ? 's' : ''}
            </Typography>
            <Grid container spacing={3}>
              {apartamentos.map((ap) => (
                <Grid item xs={12} sm={6} md={4} key={ap.id}>
                  <Card sx={{ height: '100%', display: 'flex', flexDirection: 'column', transition: 'transform 0.2s', '&:hover': { transform: 'translateY(-4px)' } }}>
                    <CardContent sx={{ flexGrow: 1 }}>
                      <Chip label={ap.provincia} size="small" color="primary" sx={{ mb: 1 }} />
                      <Typography variant="h6" gutterBottom>{ap.nombre}</Typography>
                      <Typography variant="body2" color="text.secondary" gutterBottom>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                          <LocationOnIcon fontSize="small" color="action" />
                          {ap.municipio}
                        </Box>
                      </Typography>
                      <Typography variant="body2" color="text.secondary" sx={{ mb: 2, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                        {ap.descripcion}
                      </Typography>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                        <Rating value={ap.estrellas} readOnly size="small" />
                        <Typography variant="caption" color="text.secondary">({ap.estrellas}/5)</Typography>
                      </Box>
                      {ap.agencia && (
                        <Typography variant="caption" color="text.secondary">
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                            <BusinessIcon fontSize="small" color="action" />
                            {ap.agencia.razon_social}
                          </Box>
                        </Typography>
                      )}
                    </CardContent>
                    <Box sx={{ p: 2, pt: 0, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <Typography variant="h6" color="primary.main" fontWeight={700}>
                        {Number(ap.precio_noche).toFixed(2)} €<Typography component="span" variant="caption" color="text.secondary">/noche</Typography>
                      </Typography>
                      <CardActions sx={{ p: 0 }}>
                        <Button variant="contained" size="small" onClick={() => navigate(`/cliente/apartamento/${ap.id}`)}>
                          Ver detalle
                        </Button>
                      </CardActions>
                    </Box>
                  </Card>
                </Grid>
              ))}
            </Grid>
          </>
        )}
      </Container>
    </Box>
  );
}
