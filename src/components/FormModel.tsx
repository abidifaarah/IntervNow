"use client";

import Image from "next/image";
import {useActionState, useEffect, useState } from "react";
import dynamic from "next/dynamic";
import { deleteBureau, deleteDirecteur, deleteEtablissement, deleteIntervention, deletePersonnel, deleteReclamation, deleteResponsable, deleteTechnicien } from "@/lib/actions";
import { useFormState } from "react-dom";
import { toast } from "react-toastify";
import { useRouter } from "next/navigation";
import { FormContainerProps } from "./FormContainer";

// Type-safe delete action map
const deleteActionMap = {
  Etablissement: deleteEtablissement,
  Bureau: deleteBureau,
  Directeur : deleteDirecteur,
  Responsable : deleteResponsable,
  Personnel : deletePersonnel,
  Technicien : deleteTechnicien,
  Reclamation : deleteReclamation,
  Intervention : deleteIntervention,
} as const;

// Dynamically loaded form components
const LoadingSpinner = () => (
  <div className="flex flex-col items-center justify-center h-64 gap-4">
    <div className="relative w-12 h-12">
      {/* Outer circle */}
      <div className="absolute inset-0 border-4 border-[#1c3464] border-t-transparent rounded-full animate-spin"></div>
      {/* Inner circle */}
      <div className="absolute inset-2 border-4 border-[#fc996e] border-b-transparent rounded-full animate-spin animation-delay-200"></div>
    </div>
    <p className="text-[#57709d] font-medium">Chargement du formulaire...</p>
  </div>
);

const formComponents = {
  Bureau: dynamic(() => import("./forms/BureauForm"), {
    loading: () => <LoadingSpinner />,
  }),
  Technicien: dynamic(() => import("./forms/TechnicienForm"), {
    loading: () => <LoadingSpinner />,
  }),
  Responsable: dynamic(() => import("./forms/ResponsableForm"), {
    loading: () => <LoadingSpinner />,
  }),
  Personnel: dynamic(() => import("./forms/PersonnelForm"), {
    loading: () => <LoadingSpinner />,
  }),
  Etablissement: dynamic(() => import("./forms/EtablissementForm"), {
    loading: () => <LoadingSpinner />,
  }),
  Directeur: dynamic(() => import("./forms/DirecteurForm"), {
    loading: () => <LoadingSpinner />,
  }),
  Reclamation: dynamic(() => import("./forms/ReclamationForm"), {
    loading: () => <LoadingSpinner />,
  }),
  Equipement: dynamic(() => import("./forms/EquipementForm"), {
    loading: () => <LoadingSpinner />,
  }),
  Rapport: dynamic(() => import("./forms/RapportForm"), {
    loading: () => <LoadingSpinner />,
  }),
  Intervention: dynamic(() => import("./forms/InterventionForm"), {
    loading: () => <LoadingSpinner />,
  }),
};


// Type for available form types
type FormType = keyof typeof formComponents;

const FormModel = ({
  table,
  type,
  data,
  id,
  relatedData,
}: FormContainerProps & { relatedData?: any }) => {
  const [open, setOpen] = useState(false);
  const router = useRouter();

  // Get the appropriate form component
  const FormComponent = formComponents[table as FormType];

  const DeleteForm = () => {
    const deleteAction = deleteActionMap[table as keyof typeof deleteActionMap];
    const [state, formAction] = useActionState(deleteAction, {
      success: false,
      error: null,
    });
    const [isSubmitting, setIsSubmitting] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
      e.preventDefault();
      setIsSubmitting(true);
      
      const formData = new FormData();
      formData.append("id", id || data?.idE || data?.idB || data?.id || data?.idRec || data?.idInterv || "");

      try {
        await formAction(formData);
      } catch (error) {
        console.error("Delete error:", error);
        toast.error("Erreur de suppression");
      } finally {
        setIsSubmitting(false);
      }
    };

    useEffect(() => {
      if (state.success) {
        toast.success(" Supprimer avec succée!");
        setOpen(false);
        router.refresh();
      } else if (state.error) {
        toast.error(state.error);
      }
    }, [state , router ]);

    return (
      <form onSubmit={handleSubmit} className="p-4 flex flex-col gap-4">
        <div className="p-8 space-y-6">
        <div className="text-center space-y-2">
          <svg xmlns="http://www.w3.org/2000/svg" className="h-16 w-16 mx-auto text-rose-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
          </svg>
          <h3 className="text-xl font-medium text-gray-900">Confirmation de la suppression</h3>
          <p className="text-gray-500">Cette action ne peut pas être annulée. Toutes les données associées seront définitivement supprimées.</p>
        </div>
        <div className="flex justify-center gap-4 pt-4">
          <button
            type="button"
            onClick={() => setOpen(false)}
            className="px-6 py-2.5 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-all duration-200"
          >
            Annuler
          </button>
          <button
            type="submit"
            disabled={isSubmitting}
            className="px-6 py-2.5 text-sm font-medium text-white bg-gradient-to-r from-rose-500 to-rose-600 rounded-lg hover:from-rose-600 hover:to-rose-700 transition-all duration-200 shadow-md disabled:opacity-70 flex items-center gap-2"
          >
            {isSubmitting ? (
              <>
                <svg className="animate-spin h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                Supprimer...
              </>
            ) : (
              'Retirer'
            )}
          </button>
          </div>
      </div>
      </form>
    );
  };

  const getButtonStyles = () => {
    const size = type === "create" ? "w-8 h-8" : "w-7 h-7";
    const bgColor = 
      type === "create" ? "bg-lamaYellow" :
      type === "update" ? "bg-lamaSky" :
      "bg-lamaPurple";
    
    return `${size} flex items-center justify-center rounded-full ${bgColor}`;
  };

  return (
    <>
      <button
        className={getButtonStyles()}
        onClick={() => setOpen(true)}
        aria-label={`${type} ${table}`}
      >
        <Image src={`/${type}.png`} alt="" width={16} height={16} />
      </button>

      {open && (
        <div className="fixed inset-0 bg-black bg-opacity-60 z-50 flex items-center justify-center">
          <div className="bg-white p-4 rounded-md relative w-[90%] md:w-[80%] lg:w-[60%] xl:w-[65%] 2xl:w-[40%] max-h-[90vh] overflow-y-auto">
            {type === "delete" ? (
              <DeleteForm />
            ) : FormComponent ? (
              <FormComponent
                type={type}
                data={data}
                setOpen={setOpen}
                relatedData={relatedData}
              />
            ) : (
              <p>Form not found!</p>
            )}
            
            <button
              className="absolute top-4 right-4 cursor-pointer"
              onClick={() => setOpen(false)}
              aria-label="Close modal"
            >
              <Image src="/close.png" alt="Close" width={14} height={14} />
            </button>
          </div>
        </div>
      )}
    </>
  );
};

export default FormModel;