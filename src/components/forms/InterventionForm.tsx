"use client";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import InputField from "../InputField";
import { Dispatch, SetStateAction, useEffect, useState } from "react";
import { useFormState } from "react-dom";
import { useRouter } from "next/navigation";
import { toast } from "react-toastify";
import { interventionSchema, InterventionSchema } from "@/lib/formValidationSchemas";
import { createIntervention, checkTechnicianAvailability } from "@/lib/actions";
import { useUser } from "@clerk/nextjs";
import { AlertCircle, Calendar, CheckCircle2, Clock, FileText, User, XCircle, AlertTriangle } from "lucide-react";

interface InterventionFormProps {
  type: "create" | "update";
  data?: any;
  setOpen: Dispatch<SetStateAction<boolean>>;
  relatedData?: {
    reclamations?: Array<{ idRec: string; Titre: string; DateR: Date; interventions?: Array<{ idInterv: string }> }>;
    techniciens?: Array<{
      id: string;
      userId: string;
      nom: string;
      specialite: string;
    }>;
  };
}

export default function InterventionForm({
  type = "create",
  data,
  setOpen,
  relatedData = { reclamations: [], techniciens: [] },
}: InterventionFormProps) {
  const { reclamations = [], techniciens = [] } = relatedData || {};
  const { isLoaded } = useUser();
  const router = useRouter();
  const [isCheckingAvailability, setIsCheckingAvailability] = useState(false);
  const [availabilityStatus, setAvailabilityStatus] = useState<{
    available: boolean;
    message: string;
  } | null>(null);
  const [isPastDate, setIsPastDate] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    watch,
    setValue,
    trigger,
  } = useForm<InterventionSchema>({
    resolver: zodResolver(interventionSchema),
    defaultValues: {
      ...data,
      dateInt: data?.dateInt?.split('T')[0] || '',
      reclamation: data?.reclamation?.idRec || '',
      technicien: data?.technicien?.userId || '',
      etat: 'En_attente',
    }
  });

  const [state, formAction] = useFormState(createIntervention, {
    success: false,
    error: null,
  });

  // Track selected values
  const watchedDateInt = watch("dateInt");
  const selectedTechnicienId = watch("technicien");
  const selectedReclamationId = watch("reclamation");
  const selectedTechnicien = techniciens.find(tech => tech.userId === selectedTechnicienId);
  const selectedReclamation = reclamations.find(rec => rec.idRec === selectedReclamationId);

  // Helper function to check if date is in the past
  const checkIfPastDate = (dateString: string) => {
    if (!dateString) return false;
    
    const selectedDate = new Date(dateString);
    const today = new Date();
    
    // Set both dates to midnight for accurate day comparison
    selectedDate.setHours(0, 0, 0, 0);
    today.setHours(0, 0, 0, 0);
    
    return selectedDate < today;
  };

  // Get today's date in YYYY-MM-DD format for min attribute
  const getTodayString = () => {
    const today = new Date();
    // Adjust for local timezone
    const offset = today.getTimezoneOffset();
    today.setMinutes(today.getMinutes() - offset);
    return today.toISOString().split('T')[0];
  };

  // Check date when component loads and when date changes
  useEffect(() => {
    if (watchedDateInt) {
      const isPast = checkIfPastDate(watchedDateInt);
      setIsPastDate(isPast);
      if (isPast) {
        toast.warning("Vous ne pouvez pas planifier une intervention dans le passé");
      }
    }
  }, [watchedDateInt]);

  useEffect(() => {
    if (state.success) {
      toast.success(`Intervention ${type === "create" ? "créée" : "mise à jour"} avec succès!`);
      setOpen(false);
      router.refresh();
    }
    if (state.error) {
      toast.error(state.error);
    }
  }, [state, type, setOpen, router]);
  
  useEffect(() => {
    const checkAvailability = async () => {
      if (selectedTechnicienId && watchedDateInt && !isPastDate) {
        setIsCheckingAvailability(true);
        try {
          const availability = await checkTechnicianAvailability(
            selectedTechnicienId,
            watchedDateInt,
            data?.idInterv
          );
          
          setAvailabilityStatus({
            available: availability.available,
            message: availability.available 
              ? `Technicien disponible (${availability.count}/3 interventions ce jour)`
              : `Technicien indisponible (${availability.count}/3 interventions ce jour)`
          });
        } catch (error) {
          setAvailabilityStatus({
            available: false,
            message: "Erreur de vérification"
          });
        } finally {
          setIsCheckingAvailability(false);
        }
      } else {
        setAvailabilityStatus(null);
      }
    };
  
    const debounceTimer = setTimeout(checkAvailability, 500);
    return () => clearTimeout(debounceTimer);
  }, [selectedTechnicienId, watchedDateInt, data?.idInterv, isPastDate]);

  const handleDateChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const date = e.target.value;
    setValue("dateInt", date, { shouldValidate: true });
  };

  if (!isLoaded) return <div className="flex justify-center items-center h-64">
    <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-slate-600"></div>
  </div>

  const onSubmit = async (formData: InterventionSchema) => {
    // Double-check date validity
    if (checkIfPastDate(formData.dateInt)) {
      toast.error("Impossible de planifier une intervention dans le passé");
      return;
    }

    // Check if reclamation already has an intervention (for create case)
    if (type === "create") {
      const selectedRec = reclamations.find(rec => rec.idRec === formData.reclamation);
      if (selectedRec?.interventions && selectedRec.interventions.length > 0) {
        toast.warning("Cette réclamation a déjà une intervention planifiée");
        return;
      }
    }

    // Check technician availability
    if (selectedTechnicienId && watchedDateInt) {
      const availability = await checkTechnicianAvailability(
        selectedTechnicienId,
        watchedDateInt,
        data?.idInterv
      );
      
      if (!availability.available) {
        toast.warning(`Ce technicien a déjà ${availability.count} interventions prévues ce jour (maximum 3)`);
        return;
      }
    }
    
    const submissionData = new FormData();
    Object.entries(formData).forEach(([key, value]) => {
      if (value !== undefined && value !== null) {
        submissionData.append(key, value.toString());
      }
    });
    formAction(submissionData);
  };

  return (
    <div className="bg-white rounded-lg shadow-md border border-slate-200 overflow-hidden">
      <div className="bg-slate-800 p-6 text-white">
        <h1 className="text-2xl font-semibold">
          {type === "create" ? "🛠 Planifier une Intervention" : "✏️ Modifier l'Intervention"}
        </h1>
        <p className="text-slate-300 mt-1">
          {type === "create"
            ? "Remplissez les détails pour planifier une nouvelle intervention"
            : "Mettez à jour les détails de l'intervention"}
        </p>
      </div>

      <div className="flex flex-col lg:flex-row gap-6 p-6">
        {/* Form Section */}
        <form onSubmit={handleSubmit(onSubmit)} className="w-full lg:w-2/3 space-y-6 pr-0 lg:pr-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="md:col-span-2">
              <h2 className="text-lg font-medium text-slate-700 mb-2 border-b pb-2">
                Informations de base
              </h2>
            </div>
            
            <InputField
              label="Titre *"
              name="Titre"
              register={register}
              error={errors.Titre}
              className="focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 border-slate-300"
            />
            
            <div className="space-y-2">
              <label className="block text-sm font-medium text-slate-700">Date d'intervention *</label>
              <div className="relative">
                <input
                  type="date"
                  {...register("dateInt", {
                    onChange: handleDateChange,
                    validate: {
                      notPast: value => !checkIfPastDate(value) || "La date ne peut pas être dans le passé"
                    }
                  })}
                  min={getTodayString()}
                  className={`w-full px-4 py-2.5 text-slate-700 bg-white border ${
                    errors.dateInt || isPastDate ? 'border-red-300' : 'border-slate-300'
                  } rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition-all`}
                />
                <Calendar className="absolute right-3 top-3 w-5 h-5 text-slate-400" />
              </div>
              {errors.dateInt && (
                <p className="mt-1 text-sm text-red-500 flex items-center gap-1">
                  <AlertCircle className="w-4 h-4" />
                  {errors.dateInt.message}
                </p>
              )}
              {isPastDate && (
                <div className="mt-2 p-3 bg-red-50 text-red-700 rounded-md text-sm border border-red-200 flex items-start gap-2">
                  <AlertTriangle className="w-4 h-4 mt-0.5 flex-shrink-0" />
                  <div>
                    <p className="font-medium">Date invalide</p>
                    <p>Vous ne pouvez pas planifier une intervention dans le passé. Veuillez sélectionner une date à partir d'aujourd'hui.</p>
                  </div>
                </div>
              )}
            </div>

            <div className="space-y-2">
              <label className="block text-sm font-medium text-slate-700">Technicien *</label>
              <select
                className={`w-full px-4 py-2.5 text-slate-700 bg-white border ${
                  errors.technicien ? 'border-red-300' : 'border-slate-300'
                } rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition-all`}
                {...register("technicien")}
              >
                <option value="">Sélectionner un technicien</option>
                {techniciens.map((tech) => (
                  <option key={tech.id} value={tech.userId}>
                    {tech.nom} ({tech.specialite})
                  </option>
                ))}
              </select>
              {errors.technicien && (
                <p className="mt-1 text-sm text-red-500 flex items-center gap-1">
                  <AlertCircle className="w-4 h-4" />
                  {errors.technicien.message}
                </p>
              )}
            </div>
              
            <div className="space-y-2">
              <label className="block text-sm font-medium text-slate-700">Réclamation *</label>
              <select
                className={`w-full px-4 py-2.5 text-slate-700 bg-white border ${
                  errors.reclamation ? 'border-red-300' : 'border-slate-300'
                } rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition-all`}
                {...register("reclamation")}
              >
                <option value="">Sélectionner une réclamation</option>
                {reclamations
                  .filter(rec => {
                    if (type === "update" && data?.reclamation?.idRec === rec.idRec) {
                      return true;
                    }
                    return !rec.interventions || rec.interventions.length === 0;
                  })
                  .map((rec) => (
                    <option key={rec.idRec} value={rec.idRec}>
                      {rec.Titre}
                    </option>
                  ))}
              </select>
              {errors.reclamation && (
                <p className="mt-1 text-sm text-red-500 flex items-center gap-1">
                  <AlertCircle className="w-4 h-4" />
                  {errors.reclamation.message}
                </p>
              )}
            </div>

            <div className="md:col-span-2 space-y-2">
              <InputField
                label="Description"
                name="description"
                register={register}
                error={errors.description}
                isTextArea
                rows={4}
                className="focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 border-slate-300"
              />
            </div>

            <input type="hidden" {...register("etat")} />
            <input type="hidden" {...register("idInterv")} />
            <input type="hidden" {...register("etablissement")} />
          </div>

          <div className="flex justify-end space-x-4 pt-6 border-t border-slate-200">
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="px-6 py-2.5 text-sm font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors"
            >
              Annuler
            </button>
            <button
              type="submit"
              disabled={isSubmitting || isPastDate || (availabilityStatus && !availabilityStatus.available)}
              className={`px-6 py-2.5 text-sm font-medium text-white rounded-lg transition-colors ${
                isSubmitting
                  ? 'bg-slate-400 cursor-not-allowed' 
                  : isPastDate
                    ? 'bg-red-500 hover:bg-red-600'
                    : availabilityStatus && !availabilityStatus.available
                      ? 'bg-amber-600 hover:bg-amber-700'
                      : 'bg-emerald-600 hover:bg-emerald-700'
              }`}
            >
              {isSubmitting ? (
                <span className="flex items-center justify-center gap-2">
                  <svg className="animate-spin h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  En cours...
                </span>
              ) : isPastDate ? 'Date invalide' : type === 'create' ? 'Planifier' : 'Mettre à jour'}
            </button>
          </div>
      
          {state.error && (
            <div className="mt-4 p-3 bg-red-50 text-red-600 rounded-lg text-sm border border-red-200">
              {state.error}
            </div>
          )}
        </form>

        {/* Planning Sidebar */}
        <div className="w-full lg:w-1/3 bg-slate-50 p-6 rounded-lg border border-slate-200">
          <h2 className="text-lg font-medium text-slate-700 mb-6 flex items-center gap-2">
            <Calendar className="w-5 h-5 text-emerald-600" /> Vue Planning
          </h2>
        
          {selectedReclamation && (
            <div className="mb-6">
              <h3 className="font-medium text-slate-700 mb-3 flex items-center gap-2">
                <FileText className="w-4 h-4 text-slate-500" /> Réclamation liée
              </h3>
              <div className="bg-white p-4 rounded-md shadow-sm border border-slate-200">
                <p className="font-medium text-slate-800">{selectedReclamation.Titre}</p>
                <div className="flex items-center gap-2 mt-2 text-sm text-slate-600">
                  <Clock className="w-4 h-4 text-slate-400" />
                  <span>Créée: {new Date(selectedReclamation.DateR).toLocaleDateString('fr-FR')}</span>
                </div>
              </div>
            </div>
          )}

          {selectedTechnicien && (
            <div className="mb-6">
              <h3 className="font-medium text-slate-700 mb-3 flex items-center gap-2">
                <User className="w-4 h-4 text-slate-500" /> Technicien assigné
              </h3>
              <div className="bg-white p-4 rounded-md shadow-sm border border-slate-200">
                <p className="font-medium text-slate-800">{selectedTechnicien.nom}</p>
                <p className="text-sm text-slate-600 mt-1">Spécialité: {selectedTechnicien.specialite}</p>
              
                {availabilityStatus && watchedDateInt && !isPastDate && (
                  <div className={`mt-4 p-3 rounded-md text-sm flex items-start gap-3 ${
                    availabilityStatus.available 
                      ? 'bg-emerald-50 text-emerald-800 border border-emerald-200' 
                      : 'bg-amber-50 text-amber-800 border border-amber-200'
                  }`}>
                    {availabilityStatus.available ? (
                      <CheckCircle2 className="w-5 h-5 mt-0.5 flex-shrink-0 text-emerald-500" />
                    ) : (
                      <XCircle className="w-5 h-5 mt-0.5 flex-shrink-0 text-amber-500" />
                    )}
                    <div>
                      <p className="font-medium">
                        {availabilityStatus.available ? 'Disponible' : 'Indisponible'}
                      </p>
                      <p className="mt-1 text-sm">{availabilityStatus.message}</p>
                      {isCheckingAvailability && (
                        <p className="text-xs mt-2 flex items-center gap-1 text-slate-500">
                          <svg className="animate-spin h-3 w-3 text-slate-500" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                          </svg>
                          Vérification...
                        </p>
                      )}
                    </div>
                  </div>
                )}
                
                {isPastDate && watchedDateInt && (
                  <div className="mt-4 p-3 rounded-md text-sm flex items-start gap-3 bg-red-50 text-red-800 border border-red-200">
                    <AlertTriangle className="w-5 h-5 mt-0.5 flex-shrink-0 text-red-500" />
                    <div>
                      <p className="font-medium">Date invalide</p>
                      <p className="mt-1 text-sm">La date sélectionnée est dans le passé</p>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          <div>
            <h3 className="font-medium text-slate-700 mb-3 flex items-center gap-2">
              <Clock className="w-4 h-4 text-slate-500" /> Délais
            </h3>
            <div className="bg-white p-4 rounded-md shadow-sm border border-slate-200">
              {watchedDateInt && !isPastDate ? (
                <>
                  <div className="flex justify-between text-sm mb-3">
                    <span className="text-slate-600">Date prévue:</span>
                    <span className="font-medium text-slate-800">
                      {new Date(watchedDateInt).toLocaleDateString('fr-FR')}
                    </span>
                  </div>
                  {selectedReclamation && (
                    <div className="flex justify-between text-sm">
                      <span className="text-slate-600">Délai depuis réclamation:</span>
                      <span className="font-medium text-slate-800">
                        {Math.floor((new Date(watchedDateInt).getTime() - new Date(selectedReclamation.DateR).getTime()) / (1000 * 60 * 60 * 24))} jours
                      </span>
                    </div>
                  )}
                </>
              ) : isPastDate ? (
                <div className="flex items-center gap-2 text-sm text-red-600">
                  <AlertTriangle className="w-4 h-4" />
                  <span>Date invalide sélectionnée</span>
                </div>
              ) : (
                <p className="text-sm text-slate-600">Sélectionnez une date pour voir les délais</p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}