"use client";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import InputField from "../InputField";
import { Dispatch, SetStateAction, useEffect } from "react";
import { useFormState } from "react-dom";
import { useRouter } from "next/navigation";
import { toast } from "react-toastify";
import { equipementSchema, EquipementSchema } from "@/lib/formValidationSchemas";
import { createEquipement, updateEquipement } from "@/lib/actions";

const EquipementForm = ({
  type,
  data,
  setOpen
}: {
  type: "create" | "update";
  data?: any;
  setOpen: Dispatch<SetStateAction<boolean>>;
}) => {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<EquipementSchema>({
    resolver: zodResolver(equipementSchema),
    defaultValues: {
      ...data,
      personnel: data?.personnel?.userId,
    }
  });

  const [state, formAction] = useFormState(
    type === "create" ? createEquipement : updateEquipement, 
    { success: false, error: null }
  );
  const router = useRouter();

  useEffect(() => {
    if (state.success) {
      toast.success(`Équipement ${type === "create" ? "créé" : "mis à jour"} avec succès !`);
      setOpen(false);
      router.refresh();
    }
  }, [state.success, type, setOpen, router]); 

  return (
    <form 
      className="space-y-6 bg-white rounded-xl p-6 shadow-sm border border-gray-100"
      action={formAction}
    >
      <div className="border-b border-gray-100 pb-4">
        <h1 className="text-xl font-semibold text-gray-800 flex items-center">
          <svg 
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
          {type === "create" ? "Ajouter un nouvel équipement" : "Modifier l'équipement"}
        </h1>
        <p className="text-sm text-gray-500 mt-1">
          {type === "create" 
            ? "Remplissez les détails ci-dessous pour ajouter un nouvel équipement" 
            : "Mettez à jour les informations de l'équipement ci-dessous"}
        </p>
      </div>

      <input type="hidden" name="idEq" value={data?.idEq} />
      <input type="hidden" name="personnel" value={data?.id} />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <InputField
            label="Numéro de série"
            name="numero_serie"
            register={register}
            error={errors?.numero_serie}
          />
        </div>

        <div className="space-y-2">
          <label className="block text-sm font-medium text-gray-700">
            Modèle d'équipement
          </label>
          <select
            className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#811720] focus:border-[#811720] transition-all"
            {...register("modele")}
            defaultValue={data?.modele || "HP"}
          >
            <option value="">Sélectionnez un modèle</option>
            <option value="HP">HP</option>
            <option value="Dell">Dell</option>
            <option value="Lenovo">Lenovo</option>
            <option value="Acer">Acer</option>
            <option value="Asus">Asus</option>
            <option value="Epson">Epson</option>
            <option value="Canon">Canon</option>
            <option value="Fujitsu">Fujitsu</option>
            <option value="Apple">Apple</option>
          </select>
          {errors.modele?.message && (
            <p className="mt-1 text-sm text-red-600">
              {errors.modele.message.toString()}
            </p>
          )}
        </div>

        <div className="space-y-2">
          <label className="block text-sm font-medium text-gray-700">
            Type d'équipement
          </label>
          <select
            className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#811720] focus:border-[#811720] transition-all"
            {...register("type")}
            defaultValue={data?.type || "Ordinateur_de_bureau"}
          >
            <option value="">Sélectionnez un type</option>

            <option value="Ordinateur_de_bureau">Ordinateur de bureau</option>
            <option value="Ordinateur_portable">Ordinateur portable</option>
            <option value="Ecran_Moniteur">Écran/Moniteur</option>
            <option value="Imprimante">Imprimante</option>
            <option value="Souris_et_Clavier">Souris & Clavier</option>
            <option value="Photocopieur">Photocopieur</option>
            <option value="Casque_audio_et_microphone">Casque audio & Microphone</option>
            <option value="Webcam">Webcam</option>
            <option value="Telephone_fixe">Téléphone fixe</option>
            <option value="Routeur_WiFi">Routeur WiFi</option>
            <option value="Switch_reseau">Switch réseau</option>
            <option value="Cable_ethernet">Câble Ethernet</option>
            <option value="Video_projecteur">Vidéoprojecteur</option>
            <option value="Onduleur">Onduleur</option>
          </select>
          {errors.type?.message && (
            <p className="mt-1 text-sm text-red-600">
              {errors.type.message.toString()}
            </p>
          )}
        </div>
      </div>

      <div className="flex justify-end space-x-4 pt-4 border-t border-gray-100">
        <button
          type="button"
          onClick={() => setOpen(false)}
          className="px-6 py-2.5 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
        >
          Annuler
        </button>
        <button
          type="submit"
          className="px-6 py-2.5 bg-[#811720] text-white rounded-lg hover:bg-[#6a101a] transition-colors shadow-sm hover:shadow-md flex items-center justify-center"
        >
          <svg 
            xmlns="http://www.w3.org/2000/svg" 
            className="h-5 w-5 mr-2" 
            fill="none" 
            viewBox="0 0 24 24" 
            stroke="currentColor"
          >
            <path 
              strokeLinecap="round" 
              strokeLinejoin="round" 
              strokeWidth={2} 
              d="M5 13l4 4L19 7" 
            />
          </svg>
          {type === "create" ? "Ajouter" : "Mettre à jour"}
        </button>
      </div>

      {state.error && (
        <div className="mt-4 p-3 bg-red-50 text-red-600 rounded-lg text-sm">
          {state.error}
        </div>
      )}
    </form>
  );
};

export default EquipementForm;