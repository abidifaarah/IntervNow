"use client";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import InputField from "../InputField";
import { Dispatch, SetStateAction, useEffect } from "react";
import { bureauSchema, BureauSchema } from "@/lib/formValidationSchemas";
import { useFormState } from "react-dom";
import { useRouter } from "next/navigation";
import { toast } from "react-toastify";
import { createBureau, updateBureau } from "@/lib/actions";

const BureauForm = ({
  type,
  data,
  setOpen,
  relatedData = { etablissements: [] },
}: {
  type: "create" | "update";
  data?: any;
  setOpen: Dispatch<SetStateAction<boolean>>;
  relatedData?: {
    etablissements: Array<{ idE: string; Nom: string }>;
  };
}) => {
  const { etablissements } = relatedData;
  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<BureauSchema>({
    resolver: zodResolver(bureauSchema),
    defaultValues: {
      idB: data?.idB,
      numero: data?.numero,
      type: data?.type,
    }
  });

  const [state, formAction] = useFormState(
    type === "create" ? createBureau : updateBureau,
    { success: false, error: null }
  );

  const router = useRouter();

  useEffect(() => {
    if (state.success) {
      toast.success(`Bureau ${type === "create" ? "créé" : "mis à jour"} avec succès !`);
      setOpen(false);
      router.refresh();
    }
  }, [state.success, type, setOpen, router]);

  return (
    <form
      className="bg-white rounded-lg shadow-md border border-gray-200 p-8 max-w-3xl mx-auto"
      onSubmit={handleSubmit((formData) => {
        const submitData = new FormData();
        Object.entries(formData).forEach(([key, value]) => {
          if (value !== undefined && value !== null) {
            submitData.append(key, value.toString());
          }
        });
        formAction(submitData);
      })}
    >
      {/* En-tête du formulaire */}
      <div className="mb-8">
        <h1 className="text-2xl font-semibold text-gray-800 tracking-tight">
          {type === "create" ? "Ajouter un nouveau bureau" : "Modifier le bureau"}
        </h1>
        <p className="text-gray-500 mt-2">
          {type === "create"
            ? "Renseignez les détails du nouveau bureau"
            : "Mettez à jour les informations du bureau ci-dessous"}
        </p>
      </div>

      {/* Section Informations du bureau */}
      <div className="mb-8">
        <div className="flex items-center mb-6">
          <div className="h-px bg-gray-200 flex-1"></div>
          <span className="px-3 text-sm font-medium text-gray-500 bg-white tracking-wider">
            INFORMATIONS DU BUREAU
          </span>
          <div className="h-px bg-gray-200 flex-1"></div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <input type="hidden" name="idB" value={data?.idB} />
          <input type="hidden" name="idE" value={data?.idE} />

          
          <InputField
            label="Numéro de bureau"
            name="numero"
            register={register}
            error={errors?.numero}
            className="focus:ring-2 focus:ring-[#811720] focus:border-[#811720d3] border-gray-300"
          />

          <div className="space-y-2">
            <label className="block text-sm font-medium text-gray-700">Type de bureau</label>
            <select
              className={`w-full px-4 py-2.5 text-gray-700 bg-white border ${
                errors.type ? 'border-red-300' : 'border-gray-300'
              } rounded-lg focus:outline-none focus:ring-2 focus:ring-[#811720] focus:border-[#811720d3] transition-all shadow-sm`}
              {...register("type")}
              defaultValue={data?.type}
            >
              <option value="">Sélectionnez un type</option>
              <option value="Seul">Seul</option>
              <option value="Binome">Binome</option>
            </select>
            {errors.type?.message && (
              <p className="mt-1 text-sm text-red-500">
                {errors.type.message.toString()}
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Actions du formulaire */}
      <div className="flex justify-end space-x-4 pt-6 border-t border-gray-100">
        <button
          type="button"
          onClick={() => setOpen(false)}
          className="px-6 py-2.5 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors shadow-sm"
        >
          Annuler
        </button>
        <button
          type="submit"
          className="px-6 py-2.5 bg-[#811720] text-white rounded-lg hover:bg-[#6a101a] transition-colors shadow-sm hover:shadow-md flex items-center justify-center font-medium"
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
          {type === "create" ? "Créer le bureau" : "Mettre à jour"}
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

export default BureauForm;