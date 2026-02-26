import { useState } from 'react';
import {
    Box, Typography, Card, CardContent, Table, TableBody, TableCell, TableContainer,
    TableHead, TableRow, Paper, TextField, Chip, IconButton, Dialog, DialogTitle,
    DialogContent, DialogActions, Button, MenuItem, Select, FormControl, InputLabel,
    Grid
} from '@mui/material';
import { Edit, Block, CheckCircle, Search } from '@mui/icons-material';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '../../api/axios';
import toast from 'react-hot-toast';

export default function AdminUsers() {
    const [search, setSearch] = useState('');
    const [filterSquad, setFilterSquad] = useState('');
    const [filterBatch, setFilterBatch] = useState('');
    const [editUser, setEditUser] = useState(null);
    const queryClient = useQueryClient();

    const { data: users = [], isLoading } = useQuery({
        queryKey: ['admin-users', search, filterSquad, filterBatch],
        queryFn: async () => {
            const params = new URLSearchParams();
            if (search) params.set('search', search);
            if (filterSquad) params.set('squad', filterSquad);
            if (filterBatch) params.set('batch', filterBatch);
            const { data } = await api.get(`/admin/users?${params.toString()}`);
            return data;
        },
    });

    const updateMutation = useMutation({
        mutationFn: async ({ id, updates }) => {
            const { data } = await api.patch(`/admin/users/${id}`, updates);
            return data;
        },
        onSuccess: () => {
            toast.success('User updated');
            queryClient.invalidateQueries({ queryKey: ['admin-users'] });
            setEditUser(null);
        },
        onError: (err) => toast.error(err.response?.data?.message || 'Update failed'),
    });

    return (
        <Box>
            <Typography variant="h4" fontWeight={800} sx={{ mb: 3 }}>User Management</Typography>

            <Card sx={{ mb: 2 }}>
                <CardContent>
                    <Grid container spacing={2} alignItems="center">
                        <Grid item xs={12} md={4}>
                            <TextField
                                fullWidth size="small" placeholder="Search name, email, ID..."
                                value={search} onChange={(e) => setSearch(e.target.value)}
                                InputProps={{ startAdornment: <Search sx={{ mr: 1, color: 'text.secondary' }} /> }}
                            />
                        </Grid>
                        <Grid item xs={6} md={2}>
                            <FormControl fullWidth size="small">
                                <InputLabel>Squad</InputLabel>
                                <Select value={filterSquad} onChange={(e) => setFilterSquad(e.target.value)} label="Squad">
                                    <MenuItem value="">All</MenuItem>
                                    {Array.from({ length: 10 }, (_, i) => (
                                        <MenuItem key={i + 1} value={i + 1}>Squad {i + 1}</MenuItem>
                                    ))}
                                </Select>
                            </FormControl>
                        </Grid>
                        <Grid item xs={6} md={2}>
                            <FormControl fullWidth size="small">
                                <InputLabel>Batch</InputLabel>
                                <Select value={filterBatch} onChange={(e) => setFilterBatch(e.target.value)} label="Batch">
                                    <MenuItem value="">All</MenuItem>
                                    <MenuItem value={1}>Batch 1</MenuItem>
                                    <MenuItem value={2}>Batch 2</MenuItem>
                                </Select>
                            </FormControl>
                        </Grid>
                        <Grid item xs={12} md={4}>
                            <Typography variant="body2" color="text.secondary">{users.length} users found</Typography>
                        </Grid>
                    </Grid>
                </CardContent>
            </Card>

            <TableContainer component={Paper} sx={{ borderRadius: 2, bgcolor: 'background.paper' }}>
                <Table size="small">
                    <TableHead>
                        <TableRow>
                            <TableCell sx={{ fontWeight: 700 }}>Name</TableCell>
                            <TableCell sx={{ fontWeight: 700 }}>Employee ID</TableCell>
                            <TableCell sx={{ fontWeight: 700 }}>Squad</TableCell>
                            <TableCell sx={{ fontWeight: 700 }}>Batch</TableCell>
                            <TableCell sx={{ fontWeight: 700 }}>Seat #</TableCell>
                            <TableCell sx={{ fontWeight: 700 }}>Status</TableCell>
                            <TableCell sx={{ fontWeight: 700 }}>Actions</TableCell>
                        </TableRow>
                    </TableHead>
                    <TableBody>
                        {users.map(u => (
                            <TableRow key={u._id} sx={{ '&:hover': { bgcolor: 'rgba(0,200,255,0.02)' } }}>
                                <TableCell>
                                    <Typography variant="body2" fontWeight={600}>{u.name}</Typography>
                                    <Typography variant="caption" color="text.secondary">{u.email}</Typography>
                                </TableCell>
                                <TableCell>{u.employeeId}</TableCell>
                                <TableCell><Chip label={u.squad} size="small" /></TableCell>
                                <TableCell>
                                    <Chip
                                        label={`Batch ${u.batch}`} size="small"
                                        sx={{
                                            bgcolor: u.batch === 1 ? 'rgba(0,200,255,0.1)' : 'rgba(124,58,237,0.1)',
                                            color: u.batch === 1 ? '#00C8FF' : '#A78BFA',
                                        }}
                                    />
                                </TableCell>
                                <TableCell>{u.assignedSeatNumber}</TableCell>
                                <TableCell>
                                    <Chip
                                        label={u.isActive ? 'Active' : 'Inactive'}
                                        size="small"
                                        color={u.isActive ? 'success' : 'default'}
                                    />
                                </TableCell>
                                <TableCell>
                                    <IconButton size="small" onClick={() => setEditUser(u)}><Edit fontSize="small" /></IconButton>
                                    <IconButton
                                        size="small"
                                        onClick={() => updateMutation.mutate({ id: u._id, updates: { isActive: !u.isActive } })}
                                    >
                                        {u.isActive ? <Block fontSize="small" color="error" /> : <CheckCircle fontSize="small" color="success" />}
                                    </IconButton>
                                </TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            </TableContainer>

            {/* Edit Dialog */}
            <Dialog
                open={!!editUser} onClose={() => setEditUser(null)} maxWidth="sm" fullWidth
                PaperProps={{ sx: { bgcolor: '#0F1629', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 3 } }}
            >
                <DialogTitle fontWeight={700}>Edit User</DialogTitle>
                <DialogContent>
                    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, mt: 1 }}>
                        <TextField label="Name" fullWidth defaultValue={editUser?.name} onChange={(e) => setEditUser(prev => ({ ...prev, name: e.target.value }))} />
                        <TextField label="Squad" type="number" fullWidth defaultValue={editUser?.squad} inputProps={{ min: 1, max: 10 }} onChange={(e) => setEditUser(prev => ({ ...prev, squad: parseInt(e.target.value) }))} />
                        <TextField label="Seat Number" type="number" fullWidth defaultValue={editUser?.assignedSeatNumber} inputProps={{ min: 1, max: 50 }} onChange={(e) => setEditUser(prev => ({ ...prev, assignedSeatNumber: parseInt(e.target.value) }))} />
                    </Box>
                </DialogContent>
                <DialogActions sx={{ p: 2 }}>
                    <Button onClick={() => setEditUser(null)} variant="outlined">Cancel</Button>
                    <Button
                        variant="contained"
                        onClick={() => updateMutation.mutate({
                            id: editUser._id,
                            updates: { name: editUser.name, squad: editUser.squad, assignedSeatNumber: editUser.assignedSeatNumber }
                        })}
                    >
                        Save
                    </Button>
                </DialogActions>
            </Dialog>
        </Box>
    );
}
