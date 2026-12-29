import { useState, useEffect } from 'react';
import {
  Box, Container, Typography, Chip, Button, CircularProgress, Alert,
  Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Paper,
  TextField, MenuItem, Dialog, DialogTitle, DialogContent, DialogActions,
  Snackbar, Stack, Tabs, Tab,
} from '@mui/material';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import BlockIcon from '@mui/icons-material/Block';
import NavBar from '../../components/NavBar';
import api from '../../middleware/Api';
import type { AgenciaConConteo } from '../../types';
import { useNavigate } from 'react-router-dom';

const ESTADOS = ['todos', 'sin_verificar', 'verificado', 'bloqueada'] as const;

const estadoChip = (estado: string) => {
  const map: Record<string, { label: string; color: 'success' | 'warning' | 'error' | 'default' }> = {
    verificado: { label: 'Verificado', color: 'success' },
    sin_verificar: { label: 'Sin verificar', color: 'warning' },
    bloqueada: { label: 'Bloqueada', color: 'error' },
  };
  return map[estado] ?? { label: estado, color: 'default' };
};

export default function AdminAgenciasPage() {
  const navigate = useNavigate();
  const [agencias, setAgencias] = useState<AgenciaConConteo[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [snack, setSnack] = useState('');
  const [tab, setTab] = useState(0);
  const [confirmar, setConfirmar] = useState<{ agencia: AgenciaConConteo; accion: 'verificado' | 'bloqueada' } | null>(null);
  const [procesando, setProcesando] = useState(false);

  const filtro = ESTADOS[tab];

  const cargar = () => {
    setLoading(true);
    const params = filtro !== 'todos' ? { estado: filtro } : {};
    api.get('/admin/agencias', { params })
      .then((r) => setAgencias(r.data.data))
      .catch(() => setError('Error al cargar las agencias'))
      .finally(() => setLoading(false));
  };

  useEffect(() => { cargar(); }, [tab]);

  const handleAccion = async () => {
    if (!confirmar) return;
    setProcesando(true);
    try {
      await api.patch(`/admin/agencias/${confirmar.agencia.id}/estado`, { estado: confirmar.accion });
      setSnack(`Agencia ${confirmar.accion === 'verificado' ? 'verificada' : 'bloqueada'} correctamente`);
      setConfirmar(null);
      cargar();
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { error?: string } } })?.response?.data?.error;
      setError(msg ?? 'Error al actualizar');
    } finally {
      setProcesando(false);
    }
  };

  return (
    <Box sx={{ minHeight: '100vh', bgcolor: 'background.default' }}>
      <NavBar />
      <Container maxWidth="xl" sx={{ py: 4 }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 3 }}>
          <Typography variant="h4" fontWeight={700}>Gestión de Agencias</Typography>
          <Button variant="outlined" onClick={() => navigate('/admin/apartamentos')}>
            Ver apartamentos 
          </Button>
        </Box>

        <Tabs value={tab} onChange={(_, v) => setTab(v)} sx={{ mb: 3 }}>
          <Tab label="Todos" />
          <Tab label="Sin verificar" />
          <Tab label="Verificados" />
          <Tab label="Bloqueados" />
        </Tabs>

        {error && <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError('')}>{error}</Alert>}

        {loading ? (
          <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}><CircularProgress /></Box>
        ) : agencias.length === 0 ? (
          <Alert severity="info">No hay agencias con este filtro.</Alert>
        ) : (
          <TableContainer component={Paper}>
            <Table>
              <TableHead>
                <TableRow sx={{ '& th': { fontWeight: 700, bgcolor: 'primary.main', color: 'white' } }}>
                  <TableCell>Razón Social</TableCell>
                  <TableCell>CIF</TableCell>
                  <TableCell>Email</TableCell>
                  <TableCell>Contacto</TableCell>
                  <TableCell align="center">Apartamentos</TableCell>
                  <TableCell align="center">Estado</TableCell>
                  <TableCell align="center">Acciones</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {agencias.map((ag) => {
                  const { label, color } = estadoChip(ag.estado);
                  return (
                    <TableRow key={ag.id} hover>
                      <TableCell><Typography fontWeight={600}>{ag.razon_social}</Typography></TableCell>
                      <TableCell>{ag.cif}</TableCell>
                      <TableCell>{ag.email}</TableCell>
                      <TableCell>{ag.nombre_contacto}<br /><Typography variant="caption" color="text.secondary">{ag.telefono}</Typography></TableCell>
                      <TableCell align="center">{ag._count.apartamentos}</TableCell>
                      <TableCell align="center"><Chip label={label} color={color} size="small" /></TableCell>
                      <TableCell align="center">
                        <Stack direction="row" spacing={1} justifyContent="center">
                          {ag.estado !== 'verificado' && (
                            <Button size="small" variant="contained" color="success" startIcon={<CheckCircleIcon />}
                              onClick={() => setConfirmar({ agencia: ag, accion: 'verificado' })}>
                              Verificar
                            </Button>
                          )}
                          {ag.estado !== 'bloqueada' && (
                            <Button size="small" variant="outlined" color="error" startIcon={<BlockIcon />}
                              onClick={() => setConfirmar({ agencia: ag, accion: 'bloqueada' })}>
                              Bloquear
                            </Button>
                          )}
                        </Stack>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </TableContainer>
        )}
      </Container>

      {/* Diálogo de confirmación */}
      <Dialog open={!!confirmar} onClose={() => setConfirmar(null)}>
        <DialogTitle>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            {confirmar?.accion === 'verificado'
              ? <CheckCircleIcon color="success" />
              : <BlockIcon color="error" />}
            {confirmar?.accion === 'verificado' ? 'Verificar agencia' : 'Bloquear agencia'}
          </Box>
        </DialogTitle>
        <DialogContent>
          <Typography>
            ¿Confirmas que quieres <strong>{confirmar?.accion === 'verificado' ? 'verificar' : 'bloquear'}</strong> la agencia{' '}
            <strong>{confirmar?.agencia.razon_social}</strong>?
          </Typography>
          {confirmar?.accion === 'bloqueada' && (
            <Alert severity="warning" sx={{ mt: 2 }}>
              Las agencias bloqueadas no tendrán acceso a su panel, no podrán gestionar sus apartamentos y se cancelaran las reservas pendientes, pero sus datos permanecerán en el sistema.
            </Alert>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setConfirmar(null)}>Cancelar</Button>
          <Button
            variant="contained"
            color={confirmar?.accion === 'verificado' ? 'success' : 'error'}
            onClick={handleAccion}
            disabled={procesando}
          >
            {procesando ? <CircularProgress size={20} /> : 'Confirmar'}
          </Button>
        </DialogActions>
      </Dialog>

      <Snackbar open={!!snack} autoHideDuration={4000} onClose={() => setSnack('')} message={snack} />
    </Box>
  );
}
