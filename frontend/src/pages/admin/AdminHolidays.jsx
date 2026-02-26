import { useState } from 'react';
import {
    Box, Typography, Card, CardContent, TextField, Button, Table, TableBody,
    TableCell, TableContainer, TableHead, TableRow, Paper, IconButton, Chip, Grid, MenuItem
} from '@mui/material';
import { Delete, Add } from '@mui/icons-material';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { format } from 'date-fns';
import api from '../../api/axios';
import toast from 'react-hot-toast';
import { motion, AnimatePresence } from 'framer-motion';

export default function AdminHolidays() {
    const [newDate, setNewDate] = useState('');
    const [newName, setNewName] = useState('');
    const [newType, setNewType] = useState('national');
    const queryClient = useQueryClient();

    const { data: holidays = [] } = useQuery({
        queryKey: ['holidays'],
        queryFn: async () => { const { data } = await api.get('/holidays'); return data; },
    });

    const addMutation = useMutation({
        mutationFn: async () => {
            const { data } = await api.post('/holidays', { date: newDate, name: newName, type: newType });
            return data;
        },
        onSuccess: () => {
            toast.success('Holiday added');
            queryClient.invalidateQueries({ queryKey: ['holidays'] });
            setNewDate('');
            setNewName('');
        },
        onError: (err) => toast.error(err.response?.data?.message || 'Failed to add'),
    });

    const deleteMutation = useMutation({
        mutationFn: async (id) => { await api.delete(`/holidays/${id}`); },
        onSuccess: () => {
            toast.success('Holiday removed');
            queryClient.invalidateQueries({ queryKey: ['holidays'] });
        },
    });

    const upcoming = holidays.filter(h => new Date(h.date) >= new Date());
    const past = holidays.filter(h => new Date(h.date) < new Date());

    return (
        <Box>
            <Typography variant="h4" fontWeight={800} sx={{ mb: 3 }}>Holiday Management</Typography>

            {/* Add Holiday */}
            <Card sx={{ mb: 3 }}>
                <CardContent>
                    <Typography variant="h6" fontWeight={700} sx={{ mb: 2 }}>Add Holiday</Typography>
                    <Grid container spacing={2} alignItems="center">
                        <Grid item xs={12} md={3}>
                            <TextField
                                fullWidth type="date" size="small" label="Date"
                                value={newDate} onChange={(e) => setNewDate(e.target.value)}
                                InputLabelProps={{ shrink: true }}
                            />
                        </Grid>
                        <Grid item xs={12} md={4}>
                            <TextField
                                fullWidth size="small" label="Holiday Name"
                                value={newName} onChange={(e) => setNewName(e.target.value)}
                            />
                        </Grid>
                        <Grid item xs={12} md={3}>
                            <TextField
                                fullWidth size="small" label="Type" select
                                value={newType} onChange={(e) => setNewType(e.target.value)}
                            >
                                {['national', 'optional', 'restricted'].map(t => (
                                    <MenuItem key={t} value={t}>{t.charAt(0).toUpperCase() + t.slice(1)}</MenuItem>
                                ))}
                            </TextField>
                        </Grid>
                        <Grid item xs={12} md={2}>
                            <Button
                                fullWidth variant="contained" startIcon={<Add />}
                                onClick={() => addMutation.mutate()}
                                disabled={!newDate || !newName || addMutation.isPending}
                            >
                                Add
                            </Button>
                        </Grid>
                    </Grid>
                </CardContent>
            </Card>

            {/* Upcoming */}
            <Typography variant="h6" fontWeight={700} sx={{ mb: 1 }}>Upcoming Holidays ({upcoming.length})</Typography>
            <TableContainer component={Paper} sx={{ borderRadius: 2, mb: 3 }}>
                <Table size="small">
                    <TableHead>
                        <TableRow>
                            <TableCell sx={{ fontWeight: 700 }}>Date</TableCell>
                            <TableCell sx={{ fontWeight: 700 }}>Name</TableCell>
                            <TableCell sx={{ fontWeight: 700 }}>Type</TableCell>
                            <TableCell sx={{ fontWeight: 700 }}>Actions</TableCell>
                        </TableRow>
                    </TableHead>
                    <TableBody>
                        <AnimatePresence>
                            {upcoming.map(h => (
                                <motion.tr key={h._id} layout initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                                    style={{ display: 'table-row' }}
                                >
                                    <TableCell>{format(new Date(h.date), 'EEEE, MMM dd, yyyy')}</TableCell>
                                    <TableCell><Typography fontWeight={600}>{h.name}</Typography></TableCell>
                                    <TableCell>
                                        <Chip
                                            label={h.type} size="small"
                                            color={h.type === 'national' ? 'warning' : h.type === 'optional' ? 'info' : 'default'}
                                        />
                                    </TableCell>
                                    <TableCell>
                                        <IconButton size="small" onClick={() => deleteMutation.mutate(h._id)} color="error">
                                            <Delete fontSize="small" />
                                        </IconButton>
                                    </TableCell>
                                </motion.tr>
                            ))}
                        </AnimatePresence>
                    </TableBody>
                </Table>
            </TableContainer>

            {past.length > 0 && (
                <>
                    <Typography variant="h6" fontWeight={700} sx={{ mb: 1, color: 'text.secondary' }}>Past Holidays ({past.length})</Typography>
                    <TableContainer component={Paper} sx={{ borderRadius: 2, opacity: 0.6 }}>
                        <Table size="small">
                            <TableBody>
                                {past.map(h => (
                                    <TableRow key={h._id}>
                                        <TableCell>{format(new Date(h.date), 'MMM dd, yyyy')}</TableCell>
                                        <TableCell>{h.name}</TableCell>
                                        <TableCell><Chip label={h.type} size="small" /></TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    </TableContainer>
                </>
            )}
        </Box>
    );
}
