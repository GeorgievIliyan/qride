import { NextRequest, NextResponse } from "next/server"
import { ObjectId } from "mongodb"
import clientPromise from "@/lib/mongodb"
import { isDev } from "@/lib/misc"

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    if (!isDev) {
      const key = req.headers.get('x-api-token')
      if (key !== process.env.SECURE_KEY) {
        return NextResponse.json(
          { error: "Unathorized - missing x-api-token or invalid one." },
          { status: 401 }
        )
      }
    }
    // get params
    const { id: carId } = await params;
    const { searchParams } = new URL(req.url)
    const userId = searchParams.get('userId')

    if (!ObjectId.isValid(carId)) {
      return NextResponse.json(
        { error: "Invalid car ID" },
        { status: 400 }
      )
    }
    // connect to db
    const client = await clientPromise;
    const db = client.db('qride')
    const carsCollection = db.collection('cars')
    // delete query and deletion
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
        { status: 404 }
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