"use client";

import { useState, createContext, useContext } from "react";
import { useRouter } from "next/navigation";
import AddActivityModal from "./AddActivityModal.js";

const ModalContext = createContext();

export function useModal() {
    return useContext(ModalContext);
}

export default function BabyCareWrapper({ userId, babies, selectedBaby, children }) {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const router = useRouter();

  const openModal = () => setIsModalOpen(true);

  const handleAddActivity = async (activityData) => {
    try {
      const response = await fetch('/api/activities', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          ...activityData,
          createdBy: userId
        }),
      });

      if (response.ok) {
        // Close modal first
        setIsModalOpen(false);
        // Then refresh the page to get fresh data from server
        router.refresh();
      } else {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to save activity');
      }
    } catch (error) {
      console.error('Error saving activity:', error);
      throw error;
    }
  };

  return (
    <ModalContext.Provider value={{ openModal }}>
      {children}

      <AddActivityModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSave={handleAddActivity}
        babies={babies}
        selectedBaby={selectedBaby}
      />
    </ModalContext.Provider>
  );
}
