import axiosClient from './axiosClient';

export const getGoals = async () => {
  const response = await axiosClient.get('/goals');
  return response.data;
};

export const createGoal = async (goalData) => {
  const response = await axiosClient.post('/goals', goalData);
  return response.data;
};

export const updateGoal = async (id, goalData) => {
  const response = await axiosClient.put(`/goals/${id}`, goalData);
  return response.data;
};

export const deleteGoal = async (id) => {
  const response = await axiosClient.delete(`/goals/${id}`);
  return response.data;
};

export const addTask = async (goalId, title) => {
  const response = await axiosClient.post(`/goals/${goalId}/tasks`, { title });
  return response.data;
};

export const toggleTask = async (goalId, taskId, isDone) => {
  const response = await axiosClient.put(`/goals/${goalId}/tasks/${taskId}`, { isDone });
  return response.data;
};

export const deleteTask = async (goalId, taskId) => {
  const response = await axiosClient.delete(`/goals/${goalId}/tasks/${taskId}`);
  return response.data;
};

export const getWrapupStats = async () => {
  const response = await axiosClient.get('/goals/wrapup');
  return response.data;
};
