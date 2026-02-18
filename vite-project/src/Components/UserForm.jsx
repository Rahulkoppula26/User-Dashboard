import React, { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import axios from 'axios';
import { useNavigate, useParams } from 'react-router-dom';
import {
  TextField,
  Button,
  Box,
  Typography,
} from '@mui/material';
import { toast } from 'react-toastify';

const schema = yup.object({
  name: yup.string().required('Name is required'),
  email: yup.string().email('Invalid email').required('Email is required'),
  age: yup.number().positive().integer().required('Age is required'),
});

const UserForm = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { register, handleSubmit, setValue, formState: { errors } } = useForm({
    resolver: yupResolver(schema),
  });

  useEffect(() => {
    if (id) {
      const fetchUser = async () => {
        try {
          const response = await axios.get(`http://localhost:5000/api/users/${id}`);
          setValue('name', response.data.name);
          setValue('email', response.data.email);
          setValue('age', response.data.age);
        } catch (error) {
          console.error('Error fetching user:', error);
          toast.error('Error fetching user');
        }
      };
      fetchUser();
    }
  }, [id, setValue]);

  const onSubmit = async (data) => {
    try {
      const payload = { ...data, age: Number(data.age) };
      if (id) {
        await axios.put(`http://localhost:5000/api/users/${id}`, payload);
        toast.success('User updated');
      } else {
        await axios.post('http://localhost:5000/api/users', payload);
        toast.success('User added');
      }
      navigate('/');
    } catch (error) {
      if (error.response) {
        console.log('Status:', error.response.status);
        console.log('Data:', error.response.data);   // backend error message
      } else {
        console.log('Error:', error.message);
      }
      const errorMessage = error.response?.data?.message || 'Error saving user';
      toast.error(errorMessage);
      console.error('Error saving user:', error);
    }
  };

  return (
    <Box sx={{ p: 2, maxWidth: 400, mx: 'auto' }}>
      <Typography variant="h4" gutterBottom>
        {id ? 'Edit User' : 'Add User'}
      </Typography>
      <form onSubmit={handleSubmit(onSubmit)}>
        <TextField
          fullWidth
          label="Name"
          {...register('name')}
          error={!!errors.name}
          helperText={errors.name?.message}
          margin="normal"
        />
        <TextField
          fullWidth
          label="Email"
          {...register('email')}
          error={!!errors.email}
          helperText={errors.email?.message}
          margin="normal"
        />
        <TextField
          fullWidth
          label="Age"
          type="number"
          {...register('age')}
          error={!!errors.age}
          helperText={errors.age?.message}
          margin="normal"
        />
        <Button type="submit" variant="contained" sx={{ mt: 2 }}>
          {id ? 'Update' : 'Add'}
        </Button>
      </form>
    </Box>
  );
};

export default UserForm;
