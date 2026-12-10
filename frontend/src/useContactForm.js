import { useState } from 'react';
import { createRequestTimeout } from './apiClient.js';
import { submitContactMessage, validateContactForm } from './contactApi.js';

const EMPTY_VALUES = { name: '', email: '', subject: '', message: '' };

export function useContactForm() {
  const [values, setValues] = useState(EMPTY_VALUES);
  const [errors, setErrors] = useState({});
  const [submitState, setSubmitState] = useState({ status: 'idle', message: '' });

  async function handleSubmit(event) {
    event.preventDefault();
    const validationErrors = validateContactForm(values);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      setSubmitState({ status: 'error', message: 'Please fix the highlighted fields.' });
      return;
    }

    setErrors({});
    setSubmitState({ status: 'submitting', message: 'Sending your message…' });

    const request = createRequestTimeout(10000);

    try {
      const result = await submitContactMessage(values, request.signal);
      setValues(EMPTY_VALUES);
      setSubmitState({
        status: 'success',
        message: result?.message || 'Thanks for reaching out. Your message has been saved.',
      });
    } catch (error) {
      setErrors(error.fieldErrors || {});
      setSubmitState({
        status: 'error',
        message:
          error.name === 'AbortError'
            ? 'Request timed out. Please try again.'
            : error.message || 'Could not send message. Please try again.',
      });
    } finally {
      request.clear();
    }
  }

  function handleChange(field) {
    return (event) => {
      const nextValue = event.target.value;
      setValues((prev) => ({ ...prev, [field]: nextValue }));
      if (errors[field]) {
        setErrors((prev) => ({ ...prev, [field]: undefined }));
      }
    };
  }

  return {
    values,
    errors,
    submitState,
    handleSubmit,
    handleChange,
    isSubmitting: submitState.status === 'submitting',
  };
}
