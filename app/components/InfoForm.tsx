'use client';

import { useState, useEffect } from 'react';

interface InfoFormInput {
  userId: string;
  carId: string;
  telephone: string;
  email: string;
  location: [number, number] | null; // [lat, lon]
  locationSimple: string;
  time: string;
  notes: string;
}

interface InfoFormProps {
  userId: string;
  carId: string;
  onSuccess?: (info: any) => void;
  info: any
}

export default function InfoForm({ userId, carId, onSuccess, info }: InfoFormProps) {
  const [formData, setFormData] = useState<InfoFormInput>({
    userId,
    carId,
    telephone: '',
    email: '',
    location: null,
    locationSimple: '',
    time: '',
    notes: '',
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [gettingLocation, setGettingLocation] = useState(false);

  useEffect(() => {
    if (info) {
      setFormData(info)
    }
  }, [info])

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
    if (error) setError('');
  };

  const getCurrentLocation = () => {
    setGettingLocation(true);
    if ('geolocation' in navigator) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const { latitude, longitude } = position.coords;
          setFormData((prev) => ({
            ...prev,
            location: [latitude, longitude],
          }));
          setGettingLocation(false);
        },
        (err) => {
          setError('Failed to get location: ' + err.message);
          setGettingLocation(false);
        }
      );
    } else {
      setError('Geolocation is not supported by your browser');
      setGettingLocation(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess(false);

    try {
      const response = await fetch('/api/info', {
        method: 'POST',
        headers: {
          'x-api-token': process.env.NEXT_PUBLIC_SECURE_KEY ?? '',
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to create info');
      }

      setSuccess(true);
      setFormData({
        userId,
        carId,
        telephone: '',
        email: '',
        location: null,
        locationSimple: '',
        time: '',
        notes: '',
      });

      if (onSuccess) {
        onSuccess(data.info);
      }

      setTimeout(() => setSuccess(false), 3000);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <h2>Add Contact Information</h2>

      <form onSubmit={handleSubmit}>
        <div>
          <label htmlFor="telephone">Phone Number *</label>
          <input
            type="tel"
            id="telephone"
            name="telephone"
            value={formData.telephone}
            onChange={handleChange}
            required
            placeholder="e.g., +359 888 123 456"
          />
        </div>

        <div>
          <label htmlFor="email">Email *</label>
          <input
            type="email"
            id="email"
            name="email"
            value={formData.email}
            onChange={handleChange}
            required
            placeholder="e.g., john@example.com"
          />
        </div>

        <div>
          <label htmlFor="locationSimple">Location (City/Area)</label>
          <input
            type="text"
            id="locationSimple"
            name="locationSimple"
            value={formData.locationSimple}
            onChange={handleChange}
            placeholder="e.g., Sofia, Bulgaria"
          />
        </div>

        <div>
          <label>GPS Coordinates</label>
          <button
            type="button"
            onClick={getCurrentLocation}
            disabled={gettingLocation}
          >
            {gettingLocation ? 'Getting Location...' : 'Get Current Location'}
          </button>
          {formData.location && (
            <p style={{ fontSize: '0.9em', color: '#666' }}>
              📍 Lat: {formData.location[0].toFixed(6)}, Lon: {formData.location[1].toFixed(6)}
            </p>
          )}
        </div>

        <div>
          <label htmlFor="time">Preferred Contact Time</label>
          <input
            type="text"
            id="time"
            name="time"
            value={formData.time}
            onChange={handleChange}
            placeholder="e.g., 9 AM - 5 PM, Weekdays"
          />
        </div>

        <div>
          <label htmlFor="notes">Additional Notes</label>
          <textarea
            id="notes"
            name="notes"
            value={formData.notes}
            onChange={handleChange}
            rows={4}
            placeholder="Any additional information..."
          />
        </div>

        {error && <div style={{ color: 'red', padding: '10px' }}>{error}</div>}
        {success && <div style={{ color: 'green', padding: '10px' }}>Info added successfully!</div>}

        <button type="submit" disabled={loading}>
          {loading ? 'Saving...' : 'Save Information'}
        </button>
      </form>
    </div>
  );
}