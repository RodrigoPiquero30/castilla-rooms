import { useState, useEffect } from 'react';
import {
  Box, Container, Typography, Card, CardContent, CircularProgress,
  Alert, Rating, Table, TableBody, TableCell, TableContainer,
  TableHead, TableRow, Paper, Chip,
} from '@mui/material';
import NavBar from '../../components/NavBar';
import api from '../../middleware/Api';
import type { VentaApartamento } from '../../types';

export default function AgenciaVentasPage() {
  const [ventas, setVentas] = useState<VentaApartamento[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    api.get('/agencia/ventas')
      .then((r) => setVentas(r.data.data))
      .catch(() => setError('Error al cargar los datos de ventas'))
      .finally(() => setLoading(false));
  }, []);

  const totalReservas = ventas.reduce((a, v) => a + v.totalReservas, 0);
  const totalIngresos = ventas.reduce((a, v) => a + v.ingresos, 0);

  return (
    <Box sx={{ minHeight: '100vh', bgcolor: 'background.default' }}>
      <NavBar />
      <Container maxWidth="lg" sx={{ py: 4 }}>
        <Typography variant="h4" fontWeight={700} gutterBottom>
          Ventas del año {new Date().getFullYear()}
        </Typography>

        {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

        {loading ? (
          <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}><CircularProgress /></Box>
        ) : (
          <>
            {/* Resumen */}
            <Box sx={{ display: 'flex', gap: 3, mb: 4, flexWrap: 'wrap' }}>
              <Card sx={{ flex: 1, minWidth: 200, textAlign: 'center', p: 2 }}>
                <CardContent>
                  <Typography variant="h4" fontWeight={700} color="primary.main">{totalReservas}</Typography>
                  <Typography color="text.secondary">Reservas totales</Typography>
                </CardContent>
              </Card>
              <Card sx={{ flex: 1, minWidth: 200, textAlign: 'center', p: 2 }}>
                <CardContent>
                  <Typography variant="h4" fontWeight={700} color="secondary.main">{totalIngresos.toFixed(2)} €</Typography>
                  <Typography color="text.secondary">Ingresos totales</Typography>
                </CardContent>
              </Card>
              <Card sx={{ flex: 1, minWidth: 200, textAlign: 'center', p: 2 }}>
                <CardContent>
                  <Typography variant="h4" fontWeight={700}>{ventas.length}</Typography>
                  <Typography color="text.secondary">Apartamentos activos</Typography>
                </CardContent>
              </Card>
            </Box>

            {ventas.length === 0 ? (
              <Alert severity="info">No hay datos de ventas para este año.</Alert>
            ) : (
              <TableContainer component={Paper}>
                <Table>
                  <TableHead>
                    <TableRow sx={{ '& th': { fontWeight: 700, bgcolor: 'primary.main', color: 'white' } }}>
                      <TableCell>Apartamento</TableCell>
                      <TableCell>Provincia</TableCell>
                      <TableCell>Valoración</TableCell>
                      <TableCell align="center">Reservas</TableCell>
                      <TableCell align="right">Ingresos</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {ventas.map((v) => (
                      <TableRow key={v.id} hover>
                        <TableCell>
                          <Typography fontWeight={600}>{v.nombre}</Typography>
                        </TableCell>
                        <TableCell><Chip label={v.provincia} size="small" variant="outlined" /></TableCell>
                        <TableCell><Rating value={v.estrellas} readOnly size="small" /></TableCell>
                        <TableCell align="center">
                          <Chip label={v.totalReservas} color={v.totalReservas > 0 ? 'success' : 'default'} size="small" />
                        </TableCell>
                        <TableCell align="right">
                          <Typography fontWeight={700} color={v.ingresos > 0 ? 'success.main' : 'text.secondary'}>
                            {v.ingresos.toFixed(2)} €
                          </Typography>
                        </TableCell>
                      </TableRow>
                    ))}
                    {/* Total */}
                    <TableRow sx={{ bgcolor: 'grey.50', '& td': { fontWeight: 700 } }}>
                      <TableCell colSpan={3}>TOTAL</TableCell>
                      <TableCell align="center">{totalReservas}</TableCell>
                      <TableCell align="right" sx={{ color: 'primary.main' }}>{totalIngresos.toFixed(2)} €</TableCell>
                    </TableRow>
                  </TableBody>
                </Table>
              </TableContainer>
            )}
          </>
        )}
      </Container>
    </Box>
  );
}
