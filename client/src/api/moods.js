import axiosClient from './axiosClient';

export const getMonthlyMoods = async () => {
  const response = await axiosClient.get('/moods/month');
  return response.data;
};

export const logMood = async (mood, note, date) => {
  const response = await axiosClient.post('/moods', { mood, note, date });
  return response.data;
};
