import React, { useState } from 'react';
import {
  Container,
  Paper,
  Typography,
  Button,
  Box,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Chip,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  AppBar,
  Toolbar,
  IconButton,
  Stack,
} from '@mui/material';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { Add as AddIcon, Logout as LogoutIcon } from '@mui/icons-material';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useAuth } from '../contexts/AuthContext';
import { useForm, Controller } from 'react-hook-form';
import dayjs, { Dayjs } from 'dayjs';
import api from '../services/api';

interface RequestForm {
  base: string;
  buildingName: string;
  buildingNumber: string;
  roomNumber: string;
  description: string;
  requestedDate: Dayjs | null;
}

interface Request {
  id: string;
  base: string;
  buildingName: string;
  buildingNumber: string;
  roomNumber: string;
  description: string;
  requestedDate: string;
  status: string;
  createdAt: string;
  scheduledTime?: string;
  maintenanceNotes?: string;
}

const SoldierDashboard: React.FC = () => {
  const { user, logout } = useAuth();
  const [openDialog, setOpenDialog] = useState(false);
  const queryClient = useQueryClient();
  
  const { control, register, handleSubmit, reset, formState: { errors } } = useForm<RequestForm>({
    defaultValues: {
      requestedDate: null,
    }
  });

  const { data: requests = [] } = useQuery<Request[]>({
    queryKey: ['myRequests'],
    queryFn: async () => {
      const response = await api.get('/requests/my');
      return response.data;
    },
  });

  const createRequestMutation = useMutation({
    mutationFn: async (data: RequestForm) => {
      const requestData = {
        ...data,
        requestedDate: data.requestedDate?.format('YYYY-MM-DD'),
      };
      const response = await api.post('/requests', requestData);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['myRequests'] });
      setOpenDialog(false);
      reset();
    },
  });

  const onSubmit = (data: RequestForm) => {
    createRequestMutation.mutate(data);
  };

  const getStatusLabel = (status: string) => {
    const statusMap: Record<string, { label: string; color: any }> = {
      'pending_commander': { label: 'ממתין לאישור מפקד', color: 'warning' },
      'pending_maintenance': { label: 'ממתין לאישור בינוי', color: 'info' },
      'approved': { label: 'אושר', color: 'success' },
      'rejected': { label: 'נדחה', color: 'error' },
      'completed': { label: 'הושלם', color: 'default' },
    };
    
    const statusInfo = statusMap[status] || { label: status, color: 'default' };
    return <Chip label={statusInfo.label} color={statusInfo.color} size="small" />;
  };

  return (
    <>
      <AppBar position="static">
        <Toolbar>
          <Typography variant="h6" sx={{ flexGrow: 1 }}>
            מערכת ניהול תקלות בינוי - {user?.fullName}
          </Typography>
          <IconButton color="inherit" onClick={logout}>
            <LogoutIcon />
          </IconButton>
        </Toolbar>
      </AppBar>

      <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
        <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
          <Typography variant="h4">הבקשות שלי</Typography>
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={() => setOpenDialog(true)}
          >
            בקשה חדשה
          </Button>
        </Box>

        <TableContainer component={Paper}>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>תאריך בקשה</TableCell>
                <TableCell>בסיס</TableCell>
                <TableCell>בניין</TableCell>
                <TableCell>חדר</TableCell>
                <TableCell>תיאור</TableCell>
                <TableCell>תאריך מבוקש</TableCell>
                <TableCell>סטטוס</TableCell>
                <TableCell>שעה מתוכננת</TableCell>
                <TableCell>הערות</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {requests.map((request) => (
                <TableRow key={request.id}>
                  <TableCell>
                    {dayjs(request.createdAt).format('DD/MM/YYYY')}
                  </TableCell>
                  <TableCell>{request.base}</TableCell>
                  <TableCell>{request.buildingName} {request.buildingNumber}</TableCell>
                  <TableCell>{request.roomNumber}</TableCell>
                  <TableCell>{request.description || '-'}</TableCell>
                  <TableCell>
                    {dayjs(request.requestedDate).format('DD/MM/YYYY')}
                  </TableCell>
                  <TableCell>{getStatusLabel(request.status)}</TableCell>
                  <TableCell>{request.scheduledTime || '-'}</TableCell>
                  <TableCell>{request.maintenanceNotes || '-'}</TableCell>
                </TableRow>
              ))}
              {requests.length === 0 && (
                <TableRow>
                  <TableCell colSpan={9} align="center">
                    אין בקשות להצגה
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </TableContainer>

        <Dialog open={openDialog} onClose={() => setOpenDialog(false)} maxWidth="sm" fullWidth>
          <form onSubmit={handleSubmit(onSubmit)}>
            <DialogTitle>בקשה חדשה לתיקון</DialogTitle>
            <DialogContent>
              <Stack spacing={2} sx={{ mt: 1 }}>
                <TextField
                  {...register('base', { required: 'שדה חובה' })}
                  fullWidth
                  label="בסיס"
                  error={!!errors.base}
                  helperText={errors.base?.message}
                />
                <Box sx={{ display: 'flex', gap: 2 }}>
                  <TextField
                    {...register('buildingName', { required: 'שדה חובה' })}
                    fullWidth
                    label="שם בניין"
                    error={!!errors.buildingName}
                    helperText={errors.buildingName?.message}
                  />
                  <TextField
                    {...register('buildingNumber', { required: 'שדה חובה' })}
                    fullWidth
                    label="מספר בניין"
                    error={!!errors.buildingNumber}
                    helperText={errors.buildingNumber?.message}
                  />
                </Box>
                <TextField
                  {...register('roomNumber', { required: 'שדה חובה' })}
                  fullWidth
                  label="מספר חדר"
                  error={!!errors.roomNumber}
                  helperText={errors.roomNumber?.message}
                />
                <TextField
                  {...register('description')}
                  fullWidth
                  label="תיאור התקלה"
                  multiline
                  rows={3}
                />
                <Controller
                  name="requestedDate"
                  control={control}
                  rules={{ required: 'שדה חובה' }}
                  render={({ field }) => (
                    <DatePicker
                      label="תאריך מבוקש לטיפול"
                      value={field.value}
                      onChange={field.onChange}
                      minDate={dayjs()}
                      slotProps={{
                        textField: {
                          fullWidth: true,
                          error: !!errors.requestedDate,
                          helperText: errors.requestedDate?.message,
                        },
                      }}
                    />
                  )}
                />
              </Stack>
            </DialogContent>
            <DialogActions>
              <Button onClick={() => setOpenDialog(false)}>ביטול</Button>
              <Button 
                type="submit" 
                variant="contained"
                disabled={createRequestMutation.isPending}
              >
                שלח בקשה
              </Button>
            </DialogActions>
          </form>
        </Dialog>
      </Container>
    </>
  );
};

export default SoldierDashboard;