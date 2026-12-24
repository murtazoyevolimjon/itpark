import { api } from './axios';
import { PaginatedResponse, Group } from '../types';

export const groupsApi = {
  getAll: async (params?: any): Promise<PaginatedResponse<Group>> => {
    const res = await api.get('/groups', { params });
    return res.data;
  },
  getOne: async (id: string): Promise<Group> => {
    const res = await api.get(`/groups/${id}`);
    return res.data;
  },
  create: async (data: any): Promise<Group> => {
    const res = await api.post('/groups', data);
    return res.data;
  },
  update: async (id: string, data: any): Promise<Group> => {
    const res = await api.patch(`/groups/${id}`, data);
    return res.data;
  },
  /** Deletes the group with its attendance and the students who study only in it */
  deleteWithStudents: async (
    id: string
  ): Promise<{ success: boolean; deletedStudents: number; keptStudents: number }> => {
    const res = await api.delete(`/groups/${id}`, { params: { withStudents: true } });
    return res.data;
  },
  removeStudent: async (groupId: string, studentId: string) => {
    const res = await api.delete(`/groups/${groupId}/students/${studentId}`);
    return res.data;
  },
  addStudent: async (groupId: string, studentId: string) => {
    const res = await api.post(`/groups/${groupId}/students`, { studentId });
    return res.data;
  },
  transferStudent: async (sourceGroupId: string, targetGroupId: string, studentId: string) => {
    const res = await api.post(`/groups/${sourceGroupId}/transfer`, { targetGroupId, studentId });
    return res.data;
  },
};

