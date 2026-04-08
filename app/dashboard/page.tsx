'use client';

import { useState, useEffect } from 'react';
import CarForm from '../components/CarForm';
import { Car } from '@/types/car';
import { useSession } from 'next-auth/react';
import DeleteModal from '../components/DeleteModal';
import InfoForm from '../components/InfoForm';
import { QrCode } from 'lucide-react';
import { ObjectId } from 'mongodb';
import { QRCodeCanvas } from 'qrcode.react';

export default function DashboardPage() {
  const { data: session } = useSession()
  const userId = session?.user.id

  const [cars, setCars] = useState<Car[]>([]);
  const [infos, setInfos] = useState<Record<string, any>>({});
  const [loading, setLoading] = useState<boolean>(true);
  const [qrCodeShown, setQrCodeShown] = useState<Record<string, boolean>>({});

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
      const response = await fetch(`/api/info?userId=${userId}&carId=${carId}`, {
        headers: {
          'x-api-token': process.env.NEXT_PUBLIC_SECURE_KEY ?? '',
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
          'x-api-token': process.env.NEXT_PUBLIC_SECURE_KEY ?? '',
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

  // Toggle QR code for specific car
  const toggleQRCode = (carId: string) => {
    setQrCodeShown((prev) => ({
      ...prev,
      [carId]: !prev[carId]
    }));
  };

  // QR code generator function
  const generateQRCode = (userId: string, carId: ObjectId) => {
    const url = `${process.env.NEXT_PUBLIC_NODE_URL}/check?userId=${userId}&carId=${String(carId)}`;
    
    return (
      <div className="mt-3 p-4 bg-white border rounded-lg inline-block">
        <QRCodeCanvas value={url} />
        <div className="mt-3 pt-3 border-t text-center">
          <p className="text-xs text-gray-600 mb-1">Manual URL:</p>
          <p className="text-xs text-blue-600 break-all font-mono">{url}</p>
        </div>
      </div>
    );
  }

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
                  {cars.map((car) => {
                    const carId = String(car._id);
                    return (
                      <div
                        key={carId}
                        className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow"
                      >
                        <h3 className="text-lg font-semibold text-gray-900">
                          {car.brand} {car.model}
                        </h3>

                        <div className="mt-2 space-y-1 text-sm text-gray-600">
                          {car.color && <p><span className="font-medium">Color:</span> {car.color}</p>}
                          {car.license && <p><span className="font-medium">License:</span> {car.license}</p>}
                          {car.fuel_type && <p><span className="font-medium">Fuel Type:</span> {car.fuel_type}</p>}
                        </div>

                        <button
                          onClick={() => handleDeleteClick(carId, `${car.brand} ${car.model}`)}
                          className='bg-red-500 rounded-lg px-4 py-2 text-white my-1'
                        >
                          Delete
                        </button>

                        <button
                          className='bg-blue-500 rounded-lg flex py-2 px-4 my-1 gap-2 text-white items-center'
                          onClick={() => toggleQRCode(carId)}
                        >
                          {qrCodeShown[carId] ? 'Hide QR' : 'Generate QR'} <QrCode className='text-white w-5 h-5' />
                        </button>

                        {qrCodeShown[carId] && generateQRCode(String(userId), car._id as ObjectId)}

                        <InfoForm
                          userId={String(userId)}
                          carId={carId}
                          info={infos[carId]}
                        />
                      </div>
                    );
                  })}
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