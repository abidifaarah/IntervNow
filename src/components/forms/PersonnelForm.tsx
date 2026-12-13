"use client";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import InputField from "../InputField";
import { Dispatch, SetStateAction, useEffect } from "react";
import { personnelSchema, PersonnelSchema } from "@/lib/formValidationSchemas";
import { toast } from "react-toastify";
import { useRouter } from "next/navigation";
import { useFormState } from "react-dom";
import { createPersonnel, updatePersonnel } from "@/lib/actions";
import { FiUser, FiLock, FiBriefcase, FiHome, FiMail, FiX, FiSave } from "react-icons/fi";

const PersonnelForm = ({
  type,
  data,
  setOpen,
  relatedData = { etablissement: [], bureaux: [] },
}: {
  type: "create" | "update";
  data?: any;
  setOpen: Dispatch<SetStateAction<boolean>>;
  relatedData?: {
    etablissement: Array<{ idE: string }>;
    bureaux: Array<{ idB: string; numero: number; idE: string }>;
  };
}) => {
  const { etablissement, bureaux: allBureaux } = relatedData;
  
  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
    setValue,
  } = useForm<PersonnelSchema>({
    resolver: zodResolver(personnelSchema),
    defaultValues: {
      ...data,
      etablissement: relatedData.etablissement,
      bureau: data?.bureau?.idB
    }
  });

  const [state, formAction] = useFormState(
    type === "create" ? createPersonnel : updatePersonnel,
    { success: false, error: null }
  );
  const router = useRouter();

  useEffect(() => {
    if (state.success) {
      toast.success(`Employé ${type === "create" ? "créé" : "mis à jour"} avec succès !`);
      setOpen(false);
      router.refresh();
    }
  }, [state.success, type, setOpen, router]);

  return (
    <form
      className="bg-white rounded-xl shadow-lg border border-gray-200 p-4 max-w-4xl mx-auto"
      onSubmit={handleSubmit((data) => {
        const formData = new FormData();
        Object.entries(data).forEach(([key, value]) => {
          if (value !== undefined && value !== null) {
            formData.append(key, value.toString());
          }
        });
        formAction(formData);
      })}
    >
      {/* En-tête du formulaire */}
      <div className="mb-6SsS">
        <div className="flex items-center gap-4 mb-4">
          <div className="bg-[#811720] p-2 rounded-lg text-white">
            <FiUser className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-gray-800">
              {type === "create" ? "Nouveau Personnel" : "Modifier Personnel"}
            </h1>
            <p className="text-gray-500">
              {type === "create"
                ? "Remplissez les informations pour enregistrer un nouveau membre du personnel"
                : "Mettez à jour les informations du membre du personnel"}
            </p>
          </div>
        </div>
        <div className="h-px bg-gray-200 mt-2"></div>
      </div>

      <div className="space-y-3">
        {/* Section Authentification */}
        <div className="bg-[#ac666c0e] p-4 rounded-xl border border-[#8117204d]">
          <h2 className="text-lg font-semibold text-[#811720] mb-6 flex items-center gap-2">
            <FiLock className="w-4 h-4" />
            Authentification
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <InputField
              label="Adresse Email"
              name="email"
              type="email"
              defaultValue={data?.email}
              register={register}
              error={errors?.email}
              icon={<FiMail className="text-gray-400" />}
              className="focus:ring-2 focus:ring-[#811720] focus:border-[#811720] bg-white"
            />
            <InputField
              label="Mot de passe"
              name="mot_de_passe"
              type="password"
              defaultValue={data?.mot_de_passe}
              register={register}
              error={errors?.mot_de_passe}
              icon={<FiLock className="text-gray-400" />}
              className="focus:ring-2 focus:ring-[#811720] focus:border-[#811720] bg-white"
            />
          </div>
        </div>

        {/* Section Informations Personnelles */}
        <div className="bg-gray-50 p-4 rounded-xl border border-gray-200">
          <h2 className="text-lg font-semibold text-gray-800 mb-6 flex items-center gap-2">
            <FiUser className="w-4 h-4" />
            Informations Personnelles
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
            <input type="hidden" name="userId" value={data?.id} />
            <input type="hidden" name="id" value={data?.id} />
            
            <InputField
              label="Nom et Prénom"
              name="nom"
              defaultValue={data?.nom}
              register={register}
              error={errors?.nom}
              icon={<FiUser className="text-gray-400" />}
              className="focus:ring-2 focus:ring-[#811720] focus:border-[#811720] bg-white"
            />

            <input type="hidden" name="etablissement" value={data?.idE} />

            <div className="space-y-2">
              <label className=" text-sm font-medium text-gray-700 flex items-center gap-2">
                <FiHome className="text-gray-400" />
                Bureau
              </label>
              <select
                className={`w-full px-4 py-3 text-gray-700 bg-white border ${
                  errors.bureau ? 'border-red-300' : 'border-gray-300'
                } rounded-lg focus:outline-none focus:ring-2 focus:ring-[#811720] focus:border-[#811720] transition-all shadow-sm`}
                {...register("bureau")}
              >
                <option value="">Sélectionner un bureau</option>
                {allBureaux.map((bureau) => (
                  <option key={bureau.idB} value={bureau.idB}>
                    Bureau {bureau.numero}
                  </option>
                ))}
              </select>
              {errors.bureau?.message && (
                <p className="mt-1 text-sm text-red-500 flex items-center gap-1">
                  {errors.bureau.message.toString()}
                </p>
              )}
            </div>

            <div className="space-y-2">
              <label className=" text-sm font-medium text-gray-700 flex items-center gap-2">
                <FiBriefcase className="text-gray-400" />
                Fonction
              </label>
              <select
                className={`w-full px-4 py-3 text-gray-700 bg-white border ${
                  errors.fonction ? 'border-red-300' : 'border-gray-300'
                } rounded-lg focus:outline-none focus:ring-2 focus:ring-[#811720] focus:border-[#811720] transition-all shadow-sm`}
                {...register("fonction")}
                defaultValue={data?.fonction}
              >
                <option value="">Sélectionner une fonction</option>
                <option value="Assistant_Administratif">Assistant Administratif</option>
                <option value="Comptable">Comptable</option>
                <option value="Controleur_de_Gestion">Contrôleur de Gestion</option>
                <option value="Developpeur">Développeur</option>
                <option value="Responsable_de_Production">Responsable Production</option>
                <option value="Charge_de_Clientele">Chargé de Clientèle</option>
                <option value="Responsable_Qualite">Responsable Qualité</option>
              </select>
              {errors.fonction?.message && (
                <p className="mt-1 text-sm text-red-500 flex items-center gap-1">
                  {errors.fonction.message.toString()}
                </p>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Actions du formulaire */}
      <div className="flex justify-end space-x-4 pt-2 mt-6 border-t border-gray-200">
        <button
          type="button"
          onClick={() => setOpen(false)}
          className="px-6 py-3 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors shadow-sm flex items-center gap-2"
        >
          <FiX className="w-4 h-4" />
          Annuler
        </button>
        <button
          type="submit"
          className="px-6 py-3 text-sm font-medium text-white bg-[#811720] rounded-lg hover:bg-[#811720]/90 transition-colors shadow-md flex items-center gap-2"
        >
          <FiSave className="w-4 h-4" />
          {type === "create" ? "Créer Employé" : "Mettre à Jour"}
        </button>
      </div>

      {state.error && (
        <div className="mt-6 p-4 bg-red-50 text-red-600 rounded-lg text-sm border border-red-100">
          {state.error}
        </div>
      )}
    </form>
  );
};

export default PersonnelForm;