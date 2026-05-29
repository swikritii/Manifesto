import axiosClient from './axiosClient';

export const getBoardItems = async () => {
  const response = await axiosClient.get('/board');
  return response.data;
};

export const createBoardItem = async (itemData) => {
  const response = await axiosClient.post('/board', itemData);
  return response.data;
};

export const updateBoardItem = async (id, itemData) => {
  const response = await axiosClient.put(`/board/${id}`, itemData);
  return response.data;
};

export const deleteBoardItem = async (id) => {
  const response = await axiosClient.delete(`/board/${id}`);
  return response.data;
};
