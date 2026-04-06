"use client"

interface DeleteModalProps {
  isOpen: boolean
  onClose: () => void
  onConfirm: () => void
  carName: string
}

const DeleteModal = ({ isOpen, onClose, onConfirm, carName }: DeleteModalProps) => {
  if (!isOpen) return null



  return (
    <div style={{
      position: 'fixed',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      backgroundColor: 'rgba(0, 0, 0, 0.5)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center'
    }}>
      <div style={{ backgroundColor: 'white', padding: '20px' }}>
        <h3>Delete Car?</h3>
        <p>Are you sure you want to delete {carName}?</p>

        <div>
          <button onClick={onClose}>Cancel</button>
          <button onClick={onConfirm}>Delete</button>
        </div>
      </div>
    </div>
  );
}

export default DeleteModal