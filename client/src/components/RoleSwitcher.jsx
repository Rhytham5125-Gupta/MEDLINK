import React from 'react';
import { 
  CalendarPlus, 
  Stethoscope, 
  User, 
  Pill, 
  FlaskConical, 
  Building, 
  Globe,
  HeartHandshake
} from 'lucide-react';

export const PORTALS = [
  {
    id: 'reception',
    name: '1. Reception',
    subtitle: 'UHID Issuance & OPD Booking',
    icon: CalendarPlus,
    color: '#0284c7'
  },
  {
    id: 'doctor',
    name: '2. Doctor Portal',
    subtitle: 'Paperless Rx & Lab Orders',
    icon: Stethoscope,
    color: '#0d9488'
  },
  {
    id: 'patient',
    name: '3. Patient Locker',
    subtitle: 'ABHA Card & Health Timeline',
    icon: User,
    color: '#10b981'
  },
  {
    id: 'pharmacy',
    name: '4. Medical Store',
    subtitle: 'Rx Dispensing & Drug Inventory',
    icon: Pill,
    color: '#f59e0b'
  },
  {
    id: 'laboratory',
    name: '5. Laboratory',
    subtitle: 'UHID Test Orders & Report Upload',
    icon: FlaskConical,
    color: '#8b5cf6'
  },
  {
    id: 'nurse',
    name: '6. Nurse / Billing',
    subtitle: 'Treatments & Instant Bills',
    icon: HeartHandshake,
    color: '#e11d48'
  },
  {
    id: 'hospital_admin',
    name: '7. Hospital Admin',
    subtitle: 'Staff, Beds & Hospital KPIs',
    icon: Building,
    color: '#6366f1'
  },
  {
    id: 'super_admin',
    name: '8. Company Admin',
    subtitle: 'Pan-India Central Hub & SaaS',
    icon: Globe,
    color: '#0891b2'
  }
];

export default function RoleSwitcher({ activePortal, onSelectPortal }) {
  return (
    <div style={{
      background: 'var(--bg-surface)',
      borderBottom: '1px solid var(--border)',
      padding: '0.75rem 1.5rem',
      boxShadow: 'var(--shadow-sm)'
    }}>
      <div style={{
        maxWidth: '1440px',
        margin: '0 auto',
        display: 'flex',
        alignItems: 'center',
        gap: '0.5rem',
        overflowX: 'auto',
        paddingBottom: '0.25rem',
        scrollbarWidth: 'thin'
      }}>
        {PORTALS.map((portal) => {
          const Icon = portal.icon;
          const isActive = activePortal === portal.id;

          return (
            <button
              key={portal.id}
              onClick={() => onSelectPortal(portal.id)}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.65rem',
                padding: '0.55rem 0.95rem',
                borderRadius: 'var(--radius-md)',
                background: isActive ? portal.color : 'transparent',
                color: isActive ? '#ffffff' : 'var(--text-main)',
                border: isActive ? `1px solid ${portal.color}` : '1px solid var(--border)',
                whiteSpace: 'nowrap',
                fontWeight: isActive ? 600 : 500,
                fontSize: '0.85rem',
                transition: 'all 0.15s ease',
                boxShadow: isActive ? '0 2px 6px rgba(0,0,0,0.15)' : 'none'
              }}
            >
              <div style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: isActive ? '#ffffff' : portal.color
              }}>
                <Icon size={18} strokeWidth={isActive ? 2.5 : 2} />
              </div>
              <div style={{ textAlign: 'left' }}>
                <div style={{ lineHeight: 1.2 }}>{portal.name}</div>
                <div style={{
                  fontSize: '0.68rem',
                  opacity: isActive ? 0.9 : 0.6,
                  fontWeight: 400
                }}>
                  {portal.subtitle}
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
