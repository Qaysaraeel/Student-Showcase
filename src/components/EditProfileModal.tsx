import React from 'react';
import { EditProfilePage, ProfileData } from './EditProfilePage';

export type { ProfileData };

interface EditProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialData: ProfileData;
  onSave: (updatedData: ProfileData) => void;
}

/**
 * EditProfileModal:
 * Transformed from a floating pop-up modal to a clean, full-page experience
 * as requested ("buat agar tidak pop up melayang melainkan 1 full page").
 */
export const EditProfileModal: React.FC<EditProfileModalProps> = ({
  isOpen,
  onClose,
  initialData,
  onSave,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-[#F8F9FA] overflow-y-auto animate-in fade-in duration-200">
      <EditProfilePage
        initialData={initialData}
        onBack={onClose}
        onSave={(data) => {
          onSave(data);
          onClose();
        }}
      />
    </div>
  );
};
