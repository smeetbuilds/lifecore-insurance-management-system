import { useState, useCallback, useMemo } from 'react';
import { z } from 'zod';

interface UseFormValidationReturn<T> {
  errors: Record<string, string>;
  validateField: (field: keyof T, value: unknown) => string | undefined;
  validateForm: (data: T) => boolean;
  clearErrors: () => void;
  clearFieldError: (field: keyof T) => void;
  setFieldError: (field: keyof T, error: string) => void;
  hasErrors: boolean;
}

export function useFormValidation<T extends Record<string, unknown>>(
  schema: z.ZodSchema<T>
): UseFormValidationReturn<T> {
  const [errors, setErrors] = useState<Record<string, string>>({});

  const validateField = useCallback((field: keyof T, value: unknown): string | undefined => {
    try {
      // Create a partial object with just this field to validate
      const partialSchema = schema;
      const testObj = { [field]: value } as Partial<T>;
      
      // Try to validate the full schema with partial data
      const result = partialSchema.safeParse(testObj);
      
      if (!result.success) {
        const fieldError = result.error.errors.find(
          err => err.path[0] === field
        );
        
        if (fieldError) {
          setErrors(prev => ({ ...prev, [field]: fieldError.message }));
          return fieldError.message;
        }
      }
      
      // Clear error for this field if validation passes
      setErrors(prev => {
        const newErrors = { ...prev };
        delete newErrors[field as string];
        return newErrors;
      });
      return undefined;
    } catch {
      return undefined;
    }
  }, [schema]);

  const validateForm = useCallback((data: T): boolean => {
    const result = schema.safeParse(data);
    
    if (!result.success) {
      const newErrors: Record<string, string> = {};
      result.error.errors.forEach((err) => {
        const path = err.path.join('.');
        if (path && !newErrors[path]) {
          newErrors[path] = err.message;
        }
      });
      setErrors(newErrors);
      return false;
    }
    
    setErrors({});
    return true;
  }, [schema]);

  const clearErrors = useCallback(() => {
    setErrors({});
  }, []);

  const clearFieldError = useCallback((field: keyof T) => {
    setErrors(prev => {
      const newErrors = { ...prev };
      delete newErrors[field as string];
      return newErrors;
    });
  }, []);

  const setFieldError = useCallback((field: keyof T, error: string) => {
    setErrors(prev => ({ ...prev, [field]: error }));
  }, []);

  const hasErrors = useMemo(() => Object.keys(errors).length > 0, [errors]);

  return {
    errors,
    validateField,
    validateForm,
    clearErrors,
    clearFieldError,
    setFieldError,
    hasErrors,
  };
}
