"use client";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import InputField from "../InputField";
import { Dispatch, SetStateAction, useEffect } from "react";
import { responsableSchema, ResponsableSchema } from "@/lib/formValidationSchemas";
import { createResponsable, updateResponsable } from "@/lib/actions";
import { useFormState } from "react-dom";
import { useRouter } from "next/navigation";
import { toast } from "react-toastify";
import { FiUser, FiLock, FiBriefcase, FiHome, FiMail, FiKey, FiX } from "react-icons/fi";

const ResponsableForm = ({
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
  } = useForm<ResponsableSchema>({
    resolver: zodResolver(responsableSchema),
    defaultValues: {
      ...data,
      etablissement: relatedData.etablissement,
      bureau: data?.bureau?.idB
    }
  });

  const [state, formAction] = useFormState(
    type === "create" ? createResponsable : updateResponsable, 
    { success: false, error: null }
  );
  const router = useRouter();

  useEffect(() => {
    if (state.success) {
      toast.success(`Responsable ${type === "create" ? "créé" : "mis à jour"} avec succès !`);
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
      <div className="mb-8 text-center">
        <h1 className="text-3xl font-bold text-gray-800 flex items-center justify-center gap-3">
          <FiUser className="text-[#811720]" />
          {type === "create" ? "Nouveau Responsable" : "Modifier Responsable"}
        </h1>
        <p className="text-gray-500 mt-2">
          {type === "create"
            ? "Remplissez les informations pour enregistrer un nouveau responsable"
            : "Mettez à jour les informations du responsable ci-dessous"}
        </p>
      </div>

      <div className="space-y-3">
        {/* Section Authentification */}
        <div className="bg-[#811720]/5 p-4 rounded-xl border border-[#811720]/10">
          <div className="flex items-center mb-6">
            <div className="h-px bg-[#811720]/20 flex-1"></div>
            <span className="px-4 text-sm font-semibold text-[#811720] bg-[#811720]/5 flex items-center gap-2">
              <FiLock className="w-4 h-4" />
              AUTHENTIFICATION
            </span>
            <div className="h-px bg-[#811720]/20 flex-1"></div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <InputField
              label="Adresse Email"
              name="email"
              type="email"
              defaultValue={data?.email}
              register={register}
              error={errors?.email}
              className="focus:ring-2 focus:ring-[#811720] focus:border-[#811720] bg-white"
            />
            <InputField
              label="Mot de passe"
              name="mot_de_passe"
              type="password"
              defaultValue={data?.mot_de_passe}
              register={register}
              error={errors?.mot_de_passe}
              className="focus:ring-2 focus:ring-[#811720] focus:border-[#811720] bg-white"
            />
          </div>
        </div>

        {/* Section Informations Personnelles */}
        <div className="bg-gray-50 p-4 rounded-xl border border-gray-200">
          <div className="flex items-center mb-6">
            <div className="h-px bg-gray-300 flex-1"></div>
            <span className="px-4 text-sm font-semibold text-gray-600 flex items-center gap-2">
              <FiUser className="w-4 h-4" />
              INFORMATIONS PERSONNELLES
            </span>
            <div className="h-px bg-gray-300 flex-1"></div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <input type="hidden" name="id" value={data?.id} />
            <input type="hidden" name="id" value={data?.userId} />
            
            <InputField
              label="Nom et Prénom"
              name="nom"
              defaultValue={data?.nom}
              register={register}
              error={errors?.nom}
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
                <p className="mt-1 text-sm text-red-500">
                  {errors.bureau.message.toString()}
                </p>
              )}
            </div>

            <div className="space-y-2">
              <label className=" text-sm font-medium text-gray-700 flex items-center gap-2">
                <FiBriefcase className="text-gray-400" />
                Service/Département
              </label>
              <select
                className={`w-full px-4 py-3 text-gray-700 bg-white border ${
                  errors.service ? 'border-red-300' : 'border-gray-300'
                } rounded-lg focus:outline-none focus:ring-2 focus:ring-[#811720] focus:border-[#811720] transition-all shadow-sm`}
                {...register("service")}
                defaultValue={data?.service}
              >
                <option value="">Sélectionner un service</option>
                <option value="Ressources_Humaines">Ressources Humaines</option>
                <option value="Juridique_et_Conformite">Juridique & Conformité</option>
                <option value="Comptabilite">Comptabilité</option>
                <option value="Support_et_Maintenance_IT">Support IT</option>
                <option value="Securite_Informatique">Sécurité Informatique</option>
              </select>
              {errors.service?.message && (
                <p className="mt-1 text-sm text-red-500">
                  {errors.service.message.toString()}
                </p>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Actions du formulaire */}
      <div className="flex justify-end space-x-3 pt-3 mt-6 border-t border-gray-200">
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="group px-6 py-3 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-xl hover:bg-gray-50 hover:border-gray-400 transition-all duration-200 shadow-sm hover:shadow-md flex items-center gap-2"
              >
                <FiX className="w-4 h-4 group-hover:rotate-90 transition-transform duration-200" />
                Annuler
              </button>
        <button
          type="submit"
          className="px-6 py-3 text-sm font-medium text-white bg-[#811720] rounded-lg hover:bg-[#811720]/90 transition-colors shadow-md flex items-center gap-2"
        >
          {type === "create" ? (
            <>
              <FiUser className="w-4 h-4" />
              Créer le Responsable
            </>
          ) : (
            <>
              <FiBriefcase className="w-4 h-4" />
              Mettre à Jour
            </>
          )}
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

export default ResponsableForm;