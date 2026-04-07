import { NextRequest, NextResponse } from "next/server";
import { encrypt, decrypt } from "@/lib/misc";
import { ObjectId } from "mongodb";
import clientPromise from "@/lib/mongodb";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url)
    const userId = searchParams.get("userId")
    const carId = searchParams.get("carId")

    if (!userId || !carId) {
      return NextResponse.json(
        { error: "Missing required fields." },
        { status: 400 }
      )
    }

    const client = await clientPromise
    const db = client.db("qride")
    const carCollection = db.collection('cars')
    const infoCollection = db.collection('infos')

    const carObject = await carCollection.findOne({
      _id: new ObjectId(carId),
      userId: new ObjectId(userId)
    });

    const infoObject = await infoCollection.findOne({
      carId: new ObjectId(carId),
      userId: new ObjectId(userId)
    })

    return NextResponse.json(
      {car: carObject, info: infoObject, status: 200}
    )

  } catch (err) {
    console.error("An error has occured: ", err)
    return NextResponse.json(
      { error: "Could not check info." },
      { status: 500 }
    )
  }
}