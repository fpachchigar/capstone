"use client";

import { Clock, Milk, Baby } from "lucide-react";
import { useModal } from "./BabyCareWrapper.js";

export default function QuickActions() {
  const { openModal } = useModal();
  
  return (
    <div className="col-12">
      <div className="card border-0 shadow-sm">
        <div className="card-body p-4">
          <h5 className="card-title mb-3">Quick Actions</h5>
          <div className="row g-3">
            <div className="col-md-4">
              <button 
                className="btn btn-outline-primary w-100 d-flex align-items-center justify-content-center py-3"
                onClick={openModal}
              >
                <Milk size={20} className="me-2" />
                Log Feeding
              </button>
            </div>
            <div className="col-md-4">
              <button 
                className="btn btn-outline-success w-100 d-flex align-items-center justify-content-center py-3"
                onClick={openModal}
              >
                <Clock size={20} className="me-2" />
                Sleep Timer
              </button>
            </div>
            <div className="col-md-4">
              <button 
                className="btn btn-outline-warning w-100 d-flex align-items-center justify-content-center py-3"
                onClick={openModal}
              >
                <Baby size={20} className="me-2" />
                Diaper Change
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
