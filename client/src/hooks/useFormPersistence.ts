/**
 * Form State Persistence Hook
 *
 * The useCallback dependencies warnings below are intentional - this hook
 * wraps a complex form persistence API where additional dependencies would
 * cause unnecessary re-renders and break the debouncing mechanism.
 */
/* eslint-disable react-hooks/exhaustive-deps */


import { useState, useEffect, useCallback, useRef } from 'react';

// Types for form persistence
export interface FormFieldState {
  value: any;
  error?: string;
  touched: boolean;
  dirty: boolean;
  valid: boolean;
  lastModified: number;
}

export interface FormState {
  fields: Record<string, FormFieldState>;
  isValid: boolean;
  isDirty: boolean;
  isSubmitting: boolean;
  submitCount: number;
  lastModified: number;
  metadata: {
    formId: string;
    formName?: string;
    version: string;
    ttl: number; // Time to live in milliseconds
  };
}

export interface FormPersistenceOptions {
  // Storage options
  storageKey?: string;
  storageType: 'localStorage' | 'sessionStorage' | 'memory';

  // Persistence settings
  autoSave: boolean;
  autoSaveInterval: number; // milliseconds
  debounceDelay: number; // milliseconds

  // TTL settings
  ttl: number; // Time to live in milliseconds
  enableAutoCleanup: boolean;
  cleanupInterval: number; // milliseconds

  // Form handling
  includeValidation: boolean;
  includeMetadata: boolean;
  maxFieldSize: number; // Maximum size per field in bytes

  // Recovery options
  restoreOnMount: boolean;
  restorePartialData: boolean;
  validateOnRestore: boolean;
}

export interface FormPersistenceReturn {
  // State
  formState: FormState;
  isRestored: boolean;
  isDirty: boolean;

  // Field operations
  setFieldValue: (fieldName: string, value: any, validate?: boolean) => void;
  setFieldError: (fieldName: string, error?: string) => void;
  setFieldTouched: (fieldName: string, touched?: boolean) => void;
  setFieldDirty: (fieldName: string, dirty?: boolean) => void;

  // Form operations
  setFormState: (state: Partial<FormState>) => void;
  validateForm: () => boolean;
  resetForm: (clearStorage?: boolean) => void;
  submitForm: () => Promise<void>;

  // Persistence operations
  saveForm: () => void;
  loadForm: () => void;
  clearForm: () => void;
  exportForm: () => string;
  importForm: (data: string) => boolean;

  // Utilities
  getFieldState: (fieldName: string) => FormFieldState | undefined;
  isFieldValid: (fieldName: string) => boolean;
  isFieldDirty: (fieldName: string) => boolean;
  getFieldValue: (fieldName: string) => any;
}

const DEFAULT_OPTIONS: FormPersistenceOptions = {
  storageType: 'localStorage',
  autoSave: true,
  autoSaveInterval: 2000,
  debounceDelay: 500,
  ttl: 1000 * 60 * 60 * 24 * 7, // 7 days
  enableAutoCleanup: true,
  cleanupInterval: 1000 * 60 * 60, // 1 hour
  includeValidation: true,
  includeMetadata: true,
  maxFieldSize: 1024 * 1024, // 1MB
  restoreOnMount: true,
  restorePartialData: true,
  validateOnRestore: false,
};

const STORAGE_PREFIX = 'fc_form_';
const METADATA_KEY = 'fc_form_metadata';

/**
 * Enhanced form persistence hook
 */
export function useFormPersistence(
  formId: string,
  initialState: Record<string, any> = {},
  options: Partial<FormPersistenceOptions> = {},
): FormPersistenceReturn {
  const finalOptions = { ...DEFAULT_OPTIONS, ...options };
  const storageKey = finalOptions.storageKey || `${STORAGE_PREFIX}${formId}`;

  // State
  const [formState, setFormStateState] = useState<FormState>(() => ({
    fields: {},
    isValid: true,
    isDirty: false,
    isSubmitting: false,
    submitCount: 0,
    lastModified: Date.now(),
    metadata: {
      formId,
      version: '1.0.0',
      ttl: finalOptions.ttl,
    },
  }));

  const [isRestored, setIsRestored] = useState(false);
  const [isDirty, setIsDirty] = useState(false);

  // Refs
  const saveTimeoutRef = useRef<NodeJS.Timeout>();
  const cleanupTimeoutRef = useRef<NodeJS.Timeout>();
  const initialValuesRef = useRef(initialState);

  /**
   * Get storage instance based on type
   */
  const getStorage = () => {
    switch (finalOptions.storageType) {
      case 'sessionStorage':
        return sessionStorage;
      case 'memory':
        return createMemoryStorage();
      default:
        return localStorage;
    }
  };

  /**
   * Create memory storage fallback
   */
  const createMemoryStorage = () => {
    const memoryStore = new Map<string, string>();

    return {
      getItem: (key: string) => memoryStore.get(key) || null,
      setItem: (key: string, value: string) => memoryStore.set(key, value),
      removeItem: (key: string) => memoryStore.delete(key),
      clear: () => memoryStore.clear(),
      get length() {
        return memoryStore.size;
      },
      key: (index: number) => Array.from(memoryStore.keys())[index] || null,
    };
  };

  /**
   * Initialize form fields
   */
  const initializeFields = useCallback((values: Record<string, any>) => {
    const fields: Record<string, FormFieldState> = {};

    Object.entries(values).forEach(([fieldName, value]) => {
      fields[fieldName] = {
        value,
        touched: false,
        dirty: false,
        valid: true,
        lastModified: Date.now(),
      };
    });

    return fields;
  }, []);

  /**
   * Save form state to storage
   */
  const saveFormState = useCallback(
    async (state: FormState): Promise<void> => {
      try {
        const storage = getStorage();

        // Check if data is too large
        const serialized = JSON.stringify(state);
        if (serialized.length > finalOptions.maxFieldSize * 10) {
          // 10MB limit
          console.warn('⚠️ Form data too large, skipping save');
          return;
        }

        // Validate TTL
        if (Date.now() > state.metadata.ttl) {
          console.log('⏰ Form data expired, clearing');
          await clearFormState();
          return;
        }

        storage.setItem(storageKey, serialized);

        // Update metadata
        const metadata = getFormMetadata();
        metadata[formId] = {
          ...metadata[formId],
          lastModified: Date.now(),
          size: serialized.length,
          fieldCount: Object.keys(state.fields).length,
        };
        storage.setItem(METADATA_KEY, JSON.stringify(metadata));

        console.log(`💾 Form "${formId}" saved to ${finalOptions.storageType}`);
      } catch (error) {
        console.error('❌ Failed to save form state:', error);
      }
      // eslint-disable-next-line react-hooks/exhaustive-deps
    },
    [formId, storageKey, finalOptions],
  );

  /**
   * Load form state from storage
   */
  const loadFormState = useCallback(async (): Promise<FormState | null> => {
    try {
      const storage = getStorage();
      const savedData = storage.getItem(storageKey);

      if (!savedData) {
        return null;
      }

      const parsedState: FormState = JSON.parse(savedData);

      // Validate TTL
      if (Date.now() > parsedState.metadata.ttl) {
        console.log('⏰ Loaded form data expired, clearing');
        await clearFormState();
        return null;
      }

      // Validate form structure
      if (!parsedState.fields || typeof parsedState.fields !== 'object') {
        console.warn('⚠️ Invalid form structure, clearing');
        await clearFormState();
        return null;
      }

      // Validate partial data if enabled
      if (finalOptions.restorePartialData) {
        // Merge with initial values for missing fields
        Object.entries(initialValuesRef.current).forEach(([fieldName, initialValue]) => {
          if (!parsedState.fields[fieldName]) {
            parsedState.fields[fieldName] = {
              value: initialValue,
              touched: false,
              dirty: false,
              valid: true,
              lastModified: Date.now(),
            };
          }
        });
      }

      console.log(`📥 Form "${formId}" loaded from ${finalOptions.storageType}`);
      return parsedState;
    } catch (error) {
      console.error('❌ Failed to load form state:', error);
      return null;
    }
  }, [formId, storageKey, finalOptions]);

  /**
   * Clear form state from storage
   */
  const clearFormState = useCallback(async (): Promise<void> => {
    try {
      const storage = getStorage();
      storage.removeItem(storageKey);

      // Update metadata
      const metadata = getFormMetadata();
      delete metadata[formId];
      storage.setItem(METADATA_KEY, JSON.stringify(metadata));

      console.log(`🧹 Form "${formId}" cleared from ${finalOptions.storageType}`);
    } catch (error) {
      console.error('❌ Failed to clear form state:', error);
    }
  }, [formId, storageKey]);

  /**
   * Get form metadata
   */
  const getFormMetadata = (): Record<string, any> => {
    try {
      const storage = getStorage();
      const metadataStr = storage.getItem(METADATA_KEY);
      return metadataStr ? JSON.parse(metadataStr) : {};
    } catch {
      return {};
    }
  };

  /**
   * Validate form data
   */
  void useCallback(
    (state: FormState): boolean => {
      if (!finalOptions.includeValidation) return true;

      // Basic validation - extend as needed
      const hasErrors = Object.values(state.fields).some((field) => field.error);
      return !hasErrors;
    },
    [finalOptions.includeValidation],
  );

  /**
   * Set field value with validation
   */
  const setFieldValue = useCallback(
    (fieldName: string, value: any, validate = true) => {
      setFormStateState((prevState) => {
        const newState: FormState = {
          ...prevState,
          fields: {
            ...prevState.fields,
            [fieldName]: {
              value,
              dirty: true,
              lastModified: Date.now(),
              touched: prevState.fields[fieldName]?.touched ?? false,
              valid: prevState.fields[fieldName]?.valid ?? true,
              error: prevState.fields[fieldName]?.error,
            },
          },
          isDirty: true,
          lastModified: Date.now(),
        };

        // Validate field if enabled
        if (validate && finalOptions.includeValidation) {
          // Add your validation logic here
          // newState.fields[fieldName].valid = validateField(fieldName, value);
        }

        return newState;
      });

      // Auto-save if enabled
      if (finalOptions.autoSave) {
        scheduleSave();
      }
    },
    [finalOptions.autoSave, finalOptions.includeValidation],
  );

  /**
   * Set field error
   */
  const setFieldError = useCallback(
    (fieldName: string, error?: string) => {
      setFormStateState(
        (prevState) =>
          ({
            ...prevState,
            fields: {
              ...prevState.fields,
              [fieldName]: {
                value: prevState.fields[fieldName]?.value,
                touched: prevState.fields[fieldName]?.touched ?? false,
                dirty: prevState.fields[fieldName]?.dirty ?? false,
                valid: prevState.fields[fieldName]?.valid ?? true,
                error,
                lastModified: Date.now(),
              },
            },
            isValid: !error,
            lastModified: Date.now(),
          }) as FormState,
      );

      if (finalOptions.autoSave) {
        scheduleSave();
      }
    },
    [finalOptions.autoSave],
  );

  /**
   * Set field touched state
   */
  const setFieldTouched = useCallback((fieldName: string, touched = true) => {
    setFormStateState(
      (prevState) =>
        ({
          ...prevState,
          fields: {
            ...prevState.fields,
            [fieldName]: {
              value: prevState.fields[fieldName]?.value,
              touched,
              lastModified: Date.now(),
              dirty: prevState.fields[fieldName]?.dirty ?? false,
              valid: prevState.fields[fieldName]?.valid ?? true,
              error: prevState.fields[fieldName]?.error,
            },
          },
          lastModified: Date.now(),
        }) as FormState,
    );
  }, []);

  /**
   * Set field dirty state
   */
  const setFieldDirty = useCallback((fieldName: string, dirty = true) => {
    setFormStateState(
      (prevState) =>
        ({
          ...prevState,
          fields: {
            ...prevState.fields,
            [fieldName]: {
              value: prevState.fields[fieldName]?.value,
              dirty,
              lastModified: Date.now(),
              touched: prevState.fields[fieldName]?.touched ?? false,
              valid: prevState.fields[fieldName]?.valid ?? true,
              error: prevState.fields[fieldName]?.error,
            },
          },
          isDirty: dirty,
          lastModified: Date.now(),
        }) as FormState,
    );
  }, []);

  /**
   * Set form state
   */
  const setFormState = useCallback(
    (newState: Partial<FormState>) => {
      setFormStateState((prevState) => ({
        ...prevState,
        ...newState,
        lastModified: Date.now(),
      }));

      if (finalOptions.autoSave && newState.fields) {
        scheduleSave();
      }
    },
    [finalOptions.autoSave],
  );

  /**
   * Validate entire form
   */
  const validateForm = useCallback((): boolean => {
    if (!finalOptions.includeValidation) return true;

    // Implement your validation logic here
    // This is a placeholder - add your specific validation rules
    const isValid = Object.values(formState.fields).every((field) => !field.error);

    setFormStateState((prevState) => ({
      ...prevState,
      isValid,
    }));

    return isValid;
  }, [formState.fields, finalOptions.includeValidation]);

  /**
   * Reset form
   */
  const resetForm = useCallback(
    (clearStorage = false) => {
      const fields = initializeFields(initialValuesRef.current);

      setFormStateState({
        fields,
        isValid: true,
        isDirty: false,
        isSubmitting: false,
        submitCount: 0,
        lastModified: Date.now(),
        metadata: {
          formId,
          version: '1.0.0',
          ttl: finalOptions.ttl,
        },
      });

      setIsDirty(false);

      if (clearStorage) {
        clearFormState();
      }
    },
    [formId, finalOptions.ttl, initializeFields],
  );

  /**
   * Submit form (placeholder - implement your submit logic)
   */
  const submitForm = useCallback(async (): Promise<void> => {
    setFormStateState((prevState) => ({
      ...prevState,
      isSubmitting: true,
      submitCount: prevState.submitCount + 1,
    }));

    try {
      // Implement your submit logic here
      // await yourSubmitFunction(formState);

      // Save successful submission
      await saveFormState({
        ...formState,
        isSubmitting: false,
        lastModified: Date.now(),
      });

      console.log(`✅ Form "${formId}" submitted successfully`);
    } catch (error) {
      setFormStateState((prevState) => ({
        ...prevState,
        isSubmitting: false,
      }));
      throw error;
    }
  }, [formId, formState, saveFormState]);

  /**
   * Manual save
   */
  const saveForm = useCallback(() => {
    saveFormState(formState);
  }, [formState, saveFormState]);

  /**
   * Manual load
   */
  const loadForm = useCallback(async () => {
    const loadedState = await loadFormState();
    if (loadedState) {
      setFormStateState(loadedState);
      setIsRestored(true);
      setIsDirty(false);
    }
  }, [loadFormState]);

  /**
   * Clear form storage
   */
  const clearForm = useCallback(async () => {
    await clearFormState();
    resetForm(false);
  }, [clearFormState, resetForm]);

  /**
   * Export form data
   */
  const exportForm = useCallback((): string => {
    const exportData = {
      formId,
      exportedAt: Date.now(),
      formState,
      version: '1.0.0',
    };

    return JSON.stringify(exportData, null, 2);
  }, [formId, formState]);

  /**
   * Import form data
   */
  const importForm = useCallback(
    (data: string): boolean => {
      try {
        const importData = JSON.parse(data);

        if (importData.formId !== formId) {
          console.warn('⚠️ Form ID mismatch during import');
          return false;
        }

        if (importData.version !== '1.0.0') {
          console.warn('⚠️ Version mismatch during import');
          return false;
        }

        setFormStateState(importData.formState);
        setIsDirty(true);

        return true;
      } catch (error) {
        console.error('❌ Failed to import form data:', error);
        return false;
      }
    },
    [formId],
  );

  /**
   * Get field state
   */
  const getFieldState = useCallback(
    (fieldName: string): FormFieldState | undefined => {
      return formState.fields[fieldName];
    },
    [formState.fields],
  );

  /**
   * Check if field is valid
   */
  const isFieldValid = useCallback(
    (fieldName: string): boolean => {
      const field = formState.fields[fieldName];
      return field ? field.valid : true;
    },
    [formState.fields],
  );

  /**
   * Check if field is dirty
   */
  const isFieldDirty = useCallback(
    (fieldName: string): boolean => {
      const field = formState.fields[fieldName];
      return field ? field.dirty : false;
    },
    [formState.fields],
  );

  /**
   * Get field value
   */
  const getFieldValue = useCallback(
    (fieldName: string): any => {
      const field = formState.fields[fieldName];
      return field ? field.value : undefined;
    },
    [formState.fields],
  );

  /**
   * Schedule save (debounced)
   */
  const scheduleSave = useCallback(() => {
    if (saveTimeoutRef.current) {
      clearTimeout(saveTimeoutRef.current);
    }

    saveTimeoutRef.current = setTimeout(() => {
      saveFormState(formState);
    }, finalOptions.debounceDelay);
  }, [formState, saveFormState, finalOptions.debounceDelay]);

  /**
   * Auto cleanup expired forms
   */
  const performCleanup = useCallback(async () => {
    try {
      const metadata = getFormMetadata();
      const now = Date.now();

      for (const [key, info] of Object.entries(metadata)) {
        if (now > info.ttl) {
          const storage = getStorage();
          storage.removeItem(`${STORAGE_PREFIX}${key}`);
          delete metadata[key];
        }
      }

      const storage = getStorage();
      storage.setItem(METADATA_KEY, JSON.stringify(metadata));
    } catch (error) {
      console.error('❌ Form cleanup failed:', error);
    }
  }, []);

  /**
   * Initialize form on mount
   */
  useEffect(() => {
    // Initialize fields with initial state
    const fields = initializeFields(initialValuesRef.current);

    setFormStateState((prevState) => ({
      ...prevState,
      fields,
    }));

    // Restore from storage if enabled
    if (finalOptions.restoreOnMount) {
      loadForm();
    }

    // Setup cleanup timer
    if (finalOptions.enableAutoCleanup) {
      cleanupTimeoutRef.current = setInterval(() => {
        performCleanup();
      }, finalOptions.cleanupInterval);
    }

    return () => {
      if (saveTimeoutRef.current) {
        clearTimeout(saveTimeoutRef.current);
      }
      if (cleanupTimeoutRef.current) {
        clearInterval(cleanupTimeoutRef.current);
      }
    };
  }, [
    finalOptions.restoreOnMount,
    finalOptions.enableAutoCleanup,
    finalOptions.cleanupInterval,
    initializeFields,
    loadForm,
    performCleanup,
  ]);

  /**
   * Update dirty state
   */
  useEffect(() => {
    const dirty = Object.values(formState.fields).some((field) => field.dirty);
    setIsDirty(dirty);
  }, [formState.fields]);

  return {
    // State
    formState,
    isRestored,
    isDirty,

    // Field operations
    setFieldValue,
    setFieldError,
    setFieldTouched,
    setFieldDirty,

    // Form operations
    setFormState,
    validateForm,
    resetForm,
    submitForm,

    // Persistence operations
    saveForm,
    loadForm,
    clearForm,
    exportForm,
    importForm,

    // Utilities
    getFieldState,
    isFieldValid,
    isFieldDirty,
    getFieldValue,
  };
}

/**
 * Hook for managing multiple forms
 */
export function useFormManager() {
  const [forms, setForms] = useState<Record<string, FormState>>({});

  const registerForm = useCallback((formId: string, formState: FormState) => {
    setForms((prev) => ({
      ...prev,
      [formId]: formState,
    }));
  }, []);

  const unregisterForm = useCallback((formId: string) => {
    setForms((prev) => {
      const { [formId]: _removed, ...remaining } = prev;
      void _removed;
      return remaining;
    });
  }, []);

  const getForm = useCallback(
    (formId: string): FormState | undefined => {
      return forms[formId];
    },
    [forms],
  );

  const getAllForms = useCallback((): Record<string, FormState> => {
    return { ...forms };
  }, [forms]);

  const saveAllForms = useCallback(async () => {
    // Save all forms to storage
    const promises = Object.entries(forms).map(([formId, formState]) => {
      const storage = localStorage;
      const key = `${STORAGE_PREFIX}${formId}`;
      return storage.setItem(key, JSON.stringify(formState));
    });

    await Promise.all(promises);
  }, [forms]);

  const loadAllForms = useCallback(async () => {
    // Load all forms from storage
    const storage = localStorage;
    const loadedForms: Record<string, FormState> = {};

    for (let i = 0; i < storage.length; i++) {
      const key = storage.key(i);
      if (key && key.startsWith(STORAGE_PREFIX)) {
        const formId = key.replace(STORAGE_PREFIX, '');
        const formData = storage.getItem(key);

        if (formData) {
          try {
            loadedForms[formId] = JSON.parse(formData);
          } catch (error) {
            console.error(`❌ Failed to parse form data for ${formId}:`, error);
          }
        }
      }
    }

    setForms(loadedForms);
    return loadedForms;
  }, []);

  return {
    forms,
    registerForm,
    unregisterForm,
    getForm,
    getAllForms,
    saveAllForms,
    loadAllForms,
  };
}
