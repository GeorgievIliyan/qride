import NextAuth from 'next-auth';
import CredentialsProvider from 'next-auth/providers/credentials';
import { authConfig } from './auth.config';
import clientPromise from '@/lib/mongodb';
import bcrypt from 'bcrypt';

export const { auth, signIn, signOut, handlers: { GET, POST } } = NextAuth({
  ...authConfig,
  session: { strategy: 'jwt' },
  providers: [
    CredentialsProvider({
      name: 'Credentials',
      credentials: {
        username: { label: "Username", type: "text" },
        password: { label: "Password", type: "password" }
      },
      async authorize(credentials) {
        if (!credentials?.username || !credentials?.password) return null;

        const client = await clientPromise;
        const db = client.db('qride'); 
        
        // Search by username instead of email
        const user = await db.collection('users').findOne({ username: credentials.username });

        // Check if user exists and password matches
        if (user && await bcrypt.compare(credentials.password as string, user.password)) {
          return { 
            id: user._id.toString(), 
            
            name: user.username 
          };
        }
        
        return null; // Login failed
      }
    })
  ],
});