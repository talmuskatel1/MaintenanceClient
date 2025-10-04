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
  MenuItem,
  FormControl,
  InputLabel,
  Select,
} from '@mui/material';
import { useAuth } from '../contexts/AuthContext';
import { Link as RouterLink } from 'react-router-dom';
import { useForm, Controller } from 'react-hook-form';

interface SignupForm {
  fullName: string;
  personalNumber: string;
  password: string;
  confirmPassword: string;
  role: 'soldier' | 'commander' | 'maintenance';
}

const Signup: React.FC = () => {
  const { signup } = useAuth();
  const [error, setError] = useState<string>('');
  const { register, handleSubmit, control, watch, formState: { errors, isSubmitting } } = useForm<SignupForm>();

  const password = watch('password');

  const onSubmit = async (data: SignupForm) => {
    try {
      setError('');
      const { confirmPassword, ...signupData } = data;
      await signup(signupData);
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
            הרשמה
          </Typography>
          
          {error && <Alert severity="error" sx={{ mt: 2 }}>{error}</Alert>}
          
          <Box component="form" onSubmit={handleSubmit(onSubmit)} sx={{ mt: 3 }}>
            <TextField
              {...register('fullName', { 
                required: 'שם מלא הוא שדה חובה',
                minLength: { value: 2, message: 'שם חייב להכיל לפחות 2 תווים' }
              })}
              margin="normal"
              required
              fullWidth
              label="שם מלא"
              autoFocus
              error={!!errors.fullName}
              helperText={errors.fullName?.message}
            />
            
            <TextField
              {...register('personalNumber', { 
                required: 'מספר אישי הוא שדה חובה',
                pattern: {
                  value: /^[0-9]+$/,
                  message: 'מספר אישי חייב להכיל ספרות בלבד'
                }
              })}
              margin="normal"
              required
              fullWidth
              label="מספר אישי"
              error={!!errors.personalNumber}
              helperText={errors.personalNumber?.message}
            />
            
            <TextField
              {...register('password', { 
                required: 'סיסמה היא שדה חובה',
                minLength: { value: 6, message: 'סיסמה חייבת להכיל לפחות 6 תווים' }
              })}
              margin="normal"
              required
              fullWidth
              label="סיסמה"
              type="password"
              error={!!errors.password}
              helperText={errors.password?.message}
            />
            
            <TextField
              {...register('confirmPassword', { 
                required: 'אימות סיסמה הוא שדה חובה',
                validate: value => value === password || 'הסיסמאות אינן תואמות'
              })}
              margin="normal"
              required
              fullWidth
              label="אימות סיסמה"
              type="password"
              error={!!errors.confirmPassword}
              helperText={errors.confirmPassword?.message}
            />
            
            <FormControl fullWidth margin="normal" required error={!!errors.role}>
              <InputLabel>תפקיד</InputLabel>
              <Controller
                name="role"
                control={control}
                defaultValue="soldier"
                rules={{ required: 'תפקיד הוא שדה חובה' }}
                render={({ field }) => (
                  <Select {...field} label="תפקיד">
                    <MenuItem value="soldier">חייל</MenuItem>
                    <MenuItem value="commander">מפקד</MenuItem>
                    <MenuItem value="maintenance">איש בינוי</MenuItem>
                  </Select>
                )}
              />
            </FormControl>
            
            <Button
              type="submit"
              fullWidth
              variant="contained"
              sx={{ mt: 3, mb: 2 }}
              disabled={isSubmitting}
            >
              הרשם
            </Button>
            
            <Box sx={{ textAlign: 'center' }}>
              <Link component={RouterLink} to="/login" variant="body2">
                יש לך כבר חשבון? התחבר כאן
              </Link>
            </Box>
          </Box>
        </Paper>
      </Box>
    </Container>
  );
};

export default Signup;