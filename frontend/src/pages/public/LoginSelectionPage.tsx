import { Box, Container, Typography, Card, CardContent, Button, Stack } from '@mui/material';
import { useNavigate } from 'react-router-dom';
import PersonIcon from '@mui/icons-material/Person';
import BusinessIcon from '@mui/icons-material/Business';
import AdminPanelSettingsIcon from '@mui/icons-material/AdminPanelSettings';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';

const opciones = [
  {
    icon: <PersonIcon sx={{ fontSize: 40, color: 'primary.main' }} />,
    titulo: 'Soy Cliente',
    descripcion: 'Accede para explorar alojamientos, realizar reservas y ver tu historial.',
    ruta: '/login/cliente',
    label: 'Entrar como Cliente',
  },
  {
    icon: <BusinessIcon sx={{ fontSize: 40, color: 'primary.main' }} />,
    titulo: 'Soy Agencia',
    descripcion: 'Panel de control para gestionar tus apartamentos, reservas e ingresos.',
    ruta: '/login/agencia',
    label: 'Entrar como Agencia',
  },
  {
    icon: <AdminPanelSettingsIcon sx={{ fontSize: 40, color: 'primary.main' }} />,
    titulo: 'Soy Admin',
    descripcion: 'Acceso restringido al panel de administración de la plataforma.',
    ruta: '/login/admin',
    label: 'Entrar como Admin',
  },
];

export default function LoginSelectionPage() {
  const navigate = useNavigate();

  return (
    <Box sx={{ minHeight: '100vh', bgcolor: 'background.default', display: 'flex', flexDirection: 'column' }}>
      <Box sx={{ bgcolor: 'primary.main', py: 6, textAlign: 'center' }}>
        <Typography variant="h3" fontWeight={800} color="white" gutterBottom>
          castilla.rooms
        </Typography>
        <Typography variant="h6" color="white" sx={{ opacity: 0.9 }}>
          Selecciona tu tipo de cuenta para iniciar sesión
        </Typography>
      </Box>

      <Container maxWidth="md" sx={{ py: 6, flexGrow: 1 }}>
        <Stack direction={{ xs: 'column', sm: 'row' }} spacing={3} justifyContent="center">
          {opciones.map((op) => (
            <Card
              key={op.ruta}
              sx={{
                flex: 1,
                display: 'flex',
                flexDirection: 'column',
                cursor: 'pointer',
                border: '2px solid transparent',
                transition: 'border-color 0.2s, box-shadow 0.2s',
                '&:hover': {
                  borderColor: 'primary.main',
                  boxShadow: 4,
                },
              }}
              onClick={() => navigate(op.ruta)}
            >
              <CardContent sx={{ p: 4, textAlign: 'center', flexGrow: 1, display: 'flex', flexDirection: 'column', gap: 1.5 }}>
                {op.icon}
                <Typography variant="h6" fontWeight={700}>{op.titulo}</Typography>
                <Typography color="text.secondary" variant="body2" sx={{ flexGrow: 1 }}>
                  {op.descripcion}
                </Typography>
                <Button variant="contained" fullWidth sx={{ mt: 2 }}>
                  {op.label}
                </Button>
              </CardContent>
            </Card>
          ))}
        </Stack>

        <Box sx={{ textAlign: 'center', mt: 5 }}>
          <Typography color="text.secondary" sx={{ mb: 1 }}>
            ¿No tienes cuenta?{' '}
            <Typography
              component="span"
              color="primary.main"
              fontWeight={600}
              sx={{ cursor: 'pointer', '&:hover': { textDecoration: 'underline' } }}
              onClick={() => navigate('/register')}
            >
              Regístrate aquí
            </Typography>
          </Typography>
          <Button startIcon={<ArrowBackIcon />} onClick={() => navigate('/')} sx={{ mt: 1 }}>
            Volver al inicio
          </Button>
        </Box>
      </Container>
    </Box>
  );
}
