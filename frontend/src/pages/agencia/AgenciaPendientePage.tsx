import { Box, Container, Typography, Button, Alert, Paper } from '@mui/material';
import HourglassEmptyIcon from '@mui/icons-material/HourglassEmpty';
import { useNavigate, useLocation } from 'react-router-dom';

export default function AgenciaPendientePage() {
  const navigate = useNavigate();
  const location = useLocation();
  const razonSocial = (location.state as { razon_social?: string } | null)?.razon_social;

  return (
    <Box sx={{ minHeight: '100vh', bgcolor: 'background.default', display: 'flex', alignItems: 'center' }}>
      <Container maxWidth="sm">
        <Paper sx={{ p: 5, textAlign: 'center' }}>
          <HourglassEmptyIcon sx={{ fontSize: 64, color: 'warning.main', mb: 2 }} />

          <Typography variant="h5" fontWeight={700} gutterBottom>
            Cuenta pendiente de verificación
          </Typography>

          <Typography color="text.secondary" sx={{ mb: 3 }}>
            Tu agencia <strong>{razonSocial ?? 'registrada'}</strong> está siendo revisada por nuestro equipo.
            Tendrás acceso completo una vez que sea verificada.
          </Typography>

          <Alert severity="info" sx={{ textAlign: 'left', mb: 3 }}>
            El proceso de verificación suele completarse en 24-48 horas laborables.
            Si tienes dudas, contacta con el administrador.
          </Alert>

          <Button variant="outlined" onClick={() => navigate('/login/agencia')}>
            Volver al inicio de sesión
          </Button>
        </Paper>
      </Container>
    </Box>
  );
}
