"use client";
import EquipementForm from "@/components/forms/EquipementForm";
import { useState } from "react";

const AjouterEquipementsPageList = ({
  searchParams,
}: {
  searchParams: { [key: string]: string | undefined };
}) => {
  const [isOpen, setIsOpen] = useState(true); 
  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 p-6">
      <div className="max-w-6xl mx-auto">
        {/* Header Section */}
       

        {/* Form Container */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
          <div className="p-6 border-b border-gray-100 bg-gray-50">
          <h1 className="text-2xl font-bold text-[#811720] flex items-center">              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="h-5 w-5 mr-2 text-[#811720]"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M9 3v2m6-2v2M9 19v2m6-2v2M5 9H3m2 6H3m18-6h-2m2 6h-2M7 19h10a2 2 0 002-2V7a2 2 0 00-2-2H7a2 2 0 00-2 2v10a2 2 0 002 2zM9 9h6v6H9V9z"
                />
              </svg>
              Détails de l'Équipement
            </h1>
          </div>
          <div className="p-6">
<EquipementForm type="create" 
              setOpen={setIsOpen} />
          </div>
         
        </div>
      </div>
    </div>
  );
};

export default AjouterEquipementsPageList;