import { NextRequest, NextResponse } from "next/server"
import { ObjectId } from "mongodb"
import clientPromise from "@/lib/mongodb"

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> } // Changed this
) {
  try {
    const { id: carId } = await params; // Await params here
    const { searchParams } = new URL(req.url)
    const userId = searchParams.get('userId')

    console.log('Received carId:', carId); // Add logging
    console.log('Is valid ObjectId?', ObjectId.isValid(carId));

    if (!ObjectId.isValid(carId)) {
      return NextResponse.json(
        { error: "Invalid car ID" },
        { status: 400 }
      )
    }

    const client = await clientPromise;
    const db = client.db('qride')
    const carsCollection = db.collection('cars')

    const deleteQuery: any = {
      _id: new ObjectId(carId)
    }

    if (userId) {
      deleteQuery.userId = new ObjectId(userId)
    }

    const result = await carsCollection.deleteOne(deleteQuery)

    if (result.deletedCount === 0) {
      return NextResponse.json(
        { error: "Car not found." },
        { status: 404 } // Changed to 404
      )
    }

    return NextResponse.json({
      success: true,
      message: 'Car deleted successfully',
    });

  } catch (err) {
    console.error('Error deleting car:', err);
    return NextResponse.json(
      { error: 'Failed to delete car' },
      { status: 500 }
    );
  }
}