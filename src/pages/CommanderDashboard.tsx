import React from 'react';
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
  Stack,
  Box,
} from '@mui/material';
import {
  Logout as LogoutIcon,
  Check as CheckIcon,
  Close as CloseIcon,
} from '@mui/icons-material';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useAuth } from '../contexts/AuthContext';
import dayjs from 'dayjs';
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
  soldier: {
    fullName: string;
    personalNumber: string;
  };
}

const CommanderDashboard: React.FC = () => {
  const { user, logout } = useAuth();
  const queryClient = useQueryClient();

  const { data: pendingRequests = [] } = useQuery<Request[]>({
    queryKey: ['pendingCommanderRequests'],
    queryFn: async () => {
      const response = await api.get('/requests/pending-commander');
      return response.data;
    },
  });

  const approveRequestMutation = useMutation({
    mutationFn: async (requestId: string) => {
      const response = await api.put(`/requests/${requestId}/commander-action`, {
        action: 'approve',
      });
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['pendingCommanderRequests'] });
    },
  });

  const rejectRequestMutation = useMutation({
    mutationFn: async (requestId: string) => {
      const response = await api.put(`/requests/${requestId}/commander-action`, {
        action: 'reject',
      });
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['pendingCommanderRequests'] });
    },
  });

  const handleApprove = (requestId: string) => {
    if (confirm('האם אתה בטוח שברצונך לאשר את הבקשה?')) {
      approveRequestMutation.mutate(requestId);
    }
  };

  const handleReject = (requestId: string) => {
    if (confirm('האם אתה בטוח שברצונך לדחות את הבקשה?')) {
      rejectRequestMutation.mutate(requestId);
    }
  };

  return (
    <>
      <AppBar position="static">
        <Toolbar>
          <Typography variant="h6" sx={{ flexGrow: 1 }}>
            לוח בקרה - מפקד - {user?.fullName}
          </Typography>
          <IconButton color="inherit" onClick={logout}>
            <LogoutIcon />
          </IconButton>
        </Toolbar>
      </AppBar>

      <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
        <Typography variant="h4" gutterBottom>
          בקשות ממתינות לאישור
        </Typography>

        <Box sx={{ mb: 3 }}>
          <Card sx={{ maxWidth: 300 }}>
            <CardContent>
              <Typography color="text.secondary" gutterBottom>
                בקשות ממתינות
              </Typography>
              <Typography variant="h3">
                {pendingRequests.length}
              </Typography>
            </CardContent>
          </Card>
        </Box>

        <TableContainer component={Paper}>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>תאריך הגשה</TableCell>
                <TableCell>שם החייל</TableCell>
                <TableCell>מספר אישי</TableCell>
                <TableCell>בסיס</TableCell>
                <TableCell>בניין</TableCell>
                <TableCell>חדר</TableCell>
                <TableCell>תיאור</TableCell>
                <TableCell>תאריך מבוקש</TableCell>
                <TableCell align="center">פעולות</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {pendingRequests.map((request) => (
                <TableRow key={request.id}>
                  <TableCell>
                    {dayjs(request.createdAt).format('DD/MM/YYYY HH:mm')}
                  </TableCell>
                  <TableCell>{request.soldier.fullName}</TableCell>
                  <TableCell>{request.soldier.personalNumber}</TableCell>
                  <TableCell>{request.base}</TableCell>
                  <TableCell>
                    {request.buildingName} {request.buildingNumber}
                  </TableCell>
                  <TableCell>{request.roomNumber}</TableCell>
                  <TableCell>{request.description || '-'}</TableCell>
                  <TableCell>
                    {dayjs(request.requestedDate).format('DD/MM/YYYY')}
                  </TableCell>
                  <TableCell align="center">
                    <Stack direction="row" spacing={1} justifyContent="center">
                      <Button
                        variant="contained"
                        color="success"
                        size="small"
                        startIcon={<CheckIcon />}
                        onClick={() => handleApprove(request.id)}
                        disabled={
                          approveRequestMutation.isPending ||
                          rejectRequestMutation.isPending
                        }
                      >
                        אשר
                      </Button>
                      <Button
                        variant="contained"
                        color="error"
                        size="small"
                        startIcon={<CloseIcon />}
                        onClick={() => handleReject(request.id)}
                        disabled={
                          approveRequestMutation.isPending ||
                          rejectRequestMutation.isPending
                        }
                      >
                        דחה
                      </Button>
                    </Stack>
                  </TableCell>
                </TableRow>
              ))}
              {pendingRequests.length === 0 && (
                <TableRow>
                  <TableCell colSpan={9} align="center">
                    אין בקשות ממתינות לאישור
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </TableContainer>
      </Container>
    </>
  );
};

export default CommanderDashboard;