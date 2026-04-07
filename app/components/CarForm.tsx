// components/CarForm.tsx
'use client';

import { useState } from 'react';
import { CarFormInput } from '@/types/car';

interface CarFormProps {
  userId: string;
  onSuccess?: (car: any) => void;
  currentCarCount?: number
}

export default function CarForm({ userId, onSuccess, currentCarCount }: CarFormProps) {
  const [formData, setFormData] = useState<CarFormInput>({
    userId,
    brand: '',
    model: '',
    license: '',
    color: '',
    fuel_type: '',
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  const MAX_CARS = 3
  const isLimitReached = (currentCarCount ?? 0) >= MAX_CARS

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
    if (error) setError('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess(false);

    try {
      const response = await fetch('/api/cars', {
        method: 'POST',
        headers: {
          'x-api-token': process.env.SECURE_KEY ?? '',
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      });

      const data = await response.json();

      if (response.status === 403) {
        throw new Error(data.message || 'Car limit reached');
      }

      if (!response.ok) {
        throw new Error(data.error || 'Failed to create car');
      }

      setSuccess(true);
      setFormData({
        userId,
        brand: '',
        model: '',
        license: '',
        color: '',
        fuel_type: '',
      });

      if (onSuccess) {
        onSuccess(data.car);
      }

      setTimeout(() => setSuccess(false), 3000);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
    } finally {
      setLoading(false);
    }
  };

  if (isLimitReached) {
    return (
      <div>
        <h2>Add Your Car</h2>
        <div>
          <p>You have reached the maximum limit of {MAX_CARS} cars.</p>
        </div>
      </div>
    );
  }

  return (
    <div>
      <h2>Add Your Car</h2>

      <form onSubmit={handleSubmit}>
        <div>
          <label htmlFor="brand">Brand *</label>
          <input
            type="text"
            id="brand"
            name="brand"
            value={formData.brand}
            onChange={handleChange}
            required
            placeholder="e.g., Toyota, Honda, Ford"
          />
        </div>

        <div>
          <label htmlFor="model">Model *</label>
          <input
            type="text"
            id="model"
            name="model"
            value={formData.model}
            onChange={handleChange}
            required
            placeholder="e.g., Camry, Civic, F-150"
          />
        </div>

        <div>
          <label htmlFor="color">Color *</label>
          <input
            type="text"
            id="color"
            name="color"
            value={formData.color}
            onChange={handleChange}
            required
            placeholder="e.g., Blue, Red, Silver"
          />
        </div>

        <div>
          <label htmlFor="license">License Plate *</label>
          <input
            type="text"
            id="license"
            name="license"
            value={formData.license}
            onChange={handleChange}
            required
            placeholder="e.g., ABC123"
          />
        </div>

        <div>
          <label htmlFor="fuel_type">Fuel Type</label>
          <input
            type="text"
            id="fuel_type"
            name="fuel_type"
            value={formData.fuel_type || ''}
            onChange={handleChange}
            placeholder="e.g., Gasoline, Diesel, Hybrid, Electric"
          />
        </div>

        {error && <div>{error}</div>}
        {success && <div>Car added successfully!</div>}

        <button type="submit" disabled={loading}>
          {loading ? 'Adding Car...' : 'Add Car'}
        </button>
      </form>
    </div>
  );
}