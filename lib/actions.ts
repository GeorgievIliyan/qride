'use server';

import { signIn } from '@/auth';
import { AuthError } from 'next-auth';

export async function authenticate(
  prevState: string | undefined,
  formData: FormData,
) {
  try {
    await signIn('credentials', {
      username: formData.get('username'),
      password: formData.get('password'),
      redirectTo: '/dashboard',
    });
  } catch (error) {
    if (error instanceof AuthError) {
      switch (error.type) {
        case 'CredentialsSignin':
          return 'Invalid credentials.';
        default:
          return 'Something went wrong.';
      }
    }
    throw error;
  }
}

import { ObjectId } from 'mongodb';
import clientPromise from './mongodb';

export async function deleteCarAction(carId: string) {
  const client = await clientPromise;
  const db = client.db('myDatabase');

  await db.collection('cars').deleteOne({ _id: new ObjectId(carId) });
}