"use client";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import InputField from "../InputField";
import { Dispatch, SetStateAction, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "react-toastify";
import { reclamationSchema, ReclamationSchema } from "@/lib/formValidationSchemas";
import { createReclamation } from "@/lib/actions";
import { useUser } from "@clerk/nextjs";

interface ReclamationFormProps {
  type: "create" | "update";
  data?: any;
  setOpen: Dispatch<SetStateAction<boolean>>;
  relatedData: {
    equipements: Array<{ 
      idEq: string; 
      type: string; 
      idB: string;
      numero: Number;
      Nom: string;
    }>;
    personnels: Array<{ id: string; userId: string; }>;
    responsable: { id: string; userId: string } | null;
  };
}

export default function ReclamationForm({
  type = "create",
  data,
  setOpen,
  relatedData = { equipements: [], personnels: [], responsable: null },
}: ReclamationFormProps) {
  const { equipements = [] } = relatedData;
  const { isLoaded, user } = useUser();
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [selectedEquipment, setSelectedEquipment] = useState(data?.equipement?.idEq || "");

  const {
    register,
    handleSubmit,
    formState: { errors },
    watch,
  } = useForm<ReclamationSchema>({
    resolver: zodResolver(reclamationSchema),
    defaultValues: {
      ...data,
      equipement: data?.equipement?.idEq || "",
      personnel: data?.personnel?.userId || "",
      etat: "En_attente",
    },
  });

  const currentEquipment = watch("equipement");
  useEffect(() => {
    setSelectedEquipment(currentEquipment);
  }, [currentEquipment]);

  const selectedEquip = equipements.find(e => e.idEq === selectedEquipment);

  const handleFormSubmit = async (formData: ReclamationSchema) => {
    setIsSubmitting(true);
    try {
      const submissionData = new FormData();
      Object.entries(formData).forEach(([key, value]) => {
        if (value !== undefined && value !== null) {
          submissionData.append(key, value.toString());
        }
      });

      const result = await createReclamation(submissionData);
      if (result?.error) throw new Error(result.error);
      
      toast.success(`Réclamation ${type === "create" ? "créée" : "mise à jour"} avec succès!`);
      setOpen(false);
      router.refresh();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Une erreur est survenue");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!isLoaded) return (
    <div className="flex justify-center items-center h-64">
      <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-[#811720d3]"></div>
    </div>
  );

  return (
    <div className="bg-white rounded-xl shadow-lg overflow-hidden border border-gray-100 max-w-3xl mx-auto">
      {/* En-tête compacte */}
      <div className="bg-gradient-to-r from-[#811720d3] to-[#811720d3] p-4 text-white">
        <div className="flex items-center space-x-3">
          <div className=" p-1.5 rounded-lg">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
          </div>
          <div>
            <h1 className="text-lg font-semibold">
              {type === "create" ? "Nouveau problème technique" : "Modifier le problème"}
            </h1>
          </div>
        </div>
      </div>

      {/* Formulaire compact */}
      <form onSubmit={handleSubmit(handleFormSubmit)} className="p-4 space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Titre */}
          <div className="md:col-span-2">
            <InputField
              label="Titre du problème"
              name="Titre"
              register={register}
              error={errors.Titre}
              className="h-10 text-sm"
            />
          </div>

          {/* Équipement */}
          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">Équipement concerné</label>
            <select
              className={`w-full h-10 px-3 text-sm border ${
                errors.equipement ? 'border-red-300' : 'border-gray-200'
              } rounded-lg focus:ring-2 focus:ring-[#811720d3]`}
              {...register("equipement")}
            >
              <option value="">Sélectionner un équipement</option>
              {equipements.map((equip) => (
                <option key={equip.idEq} value={equip.idEq}>
                  {equip.type.replace(/_/g, ' ')}
                </option>
              ))}
            </select>
            {errors.equipement && (
              <p className="mt-1 text-xs text-red-500">{errors.equipement.message}</p>
            )}
          </div>

          {/* Type de problème */}
          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">Type de problème</label>
            <select
              className={`w-full h-10 px-3 text-sm border ${
                errors.Type ? 'border-red-300' : 'border-gray-200'
              } rounded-lg focus:ring-2 focus:ring-[#811720d3]`}
              {...register("Type")}
            >
              <option value="Materiel_informatique">Matériel informatique</option>
              <option value="Logiciels_et_applications">Logiciels</option>
              <option value="Reseau_et_connectivite">Réseau</option>
              <option value="Securite_informatique">Sécurité</option>
              <option value="Problemes_de_serveurs_ou_de_stockage">Serveurs</option>
            </select>
            {errors.Type && (
              <p className="mt-1 text-xs text-red-500">{errors.Type.message}</p>
            )}
          </div>

          {/* Localisation */}
          {selectedEquip && (
            <div className="md:col-span-2 bg-blue-50 p-3 rounded-lg border border-blue-100 text-xs">
              <div className="flex items-center space-x-2">
                <svg className="w-4 h-4 text-[#811720d3]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
                <span>Localisation: Bureau {selectedEquip.numero} • {selectedEquip.Nom}</span>
              </div>
            </div>
          )}
        </div>

        {/* Description */}
        <div>
          <InputField
            label="Description détaillée"
            name="description"
            register={register}
            error={errors.description}
            isTextArea
            rows={3}
            className="text-sm"
          />
        </div>

        <input type="hidden" {...register("personnel")} />
        <input type="hidden" {...register("etat")} />
        <input type="hidden" {...register("idRec")} />

        {/* Boutons */}
        <div className="flex justify-end space-x-2 pt-2">
          <button
            type="button"
            onClick={() => setOpen(false)}
            className="px-4 py-2 text-xs font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50"
          >
            Annuler
          </button>
          <button
            type="submit"
            disabled={isSubmitting}
            className={`px-4 py-2 text-xs font-medium text-white rounded-lg ${
              isSubmitting ? 'bg-[#811720b6]' : 'bg-[#811720d3] hover:bg-[#811720fa]'
            }`}
          >
            {isSubmitting ? 'Envoi en cours...' : (type === 'create' ? 'Soumettre panne' : 'Mettre à jour')}
          </button>
        </div>
      </form>
    </div>
  );
}