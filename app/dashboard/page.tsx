'use client';

import { useState, useEffect } from 'react';
import CarForm from '../components/CarForm';
import { Car } from '@/types/car';
import { useSession } from 'next-auth/react';
import DeleteModal from '../components/DeleteModal';
import InfoForm from '../components/InfoForm';

export default function DashboardPage() {
  const { data: session } = useSession()
  const userId = session?.user.id

  const [cars, setCars] = useState<Car[]>([]);
  const [infos, setInfos] = useState<Record<string, any>>({});
  const [loading, setLoading] = useState(true);

  // modal
  const [deleteModalOpen, setDeleteModalOpen] = useState<boolean>(false)
  const [carToDelete, setCarToDelete] = useState<{ id: string, name: string } | null>(null)

  useEffect(() => {
    if (userId) {
      fetchCars();
    }
  }, [userId]);

  const fetchCars = async () => {
    try {
      const response = await fetch(`/api/cars?userId=${userId}`);
      const data = await response.json();

      if (data.success) {
        setCars(data.cars);

        data.cars.forEach((car: Car) => {
          fetchInfo(String(car._id));
        });
      }
    } catch (error) {
      console.error('Error fetching cars:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchInfo = async (carId: string) => {
    try {
      // Use a server-side proxy route or pass token via server
      const response = await fetch(`/api/info?userId=${userId}&carId=${carId}`, {
        headers: {
          'x-api-token': process.env.NEXT_PUBLIC_SECURE_KEY ?? '', // only for dev
        },
      });

      if (!response.ok) {
        console.error('Failed to fetch info for carId', carId, 'status:', response.status);
        return;
      }

      const data = await response.json();

      if (data.success) {
        setInfos((prev) => ({
          ...prev,
          [carId]: data.info,
        }));
      } else {
        console.error('Info API returned error:', data.error);
      }
    } catch (error) {
      console.error('Error fetching info:', error);
    }
  };

  const handleCarAdded = (newCar: Car) => {
    setCars((prev) => [newCar, ...prev]);
  };

  const handleDeleteClick = (carId: string, carName: string) => {
    setCarToDelete({ id: carId, name: carName })
    setDeleteModalOpen(true)
  }

  const handleConfirmDelete = async () => {
    if (!carToDelete) return;

    try {
      const response = await fetch(`/api/cars/${carToDelete.id}?userId=${userId}`, {
        method: 'DELETE',
        headers: {
          'x-api-token': process.env.SECURE_KEY ?? '',
          'Content-Type': 'application/json'
        }
      });

      if (response.ok) {
        setCars((prev) => prev.filter((car) => String(car._id) !== carToDelete.id));

        setInfos((prev) => {
          const copy = { ...prev };
          delete copy[carToDelete.id];
          return copy;
        });

        setDeleteModalOpen(false);
        setCarToDelete(null);
      } else {
        alert('Failed to delete car');
      }
    } catch (error) {
      console.error('Error deleting car:', error);
      alert('Failed to delete car');
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4">
      <div className="max-w-6xl mx-auto">
        <h1 className="text-4xl font-bold text-gray-900 mb-8">My Garage</h1>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div>
            {userId ? (
              <CarForm userId={userId} onSuccess={handleCarAdded} currentCarCount={cars.length} />
            ) : (
              <p className="text-gray-500">Loading user data...</p>
            )}
          </div>

          <div>
            <div className="bg-white rounded-lg shadow-md p-6">
              <h2 className="text-2xl font-bold mb-4 text-gray-800">Your Cars</h2>

              {loading ? (
                <p className="text-gray-500">Loading...</p>
              ) : cars.length === 0 ? (
                <p className="text-gray-500">No cars added yet. Add your first car!</p>
              ) : (
                <div className="space-y-4">
                  {cars.map((car) => (
                    <div
                      key={String(car._id)}
                      className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow"
                    >
                      <h3 className="text-lg font-semibold text-gray-900">
                        {car.brand} {car.model}
                      </h3>

                      <div className="mt-2 space-y-1 text-sm text-gray-600">
                        {car.color && <p><span className="font-medium">Color:</span> {car.color}</p>}
                        {car.license && <p><span className="font-medium">License:</span> {car.license}</p>}
                        {car.fuel_type && <p><span className="font-medium">Fuel Type:</span> {car.fuel_type}</p>}
                        <p className="text-xs text-gray-400 mt-2">
                          Added: {new Date(car.createdAt).toLocaleDateString()}
                        </p>
                      </div>

                      <button
                        onClick={() => handleDeleteClick(String(car._id), `${car.brand} ${car.model}`)}
                        className='bg-red-500 rounded-lg px-4 py-2 text-white my-1'
                      >
                        Delete
                      </button>

                      <InfoForm
                        userId={String(userId)}
                        carId={String(car._id)}
                        info={infos[String(car._id)]}
                      />
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      <DeleteModal
        isOpen={deleteModalOpen}
        onClose={() => setDeleteModalOpen(false)}
        onConfirm={handleConfirmDelete}
        carName={carToDelete?.name || ''}
      />
    </div>
  );
}