"use client";
import React, { useState } from "react";

interface BirthdayAlert {
  id: string;
  name: string;
  daysRemaining: number;
}

export default function BirthdayPopup({ alerts }: { alerts: BirthdayAlert[] }) {
  const [open, setOpen] = useState(true);

  if (!open || alerts.length === 0) return null;

  return (
    <div className="glass animate-slide-up" style={{ 
      background: 'var(--bg-card)',
      borderColor: 'var(--glass-border)',
      padding: '1.5rem 2rem',
      marginBottom: '2.5rem', 
      position: 'relative',
      boxShadow: 'var(--glass-shadow)',
      borderWidth: '1px',
      borderStyle: 'solid',
      borderRadius: '16px'
    }}>
      <button 
        onClick={() => setOpen(false)} 
        style={{ 
          position: 'absolute', 
          top: '1rem', 
          right: '1rem', 
          background: 'rgba(255,255,255,0.05)', 
          border: '1px solid var(--glass-border)', 
          color: 'var(--text-muted)', 
          cursor: 'pointer', 
          fontSize: '1.25rem', 
          lineHeight: 1,
          width: '32px',
          height: '32px',
          borderRadius: '50%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          transition: 'all 0.2s'
        }}
        className="glass-hover"
      >
        &times;
      </button>
      
      <div style={{ display: 'flex', alignItems: 'flex-start', gap: '1.25rem' }}>
        <div style={{ 
          fontSize: '2rem', 
          background: 'var(--glass-hover)',
          width: '50px', 
          height: '50px', 
          borderRadius: '12px', 
          display: 'flex', 
          alignItems: 'center', 
          justifyContent: 'center',
          border: '1px solid var(--glass-border)'
        }}>
          🎂
        </div>
        <div style={{ flex: 1 }}>
          <h3 style={{ color: 'var(--brand-primary-light)', marginBottom: '0.4rem', fontSize: '1.25rem', fontWeight: 800 }}>
            Upcoming Celebrations!
          </h3>
          <p style={{ margin: '0 0 1rem 0', color: 'var(--text-muted)', fontSize: '0.95rem' }}>
            Don't forget to wish your staff members. The following birthdays are coming up:
          </p>
          
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem' }}>
            {alerts.map((a, i) => {
              let label = "";
              
              if (a.daysRemaining === 0) {
                label = "Today 🎈";
              } else if (a.daysRemaining === 1) {
                label = "Tomorrow (1 day prior)";
              } else {
                label = "In 2 days (2 days prior)";
              }

              return (
                <div key={i} style={{ 
                  padding: '0.5rem 1rem', 
                  background: 'var(--glass-hover)',
                  borderRadius: '8px', 
                  border: '1px solid var(--glass-border)',
                  fontSize: '0.85rem',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.5rem'
                }}>
                  <span style={{ fontWeight: '700', color: 'var(--text-main)' }}>{a.name}</span>
                  <span style={{ opacity: 0.5 }}>•</span>
                  <span style={{ color: 'var(--brand-primary-light)', fontWeight: '800' }}>{label}</span>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
