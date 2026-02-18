import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import axios from 'axios';
import {
  Card,
  CardContent,
  Typography,
  Button,
  Box,
} from '@mui/material';
import { toast } from 'react-toastify';

const UserDetails = () => {
  const { id } = useParams();
  const [user, setUser] = useState(null);

  useEffect(() => {
    const fetchUser = async () => {
      try {
        const response = await axios.get(`http://localhost:5000/api/users/${id}`);
        setUser(response.data);
      } catch (error) {
        console.error(error);
        toast.error('Error fetching user');
      }
    };
    fetchUser();
  }, [id]);

  if (!user) return <div>Loading...</div>;

  return (
    <Box sx={{ p: 2, maxWidth: 800, mx: 'auto' }}>
      <Card>
        <CardContent>
          <Typography variant="h5" gutterBottom>
            User Details
          </Typography>
          <Typography><strong>Name:</strong> {user.name}</Typography>
          <Typography><strong>Email:</strong> {user.email}</Typography>
          <Typography><strong>Age:</strong> {user.age}</Typography>
          <Typography><strong>Created At:</strong> {new Date(user.createdAt).toLocaleDateString()}</Typography>
          <Box sx={{ mt: 2 }}>
            <Button variant="contained" component={Link} to={`/edit/${id}`}>
              Edit
            </Button>
            <Button variant="outlined" component={Link} to="/" sx={{ ml: 1 }}>
              Back to List
            </Button>
          </Box>
        </CardContent>
      </Card>
    </Box>
  );
};

export default UserDetails;
