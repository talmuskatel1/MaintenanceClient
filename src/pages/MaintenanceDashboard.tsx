import React, { useState } from 'react';
import {
  Container,
  Paper,
  Typography,
  Button,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  AppBar,
  Toolbar,
  IconButton,
  Card,
  CardContent,
  Tabs,
  Tab,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Stack,
  Chip,
  Box,
} from '@mui/material';
import { TimePicker } from '@mui/x-date-pickers/TimePicker';
import {
  Logout as LogoutIcon,
  Close as CloseIcon,
  Done as DoneIcon,
  Schedule as ScheduleIcon,
} from '@mui/icons-material';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useAuth } from '../contexts/AuthContext';
import dayjs, { Dayjs } from 'dayjs';
import api from '../services/api';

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
  soldier: {
    fullName: string;
    personalNumber: string;
  };
  approvedByCommander?: {
    fullName: string;
  };
}

interface ApprovalDialogData {
  open: boolean;
  requestId: string | null;
}

const MaintenanceDashboard: React.FC = () => {
  const { user, logout } = useAuth();
  const queryClient = useQueryClient();
  const [currentTab, setCurrentTab] = useState(0);
  const [approvalDialog, setApprovalDialog] = useState<ApprovalDialogData>({
    open: false,
    requestId: null,
  });
  const [scheduledTime, setScheduledTime] = useState<Dayjs | null>(null);
  const [notes, setNotes] = useState('');

  const { data: pendingRequests = [] } = useQuery<Request[]>({
    queryKey: ['pendingMaintenanceRequests'],
    queryFn: async () => {
      const response = await api.get('/requests/pending-maintenance');
      return response.data;
    },
  });

  const { data: approvedRequests = [] } = useQuery<Request[]>({
    queryKey: ['approvedRequests'],
    queryFn: async () => {
      const response = await api.get('/requests/approved');
      return response.data;
    },
  });

  const approveRequestMutation = useMutation({
    mutationFn: async (data: { requestId: string; scheduledTime: string; notes: string }) => {
      const response = await api.put(`/requests/${data.requestId}/maintenance-action`, {
        action: 'approve',
        scheduledTime: data.scheduledTime,
        notes: data.notes,
      });
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['pendingMaintenanceRequests'] });
      queryClient.invalidateQueries({ queryKey: ['approvedRequests'] });
      setApprovalDialog({ open: false, requestId: null });
      setScheduledTime(null);
      setNotes('');
    },
  });

  const rejectRequestMutation = useMutation({
    mutationFn: async (data: { requestId: string; notes: string }) => {
      const response = await api.put(`/requests/${data.requestId}/maintenance-action`, {
        action: 'reject',
        notes: data.notes,
      });
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['pendingMaintenanceRequests'] });
    },
  });

  const completeRequestMutation = useMutation({
    mutationFn: async (requestId: string) => {
      const response = await api.put(`/requests/${requestId}/complete`);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['approvedRequests'] });
    },
  });

  const handleOpenApprovalDialog = (requestId: string) => {
    setApprovalDialog({ open: true, requestId });
  };

  const handleApprove = () => {
    if (approvalDialog.requestId && scheduledTime) {
      approveRequestMutation.mutate({
        requestId: approvalDialog.requestId,
        scheduledTime: scheduledTime.format('HH:mm'),
        notes,
      });
    }
  };

  const handleReject = (requestId: string) => {
    const rejectNotes = prompt('הערות לדחייה:');
    if (rejectNotes !== null) {
      rejectRequestMutation.mutate({ requestId, notes: rejectNotes });
    }
  };

  const handleComplete = (requestId: string) => {
    if (confirm('האם לסמן את הבקשה כהושלמה?')) {
      completeRequestMutation.mutate(requestId);
    }
  };

  const isRequestExpired = (requestedDate: string) => {
    return dayjs(requestedDate).isBefore(dayjs(), 'day');
  };

  return (
    <>
      <AppBar position="static">
        <Toolbar>
          <Typography variant="h6" sx={{ flexGrow: 1 }}>
            לוח בקרה - בינוי - {user?.fullName}
          </Typography>
          <IconButton color="inherit" onClick={logout}>
            <LogoutIcon />
          </IconButton>
        </Toolbar>
      </AppBar>

      <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
        <Typography variant="h4" gutterBottom>
          ניהול בקשות בינוי
        </Typography>

        <Box sx={{ display: 'flex', gap: 2, mb: 3 }}>
          <Card sx={{ minWidth: 200 }}>
            <CardContent>
              <Typography color="text.secondary" gutterBottom>
                בקשות ממתינות
              </Typography>
              <Typography variant="h3">{pendingRequests.length}</Typography>
            </CardContent>
          </Card>
          <Card sx={{ minWidth: 200 }}>
            <CardContent>
              <Typography color="text.secondary" gutterBottom>
                בקשות מאושרות
              </Typography>
              <Typography variant="h3">
                {approvedRequests.filter((r) => !isRequestExpired(r.requestedDate)).length}
              </Typography>
            </CardContent>
          </Card>
        </Box>

        <Paper sx={{ p: 2 }}>
          <Tabs value={currentTab} onChange={(_, newValue) => setCurrentTab(newValue)}>
            <Tab label={`בקשות ממתינות (${pendingRequests.length})`} />
            <Tab label={`בקשות מאושרות (${approvedRequests.length})`} />
          </Tabs>

          {currentTab === 0 && (
            <TableContainer sx={{ mt: 2 }}>
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell>תאריך הגשה</TableCell>
                    <TableCell>חייל</TableCell>
                    <TableCell>מיקום</TableCell>
                    <TableCell>תיאור</TableCell>
                    <TableCell>תאריך מבוקש</TableCell>
                    <TableCell>אושר ע"י</TableCell>
                    <TableCell align="center">פעולות</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {pendingRequests.map((request) => (
                    <TableRow key={request.id}>
                      <TableCell>
                        {dayjs(request.createdAt).format('DD/MM/YYYY')}
                      </TableCell>
                      <TableCell>
                        {request.soldier.fullName}
                        <br />
                        <Typography variant="caption">{request.soldier.personalNumber}</Typography>
                      </TableCell>
                      <TableCell>
                        {request.base}
                        <br />
                        {request.buildingName} {request.buildingNumber}, חדר {request.roomNumber}
                      </TableCell>
                      <TableCell>{request.description || '-'}</TableCell>
                      <TableCell>
                        {dayjs(request.requestedDate).format('DD/MM/YYYY')}
                      </TableCell>
                      <TableCell>{request.approvedByCommander?.fullName || '-'}</TableCell>
                      <TableCell align="center">
                        <Stack direction="row" spacing={1} justifyContent="center">
                          <Button
                            variant="contained"
                            color="success"
                            size="small"
                            startIcon={<ScheduleIcon />}
                            onClick={() => handleOpenApprovalDialog(request.id)}
                          >
                            קבע זמן
                          </Button>
                          <Button
                            variant="contained"
                            color="error"
                            size="small"
                            startIcon={<CloseIcon />}
                            onClick={() => handleReject(request.id)}
                          >
                            דחה
                          </Button>
                        </Stack>
                      </TableCell>
                    </TableRow>
                  ))}
                  {pendingRequests.length === 0 && (
                    <TableRow>
                      <TableCell colSpan={7} align="center">
                        אין בקשות ממתינות
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </TableContainer>
          )}

          {currentTab === 1 && (
            <TableContainer sx={{ mt: 2 }}>
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell>תאריך מתוכנן</TableCell>
                    <TableCell>שעה</TableCell>
                    <TableCell>חייל</TableCell>
                    <TableCell>מיקום</TableCell>
                    <TableCell>תיאור</TableCell>
                    <TableCell>הערות</TableCell>
                    <TableCell>סטטוס</TableCell>
                    <TableCell align="center">פעולות</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {approvedRequests
                    .filter((r) => !isRequestExpired(r.requestedDate))
                    .map((request) => (
                      <TableRow key={request.id}>
                        <TableCell>
                          {dayjs(request.requestedDate).format('DD/MM/YYYY')}
                        </TableCell>
                        <TableCell>
                          {request.scheduledTime || '-'}
                        </TableCell>
                        <TableCell>
                          {request.soldier.fullName}
                          <br />
                          <Typography variant="caption">
                            {request.soldier.personalNumber}
                          </Typography>
                        </TableCell>
                        <TableCell>
                          {request.base}
                          <br />
                          {request.buildingName} {request.buildingNumber}, חדר{' '}
                          {request.roomNumber}
                        </TableCell>
                        <TableCell>{request.description || '-'}</TableCell>
                        <TableCell>{request.maintenanceNotes || '-'}</TableCell>
                        <TableCell>
                          <Chip label="מאושר" color="success" size="small" />
                        </TableCell>
                        <TableCell align="center">
                          <Button
                            variant="contained"
                            color="primary"
                            size="small"
                            startIcon={<DoneIcon />}
                            onClick={() => handleComplete(request.id)}
                          >
                            סמן כהושלם
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                </TableBody>
              </Table>
            </TableContainer>
          )}
        </Paper>

        <Dialog
          open={approvalDialog.open}
          onClose={() => setApprovalDialog({ open: false, requestId: null })}
          maxWidth="sm"
          fullWidth
        >
          <DialogTitle>קביעת זמן טיפול</DialogTitle>
          <DialogContent>
            <Stack spacing={2} sx={{ mt: 2 }}>
              <TimePicker
                label="שעת הגעה"
                value={scheduledTime}
                onChange={setScheduledTime}
                slotProps={{
                  textField: {
                    fullWidth: true,
                    required: true,
                  },
                }}
              />
              <TextField
                label="הערות"
                multiline
                rows={3}
                fullWidth
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
              />
            </Stack>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setApprovalDialog({ open: false, requestId: null })}>
              ביטול
            </Button>
            <Button
              variant="contained"
              onClick={handleApprove}
              disabled={!scheduledTime || approveRequestMutation.isPending}
            >
              אשר ושלח
            </Button>
          </DialogActions>
        </Dialog>
      </Container>
    </>
  );
};

export default MaintenanceDashboard;