import { useState, useCallback } from 'react';

export interface FieldError {
  field: string;
  message: string;
}

export function useFormValidation() {
  const [errors, setErrors] = useState<FieldError[]>([]);
  const [touched, setTouched] = useState<Record<string, boolean>>({});

  const validate = useCallback((fields: Record<string, string | null>) => {
    const newErrors: FieldError[] = [];

    for (const [field, value] of Object.entries(fields)) {
      if (!value || value.trim() === '') {
        newErrors.push({ field, message: 'Bu alan zorunludur' });
      }
    }

    setErrors(newErrors);
    return newErrors.length === 0;
  }, []);

  const setFieldError = useCallback((field: string, message: string) => {
    setErrors((prev) => {
      const existing = prev.find((e) => e.field === field);
      if (existing) {
        return prev.map((e) => (e.field === field ? { ...e, message } : e));
      }
      return [...prev, { field, message }];
    });
  }, []);

  const clearFieldError = useCallback((field: string) => {
    setErrors((prev) => prev.filter((e) => e.field !== field));
  }, []);

  const touchField = useCallback((field: string) => {
    setTouched((prev) => ({ ...prev, [field]: true }));
  }, []);

  const touchAll = useCallback((fields: string[]) => {
    const newTouched: Record<string, boolean> = {};
    fields.forEach((f) => {
      newTouched[f] = true;
    });
    setTouched((prev) => ({ ...prev, ...newTouched }));
  }, []);

  const getFieldError = useCallback(
    (field: string) => {
      return errors.find((e) => e.field === field)?.message;
    },
    [errors],
  );

  const isFieldValid = useCallback(
    (field: string) => {
      return touched[field] && !errors.find((e) => e.field === field);
    },
    [touched, errors],
  );

  const isFieldInvalid = useCallback(
    (field: string) => {
      return touched[field] && !!errors.find((e) => e.field === field);
    },
    [touched, errors],
  );

  const resetValidation = useCallback(() => {
    setErrors([]);
    setTouched({});
  }, []);

  return {
    errors,
    validate,
    setFieldError,
    clearFieldError,
    touchField,
    touchAll,
    getFieldError,
    isFieldValid,
    isFieldInvalid,
    resetValidation,
  };
}
