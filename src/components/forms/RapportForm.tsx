"use client";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import InputField from "../InputField";
import { Dispatch, SetStateAction, useEffect, useState } from "react";
import { useFormState } from "react-dom";
import { useRouter } from "next/navigation";
import { toast } from "react-toastify";
import { rapportSchema, RapportSchema } from "@/lib/formValidationSchemas";
import { createRapport, updateRapport } from "@/lib/actions";
import { useUser } from "@clerk/nextjs";
import { useEdgeStore } from "@/lib/edgestore";
import { FileText, Calendar, Upload, AlertCircle, CheckCircle, X } from "lucide-react";

const RapportForm = ({
  type,
  data,
  setOpen,
  relatedData = { interventions: [] },
}: {
  type: "create" | "update";
  data?: any;
  setOpen: Dispatch<SetStateAction<boolean>>;
  relatedData?: {
    interventions: Array<{ idInterv: string; Titre: string }>;
  };
}) => {
  const { interventions } = relatedData;
  const { user } = useUser();
  const { edgestore } = useEdgeStore();
  const [file, setFile] = useState<File | null>(null);
  const [isUploading, setIsUploading] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
    setValue,
    watch,
    trigger,
  } = useForm<RapportSchema>({
    resolver: zodResolver(rapportSchema),
    defaultValues: {
      ...data,
      date: data?.date?.split('T')[0],
      etablissement: data?.etablissement?.idE,
      technicien: data?.technicien?.userId,
      intervention: data?.intervention?.idInterv,
      fileUrl: data?.fileUrl || '',
      fileName: data?.fileName || '',
    },
    mode: 'onChange',
  });

  const fileUrl = watch('fileUrl');
  const fileName = watch('fileName');

  const [state, formAction] = useFormState(
    type === "create" ? createRapport : updateRapport,
    { success: false, error: null }
  );
  const router = useRouter();

  useEffect(() => {
    if (state.success) {
      toast.success(`Rapport ${type === "create" ? "créé" : "mis à jour"} avec succès !`);
      setOpen(false);
      router.refresh();
    }
    if (state.error) {
      toast.error(state.error);
    }
  }, [state, type, setOpen, router]);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const selectedFile = e.target.files[0];
      setFile(selectedFile);
      setValue('fileName', selectedFile.name);
      setValue('fileUrl', 'uploading...');
      await trigger(['fileUrl', 'fileName']);
    }
  };

  const onSubmit = async (formData: RapportSchema) => {
    if (!user) return;

    try {
      setIsUploading(true);
      
      let fileUrl = formData.fileUrl;
      if (file) {
        try {
          const res = await edgestore.myFiles.upload({
            file,
            options: { temporary: false },
            onProgressChange: (progress) => console.log('Progression du téléchargement:', progress),
          });
          fileUrl = res.url;
          setValue('fileUrl', fileUrl);
        } catch (uploadError) {
          console.error('Erreur de téléchargement:', uploadError);
          toast.error("Échec du téléchargement. Veuillez réessayer.");
          setIsUploading(false);
          return;
        }
      }

      if (!fileUrl) {
        toast.error("Veuillez sélectionner un fichier");
        setIsUploading(false);
        return;
      }

      const submitData = new FormData();
      Object.entries({
        ...formData,
        fileUrl: fileUrl,
        fileName: file?.name || formData.fileName,
        technicien: user.id,
      }).forEach(([key, value]) => {
        if (value !== undefined && value !== null) {
          submitData.append(key, value.toString());
        }
      });

      formAction(submitData);
    } catch (error) {
      toast.error("Échec du téléchargement du fichier");
      console.error(error);
      setIsUploading(false);
    }
  };

  return (
    <form
      className="bg-white rounded-xl shadow-sm border border-gray-100 p-4 max-w-3xl mx-auto"
      onSubmit={handleSubmit(onSubmit)}
    >
      {/* En-tête du formulaire */}
      <div className="mb-6 flex items-start gap-3">
        <FileText className="w-6 h-6 text-[#841423] mt-1" />
        <div>
          <h1 className="text-2xl font-semibold text-gray-800">
            {type === "create" ? "Créer un nouveau rapport" : "Modifier le rapport"}
          </h1>
          <p className="text-gray-500 mt-1">
            {type === "create" 
              ? "Remplissez les détails pour créer un nouveau rapport" 
              : "Mettez à jour les informations du rapport ci-dessous"}
          </p>
        </div>
      </div>

      {/* Section Informations de base */}
      <div className="mb-6">
        <div className="flex items-center mb-3">
          <div className="h-px bg-gray-200 flex-1"></div>
          <span className="px-3 text-sm font-medium text-gray-500 bg-white flex items-center gap-2">
            <FileText className="w-4 h-4" />
            Informations du rapport
          </span>
          <div className="h-px bg-gray-200 flex-1"></div>
        </div>

        <div className="grid grid-cols-1 gap-4">
          <input type="hidden" {...register("idRap")} value={data?.idRap} />
          <input type="hidden" {...register("technicien")} value={user?.id} />
          <input type="hidden" {...register("etablissement")} value={data?.idE} />
          <input type="hidden" {...register("fileUrl")} />

          <InputField
            label="Titre"
            name="Titre"
            register={register}
            error={errors?.Titre}
            className="focus:ring-2 focus:ring-[#841423] focus:border-[#841423]"
          />

          <InputField
            label="Date du rapport"
            name="date"
            type="date"
            register={register}
            error={errors?.date}
            className="focus:ring-2 focus:ring-[#841423] focus:border-[#841423]"
          />

          <div className="space-y-2">
            <label className=" text-sm font-medium text-gray-700 flex items-center gap-2">
              Intervention associée
            </label>
            <select
              className={`w-full px-4 py-2.5 text-gray-700 bg-white border ${
                errors.intervention ? 'border-red-300' : 'border-gray-300'
              } rounded-lg focus:outline-none focus:ring-2 focus:ring-[#841423] focus:border-[#841423] transition-all`}
              {...register("intervention")}
              defaultValue={data?.intervention?.idInterv}
            >
              {interventions.map((interv) => (
                <option key={interv.idInterv} value={interv.idInterv}>
                  {interv.Titre}
                </option>
              ))}
            </select>
            {errors.intervention?.message && (
              <p className="mt-1 text-sm text-red-500 flex items-center gap-1">
                <AlertCircle className="w-4 h-4" />
                {errors.intervention.message.toString()}
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Section Pièce jointe */}
      <div className="mb-6">
        <div className="flex items-center mb-3">
          <div className="h-px bg-gray-200 flex-1"></div>
          <span className="px-3 text-sm font-medium text-gray-500 bg-white flex items-center gap-2">
            <Upload className="w-4 h-4" />
            Document joint
          </span>
          <div className="h-px bg-gray-200 flex-1"></div>
        </div>

        <div className="space-y-3">
          <div className="space-y-2">
            <label className=" text-sm font-medium text-gray-700 flex items-center gap-2">
              <FileText className="w-4 h-4" />
              Fichier du rapport {type === 'create' && '*'}
            </label>
            
            {fileUrl ? (
              <div className="flex items-center gap-2 p-3 bg-gray-50 rounded-lg border border-gray-200">
                <FileText className="w-4 h-4 text-blue-500" />
                <span className="text-sm text-gray-700">
                  {file?.name || fileName}
                </span>
              </div>
            ) : (
              <p className="text-sm text-gray-500 flex items-center gap-2">
                <X className="w-4 h-4" />
                {type === 'update' ? 'Aucun fichier téléchargé' : 'Veuillez télécharger un fichier de rapport'}
              </p>
            )}
            
            <div className="mt-2">
              <label className="inline-flex items-center px-3 py-2.5 border border-gray-300 rounded-lg bg-white text-sm font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[#841423] cursor-pointer">
                <Upload className="w-4 h-4 mr-2" />
                Choisir un fichier
                <input
                  type="file"
                  id="file"
                  onChange={handleFileChange}
                  className="sr-only"
                  accept=".pdf,.doc,.docx,.xls,.xlsx"
                  required={type === 'create' && !fileUrl}
                />
              </label>
            </div>
            {errors?.fileUrl && (
              <p className="mt-1 text-sm text-red-500 flex items-center gap-1">
                <AlertCircle className="w-4 h-4" />
                {errors.fileUrl.message}
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Actions du formulaire */}
      <div className="flex justify-end space-x-3 pt-2 border-t border-gray-100">
        <button
          type="button"
          onClick={() => setOpen(false)}
          className="px-3 py-2.5 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors flex items-center gap-2"
        >
          <X className="w-4 h-4" />
          Annuler
        </button>
        <button
          type="submit"
          className="px-3 py-2.5 text-sm font-medium text-white bg-[#841423e0] rounded-lg hover:bg-[#841423] transition-colors shadow-md disabled:opacity-70 flex items-center gap-2"
          disabled={isUploading}
        >
          {isUploading ? (
            <>
              <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              En cours...
            </>
          ) : (
            <>
              <CheckCircle className="w-4 h-4" />
              {type === "create" ? "Ajouter" : "Mettre à jour"}
            </>
          )}
        </button>
      </div>

      {state.error && (
        <div className="mt-4 p-3 bg-red-50 text-red-600 rounded-lg text-sm flex items-center gap-2">
          <AlertCircle className="w-5 h-5" />
          {state.error}
        </div>
      )}
    </form>
  );
};

export default RapportForm;