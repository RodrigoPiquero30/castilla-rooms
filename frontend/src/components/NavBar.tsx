import { useState } from 'react';
import {
  AppBar, Toolbar, Typography, Button, Box, IconButton,
  Menu, MenuItem, Avatar, Divider, useTheme,
} from '@mui/material';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function NavBar() {
  const { isAuthenticated, user, logout } = useAuth();
  const navigate = useNavigate();
  const theme = useTheme();
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);

  const handleMenu = (e: React.MouseEvent<HTMLElement>) => setAnchorEl(e.currentTarget);
  const handleClose = () => setAnchorEl(null);

  const handleLogout = () => {
    handleClose();
    logout();
    navigate('/');
  };

  const getLandingPath = () => {
    if (!user) return '/';
    if (user.rol === 'admin') return '/admin/agencias';
    if (user.rol === 'agencia') return '/agencia/dashboard';
    return '/cliente/dashboard';
  };

  const getDisplayName = () => {
    if (!user) return '';
    if (user.rol === 'admin') return 'Administrador';
    if (user.rol === 'agencia') return user.razon_social ?? user.email ?? 'Agencia';
    return user.nombre ?? user.email ?? 'Cliente';
  };

  return (
    <AppBar position="sticky" elevation={1}>
      <Toolbar>
        <Typography
          variant="h6"
          sx={{ flexGrow: 1, cursor: 'pointer', fontWeight: 700, letterSpacing: '-0.5px' }}
          onClick={() => navigate(getLandingPath())}
        >
          castilla.rooms
        </Typography>

        {isAuthenticated && user ? (
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            {user.rol !== 'admin' && (
              <Button color="inherit" onClick={() => navigate(getLandingPath())}>
                Mi espacio
              </Button>
            )}
            <IconButton color="inherit" onClick={handleMenu}>
              <Avatar sx={{ width: 32, height: 32, bgcolor: theme.palette.secondary.main, fontSize: 14 }}>
                {getDisplayName().charAt(0).toUpperCase()}
              </Avatar>
            </IconButton>
            <Menu anchorEl={anchorEl} open={Boolean(anchorEl)} onClose={handleClose}>
              <MenuItem disabled sx={{ opacity: 1 }}>
                <Typography variant="caption" color="text.secondary">
                  {getDisplayName()}
                </Typography>
              </MenuItem>
              <Divider />
              {user.rol === 'cliente' && (
                <MenuItem onClick={() => { handleClose(); navigate('/cliente/perfil'); }}>Mi perfil</MenuItem>
              )}
              {user.rol === 'agencia' && (
                <MenuItem onClick={() => { handleClose(); navigate('/agencia/perfil'); }}>Mi perfil</MenuItem>
              )}
              <MenuItem onClick={handleLogout} sx={{ color: 'error.main' }}>
                Cerrar sesión
              </MenuItem>
            </Menu>
          </Box>
        ) : (
          <Box sx={{ display: 'flex', gap: 1 }}>
            <Button color="inherit" onClick={() => navigate('/register')}>Registrarse</Button>
            <Button variant="outlined" color="inherit" onClick={() => navigate('/login')}>
              Iniciar sesión
            </Button>
          </Box>
        )}
      </Toolbar>
    </AppBar>
  );
}
