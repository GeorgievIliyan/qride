import { ObjectId } from "mongodb";

export interface Car {
  _id?: ObjectId,
  userId: ObjectId,
  brand: string,
  model: string,
  color: string,
  license: string,
  fuel_type?: string | null,
  createdAt?: Date,
  updatedAt?: Date
}

export interface CarFormInput {
  userId: string;
  brand: string;
  model: string;
  license: string,
  color: string,
  fuel_type?: string
}
