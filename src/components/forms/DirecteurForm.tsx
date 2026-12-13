"use client";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import InputField from "../InputField";
import { createDirecteur, updateDirecteur } from "@/lib/actions";
import { directeurSchema, DirecteurSchema } from "@/lib/formValidationSchemas";
import { Dispatch, SetStateAction, useEffect, useState } from "react";
import { toast } from "react-toastify";
import { useFormState } from "react-dom";
import { useRouter } from "next/navigation";
import { FiUser, FiLock, FiHome, FiBriefcase, FiSave, FiX, FiKey, FiMail } from "react-icons/fi";

const DirecteurForm = ({
  type,
  data,
  setOpen,
  relatedData = { etablissements: [], bureaux: [] },
}: {
  type: "create" | "update";
  data?: any;
  setOpen: Dispatch<SetStateAction<boolean>>;
  relatedData?: {
    etablissements: Array<{ idE: string; Nom: string }>;
    bureaux: Array<{ idB: string; numero: number; idE: string }>;
  };
}) => {
  const { etablissements, bureaux: allBureaux } = relatedData;
  const [filteredBureaux, setFilteredBureaux] = useState<typeof allBureaux>([]);
 
 const [selectedEtablissement, setSelectedEtablissement] = useState(
    data?.etablissement?.idE || ''
  );

  const {
    register,
    handleSubmit,
    formState: { errors },
    watch,
  } = useForm<DirecteurSchema>({
    resolver: zodResolver(directeurSchema),
    defaultValues: {
      ...data,
      etablissement: data?.etablissement?.idE,
      //bureau: data?.bureau?.idB
    }
  });

  const [state, formAction] = useFormState(
    type === "create" ? createDirecteur : updateDirecteur, 
    { success: false, error: null }
  );
  const router = useRouter();
  const currentEtablissement = watch("etablissement");

  useEffect(() => {
    if (currentEtablissement) {
      const filtered = allBureaux.filter(
        (bureau) => bureau.idE === currentEtablissement
      );
      setFilteredBureaux(filtered);
    } else {
      setFilteredBureaux([]);
    }
  }, [currentEtablissement, allBureaux]);

  useEffect(() => {
    if (state.success) {
      toast.success(`Directeur ${type === "create" ? "créé" : "mis à jour"} avec succès !`);
      setOpen(false);
      router.refresh();
    }
  }, [state.success, type, setOpen, router]);

  return (
    <form
      className="bg-white rounded-xl shadow-lg border border-gray-200 p-8 max-w-3xl mx-auto"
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
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-[#1c3464] flex items-center gap-3">
          <div className="bg-[#841423] text-white p-2 rounded-lg">
            <FiUser className="w-5 h-5" />
          </div>
          {type === "create" ? "Nouveau Directeur" : "Modifier Directeur"}
        </h1>
        <p className="text-[#57709d] mt-2">
          {type === "create" 
            ? "Remplissez les informations pour enregistrer un nouveau directeur" 
            : "Mettez à jour les informations du directeur ci-dessous"}
        </p>
      </div>

      {/* Section Authentification */}
      <div className="mb-8 bg-[#841423]/5 p-6 rounded-xl border border-[#841423]/10">
        <h2 className="text-lg font-semibold text-[#841423] mb-6 flex items-center gap-2">
          <FiLock className="w-5 h-5" />
          Authentification
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <input type="hidden" name="id" value={data?.id} />
          <InputField
            label="Adresse Email"
            name="email"
            type="email"
            defaultValue={data?.email}
            register={register}
            error={errors?.email}
            icon={<FiMail className="text-gray-400" />}
            className="focus:ring-2 focus:ring-[#841423] focus:border-[#841423] bg-white"
          />
          <InputField
            label="Mot de passe"
            name="mot_de_passe"
            type="password"
            defaultValue={data?.mot_de_passe}
            register={register}
            error={errors?.mot_de_passe}
            icon={<FiKey className="text-gray-400" />}
            className="focus:ring-2 focus:ring-[#841423] focus:border-[#841423] bg-white"
          />
        </div>
      </div>

      {/* Section Informations Personnelles */}
      <div className="mb-8 bg-gray-50 p-6 rounded-xl border border-gray-200">
        <h2 className="text-lg font-semibold text-gray-800 mb-6 flex items-center gap-2">
          <FiUser className="w-5 h-5" />
          Informations Personnelles
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <input type="hidden" name="userid" value={data?.userId} />
          
          <InputField
            label="Nom Complet"
            name="nom"
            defaultValue={data?.nom}
            register={register}
            error={errors?.nom}
            icon={<FiUser className="text-gray-400" />}
            className="focus:ring-2 focus:ring-[#841423] focus:border-[#841423] bg-white"
          />

          <div className="space-y-2">
            <label className=" text-sm font-medium text-gray-700 flex items-center gap-2">
              <FiHome className="text-gray-400" />
              Établissement
            </label>
            <select
              className={`w-full px-4 py-3 text-gray-700 bg-white border ${
                errors.etablissement ? 'border-red-300' : 'border-gray-300'
              } rounded-lg focus:outline-none focus:ring-2 focus:ring-[#841423] focus:border-[#841423] transition-all shadow-sm`}
              {...register("etablissement")}
              onChange={(e) => setSelectedEtablissement(e.target.value)}
            >
              <option value="">Sélectionner un établissement</option>
              {etablissements.map((etab) => (
                <option key={etab.idE} value={etab.idE}>
                  {etab.Nom}
                </option>
              ))}
            </select>
            {errors.etablissement?.message && (
              <p className="mt-1 text-sm text-red-500 flex items-center gap-1">
                {errors.etablissement.message.toString()}
              </p>
            )}
          </div>

          {selectedEtablissement && (
            <div className="space-y-2">
              <label className=" text-sm font-medium text-gray-700 flex items-center gap-2">
                <FiBriefcase className="text-gray-400" />
                Bureau
              </label>
              <select
                className={`w-full px-4 py-3 text-gray-700 bg-white border ${
                  errors.bureau ? 'border-red-300' : 'border-gray-300'
                } rounded-lg focus:outline-none focus:ring-2 focus:ring-[#841423] focus:border-[#841423] transition-all shadow-sm`}
                {...register("bureau")}
              >
                <option value="">Sélectionner un bureau</option>
                {filteredBureaux.map((bureau) => (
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
          )}
        </div>
      </div>

      {/* Actions du formulaire */}
      <div className="flex justify-end space-x-4 pt-6 mt-8 border-t border-gray-200">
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
          className="px-6 py-3 text-sm font-medium text-white bg-[#841423] rounded-lg hover:bg-[#841423]/90 transition-colors shadow-md flex items-center gap-2"
        >
          <FiSave className="w-4 h-4" />
          {type === "create" ? "Créer Directeur" : "Mettre à Jour"}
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

export default DirecteurForm;