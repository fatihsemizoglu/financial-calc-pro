import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  useMemo,
  ReactNode,
} from 'react';
import { useQuery } from '@tanstack/react-query';
import type { SiteSettingsPayload } from '@/types/settings';

export interface ContactSettings {
  email: string;
  phone: string;
  address: string;
  city: string;
  country: string;
  timezone: string;
  workingHours: string;
  mapUrl: string;
}

export interface ContactContextValue {
  contact: ContactSettings;
  setContact: (contact: Partial<ContactSettings>) => void;
  isDirty: boolean;
}

const defaultContact: ContactSettings = {
  email: '',
  phone: '',
  address: '',
  city: '',
  country: '',
  timezone: 'Europe/Istanbul',
  workingHours: '09:00 - 18:00',
  mapUrl: '',
};

const ContactContext = createContext<ContactContextValue | null>(null);

interface ContactProviderProps {
  children: ReactNode;
}

export function ContactProvider({ children }: ContactProviderProps) {
  const [contact, setContactState] = useState<ContactSettings>(defaultContact);
  const [isDirty, setIsDirty] = useState(false);

  const { data: serverSettings } = useQuery<SiteSettingsPayload>({
    queryKey: ['/api/settings'],
    staleTime: 5 * 60 * 1000,
  });

  useEffect(() => {
    if (serverSettings) {
      setContactState((prev) => ({
        email: serverSettings.contactEmail || prev.email,
        phone: serverSettings.contactPhone || prev.phone,
        address: serverSettings.contactAddress || prev.address,
        city: serverSettings.contactCity || prev.city,
        country: serverSettings.contactCountry || prev.country,
        workingHours: serverSettings.workingHours || prev.workingHours,
        timezone: serverSettings.timezone || prev.timezone,
        mapUrl: serverSettings.mapUrl || prev.mapUrl,
      }));
    }
  }, [serverSettings]);

  const setContact = useCallback((newContact: Partial<ContactSettings>) => {
    setContactState((prev) => {
      setIsDirty(true);
      return { ...prev, ...newContact };
    });
  }, []);

  const value = useMemo<ContactContextValue>(
    () => ({ contact, setContact, isDirty }),
    [contact, setContact, isDirty],
  );

  return <ContactContext.Provider value={value}>{children}</ContactContext.Provider>;
}

export function useContact() {
  const context = useContext(ContactContext);
  if (!context) {
    throw new Error('useContact must be used within a ContactProvider');
  }
  return context;
}
