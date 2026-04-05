"use client"
import { useSession, signOut } from "next-auth/react"

const Dashboard = () => {
  const { data: session, status } = useSession()

  return (
    <div className="p-4">
      <button 
        onClick={() => signOut()} 
        className="bg-red-500 text-white px-4 py-2 rounded mb-4"
      >
        Sign Out
      </button>
      <p>Status: {status}</p>
      <pre className="bg-gray-100 p-4 rounded">
        {JSON.stringify(session, null, 2)}
      </pre>
      <p className="mt-4">Your id is: {session?.user?.id || "No ID found"}</p>
    </div>
  )
}

export default Dashboard