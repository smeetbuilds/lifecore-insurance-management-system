import { useState, useCallback } from 'react';
import { toast } from '@/hooks/use-toast';

type ModalType = 'view' | 'add' | 'edit' | 'delete' | null;

interface UseEntityModalsReturn<T> {
  modalType: ModalType;
  selectedItem: T | null;
  isOpen: boolean;
  openViewModal: (item: T) => void;
  openAddModal: () => void;
  openEditModal: (item: T) => void;
  openDeleteModal: (item: T) => void;
  closeModal: () => void;
  handleAdd: (item: T) => void;
  handleEdit: (item: T) => void;
  handleDelete: () => void;
}

export function useEntityModals<T extends { id: string; name?: string }>(
  entityName: string,
  initialItems: T[] = []
): UseEntityModalsReturn<T> & { items: T[]; setItems: React.Dispatch<React.SetStateAction<T[]>> } {
  const [items, setItems] = useState<T[]>(initialItems);
  const [modalType, setModalType] = useState<ModalType>(null);
  const [selectedItem, setSelectedItem] = useState<T | null>(null);

  const isOpen = modalType !== null;

  const openViewModal = useCallback((item: T) => {
    setSelectedItem(item);
    setModalType('view');
  }, []);

  const openAddModal = useCallback(() => {
    setSelectedItem(null);
    setModalType('add');
  }, []);

  const openEditModal = useCallback((item: T) => {
    setSelectedItem(item);
    setModalType('edit');
  }, []);

  const openDeleteModal = useCallback((item: T) => {
    setSelectedItem(item);
    setModalType('delete');
  }, []);

  const closeModal = useCallback(() => {
    setModalType(null);
    setSelectedItem(null);
  }, []);

  const handleAdd = useCallback((newItem: T) => {
    setItems(prev => [...prev, { ...newItem, id: Date.now().toString() }]);
    toast({
      title: `${entityName} Added`,
      description: `New ${entityName.toLowerCase()} has been successfully added.`,
    });
    closeModal();
  }, [entityName, closeModal]);

  const handleEdit = useCallback((updatedItem: T) => {
    setItems(prev => prev.map(item => 
      item.id === updatedItem.id ? updatedItem : item
    ));
    toast({
      title: `${entityName} Updated`,
      description: `${entityName} has been successfully updated.`,
    });
    closeModal();
  }, [entityName, closeModal]);

  const handleDelete = useCallback(() => {
    if (selectedItem) {
      setItems(prev => prev.filter(item => item.id !== selectedItem.id));
      toast({
        title: `${entityName} Deleted`,
        description: `${entityName} has been successfully deleted.`,
        variant: 'destructive',
      });
    }
    closeModal();
  }, [entityName, selectedItem, closeModal]);

  return {
    items,
    setItems,
    modalType,
    selectedItem,
    isOpen,
    openViewModal,
    openAddModal,
    openEditModal,
    openDeleteModal,
    closeModal,
    handleAdd,
    handleEdit,
    handleDelete,
  };
}
