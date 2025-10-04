import React, { useState } from 'react';
import {
  Container,
  Paper,
  TextField,
  Button,
  Typography,
  Box,
  Alert,
  Link,
} from '@mui/material';
import { useAuth } from '../contexts/AuthContext';
import { Link as RouterLink } from 'react-router-dom';
import { useForm } from 'react-hook-form';

interface LoginForm {
  personalNumber: string;
  password: string;
}

const Login: React.FC = () => {
  const { login } = useAuth();
  const [error, setError] = useState<string>('');
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<LoginForm>();

  const onSubmit = async (data: LoginForm) => {
    try {
      setError('');
      await login(data.personalNumber, data.password);
    } catch (err: any) {
      setError(err.message);
    }
  };

  return (
    <Container component="main" maxWidth="xs">
      <Box
        sx={{
          marginTop: 8,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
        }}
      >
        <Paper elevation={3} sx={{ p: 4, width: '100%' }}>
          <Typography component="h1" variant="h5" align="center" gutterBottom>
            מערכת ניהול תקלות בינוי
          </Typography>
          <Typography component="h2" variant="h6" align="center" color="text.secondary">
            התחברות
          </Typography>
          
          {error && <Alert severity="error" sx={{ mt: 2 }}>{error}</Alert>}
          
          <Box component="form" onSubmit={handleSubmit(onSubmit)} sx={{ mt: 3 }}>
            <TextField
              {...register('personalNumber', { 
                required: 'מספר אישי הוא שדה חובה' 
              })}
              margin="normal"
              required
              fullWidth
              label="מספר אישי"
              autoFocus
              error={!!errors.personalNumber}
              helperText={errors.personalNumber?.message}
            />
            
            <TextField
              {...register('password', { 
                required: 'סיסמה היא שדה חובה' 
              })}
              margin="normal"
              required
              fullWidth
              label="סיסמה"
              type="password"
              error={!!errors.password}
              helperText={errors.password?.message}
            />
            
            <Button
              type="submit"
              fullWidth
              variant="contained"
              sx={{ mt: 3, mb: 2 }}
              disabled={isSubmitting}
            >
              התחבר
            </Button>
            
            <Box sx={{ textAlign: 'center' }}>
              <Link component={RouterLink} to="/signup" variant="body2">
                אין לך חשבון? הרשם כאן
              </Link>
            </Box>
          </Box>
        </Paper>
      </Box>
    </Container>
  );
};

export default Login;