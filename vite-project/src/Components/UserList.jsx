import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import {
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Button,
  TextField,
  Box,
} from '@mui/material';

// popup notification library
import { toast } from 'react-toastify';

const UserList = () => {
  const [users, setUsers] = useState([]);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');

  useEffect(() => {
    const fetchUsers = async () => {
      try {
        const response = await axios.get(`http://localhost:5000/api/users?page=${page}&search=${search}`);
        setUsers(response.data.users);
      } catch {
        // popup error notification
        toast.error('Error fetching users');
      }
    };
    fetchUsers();
  }, [page, search]);

  const handleDelete = async (id) => {
    try {
      await axios.delete(`http://localhost:5000/api/users/${id}`);
      toast.success('User deleted');
      // Refetch users after deletion
      const response = await axios.get(`http://localhost:5000/api/users?page=${page}&search=${search}`);
      setUsers(response.data.users);
      // If no users on current page and not on first page, go to previous page
      if (response.data.users.length === 0 && page > 1) {
        setPage(page - 1);
      }
    } catch {
        // popup error notification
      toast.error('Error deleting user');
    }
  };

  const handleExport = async () => {
    try {
      const response = await axios.get('http://localhost:5000/api/users/export/csv', {
        responseType: 'blob',
      });
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', 'users.csv');
      document.body.appendChild(link);
      link.click();
      toast.success('CSV exported');
    } catch {
        // popup error notification
      toast.error('Error exporting CSV');
    }
  };

  return (
    <Box sx={{ m: 2, p: 2 }}>
      <h2>Candidates List</h2>
      <Box sx={{ display: 'flex', justifyContent: 'space-evenly', mb: 2 }} className="user-list-controls">
        <TextField
          label="Search by name"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <Button variant="contained" component={Link} to="/add">
          Add User
        </Button>
        <Button variant="outlined" onClick={handleExport}>
          Export CSV
        </Button>
      </Box>
      <TableContainer component={Paper} className="responsive-table">
        <Table>
          <TableHead>
            <TableRow>
              <TableCell className='t-head' >Name</TableCell>
              <TableCell className='t-head' >Email</TableCell>
              <TableCell className='t-head' >Age</TableCell>
              <TableCell className='t-head' >Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {users.map((user) => (
              <TableRow key={user._id}>
                <TableCell>{user.name}</TableCell>
                <TableCell>{user.email}</TableCell>
                <TableCell>{user.age}</TableCell>
                <TableCell className="action-buttons">
                  <Button className="btn" component={Link} to={`/user/${user._id}`}>
                    View
                  </Button>
                  <Button className="btn" component={Link} to={`/edit/${user._id}`}>
                    Edit
                  </Button>
                  <Button className="btn"onClick={() => handleDelete(user._id)}>Delete</Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>
    </Box>
  );
};

export default UserList;
