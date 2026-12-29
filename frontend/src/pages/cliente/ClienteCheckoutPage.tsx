import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Box, Container, Typography, Card, CardContent, TextField, Button,
  CircularProgress, Alert, Divider, Stepper, Step, StepLabel,
  Grid, Rating, Chip,
} from '@mui/material';
import LockIcon from '@mui/icons-material/Lock';
import LocationOnIcon from '@mui/icons-material/LocationOn';
import NavBar from '../../components/NavBar';
import api from '../../middleware/Api';
import type { Apartamento } from '../../types';

type PayForm = {
  fecha_checkin: string; fecha_checkout: string;
  cardHolder: string; cardNumber: string; expiryDate: string; cvv: string;
};

export default function ClienteCheckoutPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [apartamento, setApartamento] = useState<Apartamento | null>(null);
  const [form, setForm] = useState<PayForm>({
    fecha_checkin: '', fecha_checkout: '',
    cardHolder: '', cardNumber: '', expiryDate: '', cvv: '',
  });
  const [errors, setErrors] = useState<Partial<PayForm>>({});
  const [step, setStep] = useState(0); // 0=fechas, 1=pago
  const [loading, setLoading] = useState(false);
  const [apiError, setApiError] = useState('');

  useEffect(() => {
    if (!id) return;
    api.get(`/cliente/apartamentos/${id}`).then((r) => setApartamento(r.data.data)).catch(() => navigate('/cliente/explorar'));
  }, [id]);

  const noches = form.fecha_checkin && form.fecha_checkout
    ? Math.ceil((new Date(form.fecha_checkout).getTime() - new Date(form.fecha_checkin).getTime()) / 86400000)
    : 0;
  const total = noches > 0 && apartamento ? noches * Number(apartamento.precio_noche) : 0;

  // Comparamos como strings YYYY-MM-DD para evitar problemas de zona horaria
  const hoyISO = new Date().toISOString().split('T')[0];
  // Fecha máxima reservable: 31/12/2028. Duración máxima: 20 noches
  const FECHA_MAX_ISO = '2028-12-31';
  const MAX_NOCHES = 20;

  const validateFechas = () => {
    const e: Partial<PayForm> = {};
    if (!form.fecha_checkin) e.fecha_checkin = 'Selecciona la fecha de entrada';
    else if (form.fecha_checkin <= hoyISO) e.fecha_checkin = 'El check-in debe ser a partir de mañana';
    else if (form.fecha_checkin > FECHA_MAX_ISO) e.fecha_checkin = 'No se admiten reservas posteriores al 31/12/2028';
    if (!form.fecha_checkout) e.fecha_checkout = 'Selecciona la fecha de salida';
    else if (form.fecha_checkin && form.fecha_checkout <= form.fecha_checkin)
      e.fecha_checkout = 'El check-out debe ser posterior al check-in';
    else if (form.fecha_checkout > FECHA_MAX_ISO)
      e.fecha_checkout = 'No se admiten reservas posteriores al 31/12/2028';
    else if (form.fecha_checkin && noches > MAX_NOCHES)
      e.fecha_checkout = `La reserva no puede durar más de ${MAX_NOCHES} noches`;
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const validatePago = () => {
    const e: Partial<PayForm> = {};
    if (!form.cardHolder || form.cardHolder.length < 3) {
      e.cardHolder = 'Introduce el nombre del titular';
    } else if (form.cardHolder.length > 50) {
      e.cardHolder = 'Máximo 50 caracteres';
    } else if (!/^[A-Za-zÁÉÍÓÚÜÑáéíóúüñ' -]+$/.test(form.cardHolder)) {
      e.cardHolder = 'Solo letras, espacios, guiones y apóstrofes';
    }
    if (!form.cardNumber || !/^\d{13,19}$/.test(form.cardNumber)) e.cardNumber = 'Número de tarjeta inválido';
    if (!form.expiryDate || !/^(0[1-9]|1[0-2])\/\d{2}$/.test(form.expiryDate)) {
      e.expiryDate = 'Formato MM/AA';
    } else {
      const [month, year] = form.expiryDate.split('/').map(Number);
      if (new Date(2000 + year, month, 1) <= new Date()) e.expiryDate = 'La tarjeta está caducada';
    }
    if (!form.cvv || !/^\d{3,4}$/.test(form.cvv)) e.cvv = 'CVV inválido';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleConfirmarFechas = async () => {
    if (!validateFechas()) return;
    setLoading(true);
    setApiError('');
    try {
      const res = await api.get(`/cliente/apartamentos/${id}/disponibilidad`, {
        params: { fecha_checkin: form.fecha_checkin, fecha_checkout: form.fecha_checkout },
      });
      if (!res.data.data.disponible) {
        setApiError(res.data.data.mensaje ?? 'El apartamento no está disponible para esas fechas');
        return;
      }
      setStep(1);
    } catch {
      setApiError('No se pudo comprobar la disponibilidad. Inténtalo de nuevo.');
    } finally {
      setLoading(false);
    }
  };

  const encodePayload = (data: unknown) => {
    const bytes = new TextEncoder().encode(JSON.stringify(data));
    const encoded = btoa(Array.from(bytes).map(b => String.fromCharCode(b)).join(''));
    return encoded;
  }

  const handlePagar = async () => {
    if (!validatePago()) return;
    setLoading(true);
    setApiError('');
    try {
      const payload = {
        fecha_checkin: form.fecha_checkin,
        fecha_checkout: form.fecha_checkout,
        cardNumber: form.cardNumber,
        expiryDate: form.expiryDate,
        cvv: form.cvv,
        cardHolder: form.cardHolder,
      };
      const encPayload = encodePayload(payload);
      const res = await api.post(`/cliente/apartamentos/${id}/reservar`, {payload: encPayload});
      const nueva = res.data.data;
      navigate(`/cliente/reservas/${nueva.id}/qr`, { state: { reserva: nueva, recienCreada: true } });
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { error?: string } } })?.response?.data?.error;
      setApiError(msg ?? 'Error al procesar el pago');
    } finally {
      setLoading(false);
    }
  };

  if (!apartamento) return (
    <Box sx={{ minHeight: '100vh', bgcolor: 'background.default' }}>
      <NavBar />
      <Box sx={{ display: 'flex', justifyContent: 'center', py: 10 }}><CircularProgress /></Box>
    </Box>
  );

  const manana = new Date();
  manana.setDate(manana.getDate() + 1);
  const mananaISO = manana.toISOString().split('T')[0];

  // Check-out máximo: el menor entre 31/12/2028 y (check-in + 20 noches)
  let checkoutMaxISO = FECHA_MAX_ISO;
  if (form.fecha_checkin) {
    const limite = new Date(form.fecha_checkin);
    limite.setDate(limite.getDate() + MAX_NOCHES);
    const limiteISO = limite.toISOString().split('T')[0];
    checkoutMaxISO = limiteISO < FECHA_MAX_ISO ? limiteISO : FECHA_MAX_ISO;
  }

  return (
    <Box sx={{ minHeight: '100vh', bgcolor: 'background.default' }}>
      <NavBar />
      <Container maxWidth="md" sx={{ py: 4 }}>
        <Typography variant="h5" fontWeight={700} gutterBottom>Proceso de reserva</Typography>
        <Stepper activeStep={step} sx={{ mb: 4 }}>
          {['Seleccionar fechas', 'Pago'].map((label) => (
            <Step key={label}><StepLabel>{label}</StepLabel></Step>
          ))}
        </Stepper>

        {/* Resumen apartamento */}
        <Card sx={{ mb: 3 }}>
          <CardContent>
            <Typography variant="h6" fontWeight={600}>{apartamento.nombre}</Typography>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
              <LocationOnIcon fontSize="small" color="action" />
              <Typography color="text.secondary">{apartamento.municipio}, {apartamento.provincia}</Typography>
            </Box>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, my: 1 }}>
              <Rating value={apartamento.estrellas} readOnly size="small" />
              <Typography variant="caption">por {apartamento.agencia?.razon_social}</Typography>
            </Box>
            <Typography variant="h6" color="primary.main" fontWeight={700}>
              {Number(apartamento.precio_noche).toFixed(2)} €/noche
            </Typography>
            {noches > 0 && (
              <Chip label={`${noches} noches · Total: ${total.toFixed(2)} €`} color="secondary" sx={{ mt: 1 }} />
            )}
          </CardContent>
        </Card>

        {/* Seleccion de Fechas */}
        {step === 0 && (
          <Card>
            <CardContent sx={{ p: 3 }}>
              <Typography variant="h6" gutterBottom>Selecciona las fechas</Typography>
              {apiError && <Alert severity="error" sx={{ mb: 2 }}>{apiError}</Alert>}
              <Grid container spacing={2}>
                <Grid item xs={12} sm={6}>
                  <TextField fullWidth label="Fecha de check-in" type="date"
                    InputLabelProps={{ shrink: true }} inputProps={{ min: mananaISO, max: FECHA_MAX_ISO }}
                    value={form.fecha_checkin}
                    onChange={(e) => setForm({ ...form, fecha_checkin: e.target.value })}
                    error={!!errors.fecha_checkin} helperText={errors.fecha_checkin}
                  />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <TextField fullWidth label="Fecha de check-out" type="date"
                    InputLabelProps={{ shrink: true }} inputProps={{ min: form.fecha_checkin || mananaISO, max: checkoutMaxISO }}
                    value={form.fecha_checkout}
                    onChange={(e) => setForm({ ...form, fecha_checkout: e.target.value })}
                    error={!!errors.fecha_checkout} helperText={errors.fecha_checkout}
                  />
                </Grid>
              </Grid>
              <Button fullWidth variant="contained" size="large" sx={{ mt: 3 }} onClick={handleConfirmarFechas} disabled={loading}>
                {loading ? <CircularProgress size={24} color="inherit" /> : 'Continuar al pago'}
              </Button>
            </CardContent>
          </Card>
        )}

        {/* Pago */}
        {step === 1 && (
          <Card>
            <CardContent sx={{ p: 3 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
                <LockIcon color="success" />
                <Typography variant="h6">Datos de pago seguros</Typography>
              </Box>
              <Alert severity="info" sx={{ mb: 3 }}>
                Tus datos de tarjeta viajan cifrados y nunca se almacenan completos.
              </Alert>

              <Grid container spacing={2}>
                <Grid item xs={12}>
                  <TextField fullWidth label="Titular de la tarjeta"
                    inputProps={{ maxLength: 50 }}
                    value={form.cardHolder}
                    onChange={(e) => setForm({ ...form, cardHolder: e.target.value })}
                    error={!!errors.cardHolder} helperText={errors.cardHolder}
                  />
                </Grid>
                <Grid item xs={12}>
                  {/* type="password" para enmascarar el número de tarjeta */}
                  <TextField fullWidth label="Número de tarjeta" type="password"
                    inputProps={{ maxLength: 19, autoComplete: 'cc-number' }}
                    placeholder="•••• •••• •••• ••••"
                    value={form.cardNumber}
                    onChange={(e) => setForm({ ...form, cardNumber: e.target.value.replace(/\D/g, '') })}
                    error={!!errors.cardNumber} helperText={errors.cardNumber ?? 'El número queda enmascarado por seguridad'}
                  />
                </Grid>
                <Grid item xs={7}>
                  <TextField fullWidth label="Fecha de expiración" placeholder="MM/AA"
                    inputProps={{ maxLength: 5 }}
                    value={form.expiryDate}
                    onChange={(e) => {
                      let v = e.target.value.replace(/\D/g, '');
                      if (v.length >= 3) v = v.slice(0, 2) + '/' + v.slice(2, 4);
                      setForm({ ...form, expiryDate: v });
                    }}
                    error={!!errors.expiryDate} helperText={errors.expiryDate}
                  />
                </Grid>
                <Grid item xs={5}>
                  <TextField fullWidth label="CVV" type="password"
                    inputProps={{ maxLength: 4 }}
                    value={form.cvv}
                    onChange={(e) => setForm({ ...form, cvv: e.target.value.replace(/\D/g, '') })}
                    error={!!errors.cvv} helperText={errors.cvv}
                  />
                </Grid>
              </Grid>

              <Divider sx={{ my: 3 }} />
              <Typography variant="h6" textAlign="right" color="primary.main" fontWeight={700} gutterBottom>
                Total a pagar: {total.toFixed(2)} €
              </Typography>

              <Grid container spacing={2}>
                <Grid item xs={4}>
                  <Button fullWidth variant="outlined" onClick={() => { setStep(0); setApiError(''); }}>
                    Atrás
                  </Button>
                </Grid>
                <Grid item xs={8}>
                  <Button fullWidth variant="contained" size="large" onClick={handlePagar} disabled={loading}>
                    {loading ? <CircularProgress size={24} color="inherit" /> : `Pagar ${total.toFixed(2)} €`}
                  </Button>
                </Grid>
              </Grid>
            </CardContent>
          </Card>
        )}

      </Container>
    </Box>
  );
}
