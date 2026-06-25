import axiosClient from './axiosClient';

export const getTasks = async (period) => {
  const params = period ? { period } : {};
  const response = await axiosClient.get('/tasks', { params });
  return response.data;
};

export const createTask = async (taskData) => {
  const response = await axiosClient.post('/tasks', taskData);
  return response.data;
};

export const completeTask = async (id) => {
  const response = await axiosClient.put(`/tasks/${id}/complete`);
  return response.data;
};

export const deleteTask = async (id) => {
  const response = await axiosClient.delete(`/tasks/${id}`);
  return response.data;
};
