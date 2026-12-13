"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "react-toastify";
import { updateEtatReclamation } from "@/lib/actions";

export function EtatUpdateForm({ 
  currentEtat, 
  idRec 
}: { 
  currentEtat: string; 
  idRec: string 
}) {
  const [etat, setEtat] = useState(currentEtat);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const router = useRouter();

  // Déterminer les options disponibles en fonction de l'état actuel
  const getAvailableOptions = () => {
    switch(currentEtat) {
      case "En_attente":
        return [
          { value: "En_cours", label: "En cours" },
          { value: "Rejeter", label: "Rejeter" }
        ];
      case "En_cours":
        return [
          { value: "Resolu", label: "Résolu" },
        ];
      case "Resolu":
      case "Rejeter":
        return []; // Aucune option si déjà résolu ou rejeté
      default:
        return [];
    }
  };

  const availableOptions = getAvailableOptions();
  const isFinalState = ["Resolu", "Rejeter"].includes(currentEtat);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validation supplémentaire côté client
    if (isFinalState) {
      toast.warning("Le statut ne peut plus être modifié une fois résolu ou rejeté");
      return;
    }

    setIsSubmitting(true);
    
    const result = await updateEtatReclamation(idRec, etat);
    
    if (result.success) {
      toast.success("Statut mis à jour avec succès");
      router.refresh();
    } else {
      toast.error(result.error || "Échec de la mise à jour du statut");
    }
    
    setIsSubmitting(false);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="flex flex-col space-y-2">
        <label htmlFor="etat-select" className="text-sm font-medium text-gray-700">
          Nouveau statut
        </label>
        
        {isFinalState ? (
          <div className="p-3 bg-gray-100 rounded-lg text-gray-600 text-sm">
            {currentEtat === "Resolu" 
              ? "Cette réclamation est déjà résolue" 
              : "Cette réclamation a été rejetée"}
          </div>
        ) : availableOptions.length > 0 ? (
          <>
            <select
              id="etat-select"
              value={etat}
              onChange={(e) => setEtat(e.target.value)}
              className="block w-full px-4 py-2.5 border border-gray-300 rounded-lg shadow-sm focus:ring-2 focus:ring-[#811720] focus:border-[#811720] transition-all"
              disabled={isSubmitting}
              required
            >
              <option value="">Sélectionnez un statut</option>
              {availableOptions.map(option => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>

            <button 
              type="submit"
              disabled={isSubmitting || !etat}
              className="inline-flex items-center justify-center px-4 py-2.5 bg-[#811720] text-white rounded-lg hover:bg-[#6a101a] transition-colors shadow-sm hover:shadow-md disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isSubmitting ? (
                <>
                  <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Mise à jour...
                </>
              ) : "Mettre à jour"}
            </button>
          </>
        ) : (
          <div className="p-3 bg-gray-100 rounded-lg text-gray-600 text-sm">
            Aucune action disponible pour ce statut
          </div>
        )}
      </div>

      {isFinalState && (
        <div className="mt-2 text-xs text-gray-500">
          <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 inline mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
          </svg>
          Le statut ne peut plus être modifié une fois {currentEtat === "Resolu" ? "résolu" : "rejeté"}
        </div>
      )}
    </form>
  );
}