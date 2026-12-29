import { useState, useEffect } from 'react';
import {
  Box, Container, Typography, Rating, Chip, CircularProgress, Alert,
  Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Paper,
  Snackbar, Button, Dialog, DialogTitle, DialogContent, DialogActions,
  Slider, TextField, InputAdornment,
} from '@mui/material';
import StarIcon from '@mui/icons-material/Star';
import SearchIcon from '@mui/icons-material/Search';
import NavBar from '../../components/NavBar';
import api from '../../middleware/Api';
import type { ApartamentoAdmin } from '../../types';
import { useNavigate } from 'react-router-dom';

export default function AdminApartamentosPage() {
  const navigate = useNavigate();
  const [apartamentos, setApartamentos] = useState<ApartamentoAdmin[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [snack, setSnack] = useState('');
  const [busqueda, setBusqueda] = useState('');
  const [editando, setEditando] = useState<{ ap: ApartamentoAdmin; estrellas: number } | null>(null);
  const [guardando, setGuardando] = useState(false);

  const cargar = () => {
    setLoading(true);
    api.get('/admin/apartamentos')
      .then((r) => setApartamentos(r.data.data))
      .catch(() => setError('Error al cargar los apartamentos'))
      .finally(() => setLoading(false));
  };

  useEffect(() => { cargar(); }, []);

  const filtrados = apartamentos.filter((ap) =>
    ap.nombre.toLowerCase().includes(busqueda.toLowerCase()) ||
    ap.provincia.toLowerCase().includes(busqueda.toLowerCase()) ||
    ap.agencia.razon_social.toLowerCase().includes(busqueda.toLowerCase()),
  );

  const handleGuardarEstrellas = async () => {
    if (!editando) return;
    setGuardando(true);
    try {
      await api.patch(`/admin/apartamentos/${editando.ap.id}/estrellas`, { estrellas: editando.estrellas });
      setSnack(`Estrellas de "${editando.ap.nombre}" actualizadas a ${editando.estrellas}`);
      setEditando(null);
      cargar();
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { error?: string } } })?.response?.data?.error;
      setError(msg ?? 'Error al actualizar estrellas');
    } finally {
      setGuardando(false);
    }
  };

  const estadoChip = (estado: string) => {
    const map: Record<string, 'success' | 'warning' | 'error'> = {
      verificado: 'success', sin_verificar: 'warning', bloqueada: 'error',
    };
    return map[estado] ?? 'default';
  };

  return (
    <Box sx={{ minHeight: '100vh', bgcolor: 'background.default' }}>
      <NavBar />
      <Container maxWidth="xl" sx={{ py: 4 }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 3 }}>
          <Typography variant="h4" fontWeight={700}>Gestión de Apartamentos</Typography>
          <Button variant="outlined" onClick={() => navigate('/admin/agencias')}>
             Ver agencias
          </Button>
        </Box>

        <TextField
          fullWidth placeholder="Buscar por nombre, provincia o agencia..."
          value={busqueda} onChange={(e) => setBusqueda(e.target.value)}
          sx={{ mb: 3 }}
          InputProps={{ startAdornment: <InputAdornment position="start"><SearchIcon /></InputAdornment> }}
        />

        {error && <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError('')}>{error}</Alert>}

        {loading ? (
          <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}><CircularProgress /></Box>
        ) : filtrados.length === 0 ? (
          <Alert severity="info">No se encontraron apartamentos.</Alert>
        ) : (
          <TableContainer component={Paper}>
            <Table>
              <TableHead>
                <TableRow sx={{ '& th': { fontWeight: 700, bgcolor: 'primary.main', color: 'white' } }}>
                  <TableCell>Apartamento</TableCell>
                  <TableCell>Provincia</TableCell>
                  <TableCell>Agencia</TableCell>
                  <TableCell>Precio/noche</TableCell>
                  <TableCell align="center">Reservas</TableCell>
                  <TableCell align="center">Estado</TableCell>
                  <TableCell align="center">Estrellas</TableCell>
                  <TableCell align="center">Acción</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {filtrados.map((ap) => (
                  <TableRow key={ap.id} hover sx={{ opacity: ap.activo ? 1 : 0.5 }}>
                    <TableCell>
                      <Typography fontWeight={600}>{ap.nombre}</Typography>
                      <Typography variant="caption" color="text.secondary">{ap.municipio}</Typography>
                    </TableCell>
                    <TableCell><Chip label={ap.provincia} size="small" variant="outlined" /></TableCell>
                    <TableCell>
                      <Typography variant="body2">{ap.agencia.razon_social}</Typography>
                      <Chip label={ap.agencia.estado.replace('_', ' ')} color={estadoChip(ap.agencia.estado) as 'success' | 'warning' | 'error'} size="small" />
                    </TableCell>
                    <TableCell>{Number(ap.precio_noche).toFixed(2)} €</TableCell>
                    <TableCell align="center">{ap._count.reservas}</TableCell>
                    <TableCell align="center">
                      <Chip label={ap.activo ? 'Activo' : 'Baja'} color={ap.activo ? 'success' : 'error'} size="small" />
                    </TableCell>
                    <TableCell align="center">
                      <Rating value={ap.estrellas} readOnly size="small" />
                    </TableCell>
                    <TableCell align="center">
                      <Button size="small" variant="outlined" startIcon={<StarIcon />}
                        onClick={() => setEditando({ ap, estrellas: ap.estrellas })}>
                        Editar
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        )}
      </Container>

      {/* Diálogo editar estrellas */}
      <Dialog open={!!editando} onClose={() => setEditando(null)} maxWidth="xs" fullWidth>
        <DialogTitle>Asignar estrellas</DialogTitle>
        <DialogContent sx={{ pt: 2 }}>
          {editando && (
            <>
              <Typography gutterBottom><strong>{editando.ap.nombre}</strong></Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
                Asigna una valoración de 0 a 5 estrellas a este apartamento.
              </Typography>
              <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2 }}>
                <Rating
                  value={editando.estrellas}
                  onChange={(_, v) => setEditando({ ...editando, estrellas: v ?? 0 })}
                  size="large"
                />
                <Typography variant="h4" color="primary.main" fontWeight={700}>
                  {editando.estrellas} / 5
                </Typography>
                <Slider
                  value={editando.estrellas}
                  onChange={(_, v) => setEditando({ ...editando, estrellas: v as number })}
                  min={0} max={5} step={1} marks
                  valueLabelDisplay="auto"
                  sx={{ width: '80%' }}
                />
              </Box>
            </>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setEditando(null)}>Cancelar</Button>
          <Button variant="contained" onClick={handleGuardarEstrellas} disabled={guardando}>
            {guardando ? <CircularProgress size={20} /> : 'Guardar'}
          </Button>
        </DialogActions>
      </Dialog>

      <Snackbar open={!!snack} autoHideDuration={4000} onClose={() => setSnack('')} message={snack} />
    </Box>
  );
}
