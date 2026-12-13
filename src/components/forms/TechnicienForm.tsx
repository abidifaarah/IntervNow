"use client";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { Dispatch, SetStateAction, useEffect } from "react";
import { technicienSchema, TechnicienSchema } from "@/lib/formValidationSchemas";
import { useFormState } from "react-dom";
import { createTechnicien, updateTechnicien } from "@/lib/actions";
import { useRouter } from "next/navigation";
import { toast } from "react-toastify";
import { FiUser, FiLock, FiBriefcase, FiMapPin, FiMail, FiKey, FiSettings, FiSave, FiX } from "react-icons/fi";
import InputField from "../InputField";

const TechnicienForm = ({
  type,
  data,
  setOpen,
  relatedData = { etablissement: [], bureaux: [] },
}: {
  type: "create" | "update";
  data?: any;
  setOpen: Dispatch<SetStateAction<boolean>>;
  relatedData?: {
    etablissement: Array<{ idE: string; Nom: string }>;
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
  } = useForm<TechnicienSchema>({
    resolver: zodResolver(technicienSchema),
    defaultValues: {
      ...data,
      etablissement: relatedData.etablissement,
      bureau: data?.bureau?.idB,
    },
  });

  const [state, formAction] = useFormState(
    type === "create" ? createTechnicien : updateTechnicien,
    { success: false, error: null }
  );
  const router = useRouter();

  useEffect(() => {
    if (state.success) {
      toast(`Technicien ${type === "create" ? "créé" : "mis à jour"} avec succès !`);
      setOpen(false);
      router.refresh();
    }
  }, [state.success, type, setOpen, router]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100 p-4 flex items-center justify-center">
      <div className="w-full max-w-4xl">
        <form
          className="bg-white/95 backdrop-blur-sm rounded-2xl shadow-2xl border border-white/20 overflow-hidden transform transition-all duration-300 hover:shadow-3xl"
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
          {/* En-tête du formulaire avec gradient */}
          <div className="relative bg-gradient-to-r from-blue-600 via-blue-700 to-indigo-600 px-2 py-2 text-white overflow-hidden">
            <div className="absolute inset-0 bg-black/10"></div>
            <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -translate-y-16 translate-x-16"></div>
            <div className="absolute bottom-0 left-0 w-24 h-24 bg-white/5 rounded-full translate-y-12 -translate-x-12"></div>
            
            <div className="relative z-8">
              <div className="flex items-center justify-center gap-3 mb-3">
                <div className="p-3 bg-white/20 rounded-xl backdrop-blur-sm">
                  <FiSettings className="text-2xl animate-pulse" />
                </div>
                <h1 className="text-3xl font-bold tracking-tight">
                  {type === "create" ? "Nouveau Technicien" : "Modifier Technicien"}
                </h1>
              </div>
              <p className="text-blue-100 text-center max-w-2xl mx-auto leading-relaxed">
                {type === "create"
                  ? "Créez un nouveau profil technicien avec toutes les informations nécessaires pour une gestion optimale"
                  : "Mettez à jour les informations du technicien pour maintenir un système à jour"}
              </p>
            </div>
          </div>

          <div className="p-4 space-y-4">
            {/* Section Authentification */}
            <div className="group">
              <div className="relative bg-gradient-to-r from-blue-50 to-indigo-50 p-4 rounded-2xl border border-blue-200/50 transition-all duration-300 hover:shadow-lg hover:border-blue-300/70">
                <div className="absolute inset-0 bg-gradient-to-r from-blue-500/5 to-indigo-500/5 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                
                <div className="relative z-10">
                  <div className="flex items-center justify-center mb-6">
                    <div className="flex items-center gap-3 px-4 py-2 bg-white rounded-full shadow-sm border border-blue-200">
                      <div className="p-2 bg-blue-100 rounded-full">
                        <FiLock className="w-4 h-4 text-blue-600" />
                      </div>
                      <span className="text-sm font-semibold text-blue-700 tracking-wide">
                        AUTHENTIFICATION
                      </span>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-2">
                        <FiMail className="text-blue-500" />
                        Adresse Email
                      </label>
                      <InputField
                        name="email"
                        type="email"
                        defaultValue={data?.email}
                        register={register}
                        error={errors?.email}
                        className="w-full px-4 py-3 bg-white border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 shadow-sm hover:shadow-md"
                      />
                    </div>
                   
                    <div className="space-y-2">
                      <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-2">
                        <FiKey className="text-blue-500" />
                        Mot de passe
                      </label>
                      <InputField
                        name="mot_de_passe"
                        type="password"
                        defaultValue={data?.mot_de_passe}
                        register={register}
                        error={errors?.mot_de_passe}
                        className="w-full px-4 py-3 bg-white border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 shadow-sm hover:shadow-md"
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Section Informations Personnelles */}
            <div className="group">
              <div className="relative bg-gradient-to-r from-gray-50 to-slate-50 p-4 rounded-2xl border border-gray-200/50 transition-all duration-300 hover:shadow-lg hover:border-gray-300/70">
                <div className="absolute inset-0 bg-gradient-to-r from-gray-500/5 to-slate-500/5 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                
                <div className="relative z-10">
                  <div className="flex items-center justify-center mb-6">
                    <div className="flex items-center gap-3 px-4 py-2 bg-white rounded-full shadow-sm border border-gray-200">
                      <div className="p-2 bg-gray-100 rounded-full">
                        <FiUser className="w-4 h-4 text-gray-600" />
                      </div>
                      <span className="text-sm font-semibold text-gray-700 tracking-wide">
                        INFORMATIONS PERSONNELLES
                      </span>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <input type="hidden" name="userId" value={data?.userId} />
                    <input type="hidden" name="id" value={data?.id} />
                    <input type="hidden" name="etablissement" value={data?.idE} />
                    
                    <div className="space-y-2">
                      <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-2">
                        <FiUser className="text-gray-500" />
                        Nom et prénom
                      </label>
                      <InputField
                        name="nom"
                        defaultValue={data?.nom}
                        register={register}
                        error={errors?.nom}
                        className="w-full px-4 py-3 bg-white border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 shadow-sm hover:shadow-md"
                      />
                    </div>

                    <div className="space-y-2">
                      <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-2">
                        <FiMapPin className="text-gray-500" />
                        Bureau
                      </label>
                      <div className="relative">
                        <select
                          className={`w-full px-4 py-3 text-gray-700 bg-white border ${
                            errors.bureau ? 'border-red-300 focus:ring-red-500' : 'border-gray-200 focus:ring-blue-500'
                          } rounded-xl focus:outline-none focus:ring-2 focus:border-transparent transition-all duration-200 shadow-sm hover:shadow-md appearance-none cursor-pointer`}
                          {...register("bureau")}
                        >
                          <option value="">Sélectionner un bureau</option>
                          {allBureaux.map((bureau) => (
                            <option key={bureau.idB} value={bureau.idB}>
                              Bureau {bureau.numero}
                            </option>
                          ))}
                        </select>
                        <div className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none">
                          <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" />
                          </svg>
                        </div>
                      </div>
                      {errors.bureau?.message && (
                        <p className="mt-1 text-sm text-red-500 flex items-center gap-1">
                          <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                            <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                          </svg>
                          {errors.bureau.message.toString()}
                        </p>
                      )}
                    </div>

                    <div className="md:col-span-2 space-y-2">
                      <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-2">
                        <FiBriefcase className="text-gray-500" />
                        Spécialité
                      </label>
                      <div className="relative">
                        <select
                          className={`w-full px-4 py-3 text-gray-700 bg-white border ${
                            errors.specialite ? 'border-red-300 focus:ring-red-500' : 'border-gray-200 focus:ring-blue-500'
                          } rounded-xl focus:outline-none focus:ring-2 focus:border-transparent transition-all duration-200 shadow-sm hover:shadow-md appearance-none cursor-pointer`}
                          {...register("specialite")}
                          defaultValue={data?.specialite}
                        >
                          <option value="">Sélectionner une spécialité</option>
                          <option value="Reseaux_et_telecommunications">🌐 Réseaux & Télécommunications</option>
                          <option value="Support_et_assistance_informatique">🛠️ Support Informatique</option>
                          <option value="Systemes_et_serveurs">🖥️ Systèmes & Serveurs</option>
                          <option value="Securite_informatique">🔒 Sécurité Informatique</option>
                        </select>
                        <div className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none">
                          <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" />
                          </svg>
                        </div>
                      </div>
                      {errors.specialite?.message && (
                        <p className="mt-1 text-sm text-red-500 flex items-center gap-1">
                          <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                            <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                          </svg>
                          {errors.specialite.message.toString()}
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Actions du formulaire */}
          <div className="bg-gray-50/50 px-8 py-6 border-t border-gray-200/50">
            <div className="flex justify-end space-x-4">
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
                className="group px-6 py-3 text-sm font-medium text-white bg-gradient-to-r from-blue-600 to-indigo-600 rounded-xl hover:from-blue-700 hover:to-indigo-700 transition-all duration-200 shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 flex items-center gap-2"
              >
                {type === "create" ? (
                  <>
                    <FiUser className="w-4 h-4 group-hover:scale-110 transition-transform duration-200" />
                    Créer le Technicien
                  </>
                ) : (
                  <>
                    <FiSave className="w-4 h-4 group-hover:scale-110 transition-transform duration-200" />
                    Mettre à Jour
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Message d'erreur amélioré */}
          {state.error && (
            <div className="mx-8 mb-8 p-4 bg-gradient-to-r from-red-50 to-pink-50 text-red-700 rounded-xl text-sm border border-red-200/50 shadow-sm animate-pulse">
              <div className="flex items-center gap-2">
                <svg className="w-5 h-5 text-red-500" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                </svg>
                <span className="font-medium">Erreur:</span>
                {state.error}
              </div>
            </div>
          )}
        </form>
      </div>
    </div>
  );
};

export default TechnicienForm;