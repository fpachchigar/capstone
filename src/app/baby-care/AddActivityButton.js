'use client';

import { Plus } from "lucide-react";
import { useModal } from "./BabyCareWrapper.js";

export default function AddActivityButton() {
    const { openModal } = useModal();
    
    return (
        <button 
            className="btn btn-primary d-flex align-items-center"
            onClick={openModal}
        >
            <Plus size={16} className="me-2" />
            Add Activity
        </button>
    );
}
