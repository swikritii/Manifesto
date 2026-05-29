import axiosClient from './axiosClient';

export const getLetters = async () => {
  const response = await axiosClient.get('/letters');
  return response.data;
};

export const createLetter = async (content, reveal_date) => {
  const response = await axiosClient.post('/letters', { content, reveal_date });
  return response.data;
};

export const revealLetter = async (id) => {
  const response = await axiosClient.put(`/letters/${id}/reveal`);
  return response.data;
};
