"use client";

import { useState, createContext, useContext } from "react";
import { useRouter } from "next/navigation";
import AddMeasurementModal from "./AddMeasurementModal.js";

const ModalContext = createContext();

export function useModal() {
    return useContext(ModalContext);
}

export default function GrowthWrapper({ userId, babies, selectedBaby, children }) {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const router = useRouter();

  const openModal = () => setIsModalOpen(true);

  const handleAddMeasurement = async (measurementData) => {
    try {
      const response = await fetch('/api/growth', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          ...measurementData,
          measuredBy: userId
        }),
      });

      if (response.ok) {
        // Close modal first
        setIsModalOpen(false);
        // Then refresh the page to get fresh data from server
        router.refresh();
      } else {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to save measurement');
      }
    } catch (error) {
      console.error('Error saving measurement:', error);
      throw error;
    }
  };

  return (
    <ModalContext.Provider value={{ openModal }}>
      {children}

      <AddMeasurementModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSave={handleAddMeasurement}
        babies={babies}
        selectedBaby={selectedBaby}
      />
    </ModalContext.Provider>
  );
}
