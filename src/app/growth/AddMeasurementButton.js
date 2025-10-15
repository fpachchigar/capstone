'use client';

import { Calendar } from "lucide-react";
import { useModal } from "./GrowthWrapper.js";

export default function AddMeasurementButton() {
    const { openModal } = useModal();
    
    return (
        <button 
            className="btn btn-primary d-flex align-items-center"
            onClick={openModal}
        >
            <Calendar size={16} className="me-2" />
            Add Measurement
        </button>
    );
}
