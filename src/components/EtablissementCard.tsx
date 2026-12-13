'use client';

import Image from 'next/image';
import { useState } from 'react';

interface EtablissementCardProps {
  etab: {
    idE: string;
    Nom: string;
    Image: string;
  };
  onClick: () => void;
}

const EtablissementCard = ({ etab, onClick }: EtablissementCardProps) => {
  

  return (
    <div
      onClick={onClick}
      className="p-6 bg-white rounded-xl border border-gray-100 hover:shadow-lg transition-shadow cursor-pointer flex flex-col items-center"
    >
     
        <div className="relative w-20 h-20 mb-4">
          <Image
            src={etab.Image}
            alt={etab.Nom}
            fill
            className="object-contain"
          />
        
        </div>
      
      <h3 className="text-lg font-medium text-gray-900 text-center">{etab.Nom}</h3>
    </div>
  );
};

export default EtablissementCard;