import { Client, Load, Worker } from '@/types';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

const STORAGE_KEY = 'workers_wages_data';

interface AppData {
  clients: Client[];
  workers: Worker[];
}

const defaultData: AppData = {
  clients: [],
  workers: [],
};

export const useDataStore = () => {
  const queryClient = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ['appData'],
    queryFn: async (): Promise<AppData> => {
      try {
        const stored = await AsyncStorage.getItem(STORAGE_KEY);
        return stored ? JSON.parse(stored) : defaultData;
      } catch (error) {
        console.error('Error loading data:', error);
        return defaultData;
      }
    },
  });

  const saveDataMutation = useMutation({
    mutationFn: async (newData: AppData) => {
      if (!newData || typeof newData !== 'object') {
        throw new Error('Invalid data format');
      }
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(newData));
      return newData;
    },
    onSuccess: (newData) => {
      if (newData) {
        queryClient.setQueryData(['appData'], newData);
      }
    },
  });

  const addClient = (client: Omit<Client, 'id' | 'createdAt'>) => {
    if (!data) return;
    
    const newClient: Client = {
      ...client,
      id: Date.now().toString(),
      createdAt: new Date().toISOString(),
    };

    const newData = {
      ...data,
      clients: [...data.clients, newClient],
    };

    saveDataMutation.mutate(newData);
  };

  const updateClient = (clientId: string, updates: Partial<Client>) => {
    if (!data) return;

    const newData = {
      ...data,
      clients: data.clients.map(client =>
        client.id === clientId ? { ...client, ...updates } : client
      ),
    };

    saveDataMutation.mutate(newData);
  };

  const deleteClient = (clientId: string) => {
    if (!data) return;

    const newData = {
      ...data,
      clients: data.clients.filter(client => client.id !== clientId),
    };

    saveDataMutation.mutate(newData);
  };

  const addLoad = (clientId: string, load: Omit<Load, 'id'>) => {
    if (!data) return;

    const newLoad: Load = {
      ...load,
      id: Date.now().toString(),
    };

    const newData = {
      ...data,
      clients: data.clients.map(client =>
        client.id === clientId
          ? { ...client, loads: [...client.loads, newLoad] }
          : client
      ),
    };

    saveDataMutation.mutate(newData);
  };

  const updateLoad = (clientId: string, loadId: string, updates: Partial<Load>) => {
    if (!data) return;

    const newData = {
      ...data,
      clients: data.clients.map(client =>
        client.id === clientId
          ? {
              ...client,
              loads: client.loads.map(load =>
                load.id === loadId ? { ...load, ...updates } : load
              ),
            }
          : client
      ),
    };

    saveDataMutation.mutate(newData);
  };

  const deleteLoad = (clientId: string, loadId: string) => {
    if (!data) return;

    const newData = {
      ...data,
      clients: data.clients.map(client =>
        client.id === clientId
          ? { ...client, loads: client.loads.filter(load => load.id !== loadId) }
          : client
      ),
    };

    saveDataMutation.mutate(newData);
  };

//   const addWorker = (worker: Omit<Worker, 'id'>) => {
//     if (!data) return;

//     const newWorker: Worker = {
//       ...worker,
//       id: Date.now().toString(),
//     };

//     const newData = {
//       ...data,
//       workers: [...data.workers, newWorker],
//     };

//     saveDataMutation.mutate(newData);
//   };


// // delete worker
//   const deleteWorker = (id: string) => {
//     if (!data) return;

//     const newData = {
//       ...data,
//       workers: data.workers.filter((w) => w.id !== id),
//     };

//     saveDataMutation.mutate(newData);
//   };



  const addWorker = (worker: Omit<Worker, 'id'>) => {
    if (!data) return;
    const exists = data.workers.some(
      (w) =>
        w.name.trim() === worker.name.trim()
    );

    if (exists) {
      console.warn('العامل موجود مسبقاً');
      return "already existed";
    }

    const newWorker: Worker = {
      ...worker,
      id: Date.now().toString(),
    };

    const newData = {
      ...data,
      workers: [...data.workers, newWorker],
    };

    saveDataMutation.mutate(newData);
  };



  const deleteWorker = (id: string) => {
    if (!data) return;

    const isLinked = data.clients.some((client) =>
      client.loads.some((load) =>
        load.workers.some((w) => w.id === id)
      )
    );

    if (isLinked) {
      console.warn('لا يمكن حذف العامل لأنه مرتبط بتحميلات');
      return "can not delete this worker";
    }

    const newData = {
      ...data,
      workers: data.workers.filter((w) => w.id !== id),
    };

    saveDataMutation.mutate(newData);
  };

  const updateWorker = (id: string, updates: Partial<Omit<Worker, 'id'>>) => {
    if (!data) return;

    const newData = {
      ...data,
      workers: data.workers.map((w) =>
        w.id === id ? { ...w, ...updates } : w
      ),
    };

    saveDataMutation.mutate(newData);
  };


  const exportData = async () => {
      if (!data) return null;
      return JSON.stringify(data, null, 2);
    };

  const importData = async (jsonData: string) => {
    try {
      if (!jsonData?.trim()) {
        throw new Error('Empty data');
      }
      const importedData = JSON.parse(jsonData);
      saveDataMutation.mutate(importedData);
      return true;
    } catch (error) {
      console.error('Error importing data:', error);
      return false;
    }
  };


  const clearAllData = async () => {
    try {
      await AsyncStorage.removeItem(STORAGE_KEY); // حذف البيانات من التخزين
      queryClient.setQueryData(['appData'], defaultData); // إعادة البيانات الافتراضية
      console.log('تم حذف جميع البيانات');
    } catch (error) {
      console.error('خطأ أثناء حذف البيانات:', error);
    }
  };


  return {
    data: data || defaultData,
    isLoading,
    addClient,
    updateClient,
    deleteClient,
    addLoad,
    updateLoad,
    deleteLoad,
    addWorker,
    deleteWorker,
    exportData,
    importData,
    clearAllData
  };
};