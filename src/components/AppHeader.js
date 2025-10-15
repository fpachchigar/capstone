"use client";

import { useState } from "react";
import { Sun } from "lucide-react";

export default function AppHeader({ title, description, showThemeToggle = false }) {
  const [dayMode, setDayMode] = useState(true);

  return (
    <div className="d-flex align-items-center justify-content-between mb-4">
      <div>
        <h1 className="h2 mb-1">{title}</h1>
        <p className="text-muted mb-0">{description}</p>
      </div>
      
      {showThemeToggle && (
        <div className="d-flex align-items-center">
          <Sun size={16} className="text-muted me-2" />
          <div className="form-check form-switch mb-0">
            <input 
              className="form-check-input" 
              type="checkbox" 
              checked={dayMode}
              onChange={(e) => setDayMode(e.target.checked)}
            />
            <label className="form-check-label text-muted small">
              Day Mode
            </label>
          </div>
        </div>
      )}
    </div>
  );
}