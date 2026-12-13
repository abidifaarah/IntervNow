"use client";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import InputField from "../InputField";
import { etablissementSchema, EtablissementSchema } from "@/lib/formValidationSchemas";
import { createEtablissement, updateEtablissement } from "@/lib/actions";
import { useFormState } from "react-dom";
import { Dispatch, SetStateAction, useEffect, useRef, useState } from "react";
import { toast } from "react-toastify";
import { useRouter } from "next/navigation";
import Image from "next/image";

const EtablissementForm = ({
  type,
  data,
  setOpen
}: {
  type: "create" | "update";
  data?: any;
  setOpen: Dispatch<SetStateAction<boolean>>;
}) => {
  const [previewImage, setPreviewImage] = useState(data?.Image || null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const {
    register,
    handleSubmit,
    formState: { errors },
    setValue,
  } = useForm<EtablissementSchema>({
    resolver: zodResolver(etablissementSchema),
    defaultValues: data
  });
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      toast.error('Veuillez uploader un fichier image valide');
      return;
    }

    if (file.size > 4 * 1024 * 1024) {
      toast.error('La taille du fichier doit être inférieure à 4MB');
      return;
    }

    setSelectedFile(file);
     const reader = new FileReader();
    reader.onload = () => setPreviewImage(reader.result as string);
    reader.readAsDataURL(file);
  };

  const [state, formAction] = useFormState(
    type === "create" ? createEtablissement : updateEtablissement,
    { success: false, error: null }
  );
  const router = useRouter();

  useEffect(() => {
    if (state.success) {
      toast.success(`Établissement ${type === "create" ? "créé" : "mis à jour"} avec succès!`);
      setOpen(false);
      router.refresh();
    }
  }, [state.success, type, setOpen, router]);

  return (
    <form
      className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 max-w-3xl mx-auto"
      onSubmit={ handleSubmit(async (formData) => {
        const data = new FormData();
        
        // Append all form data
        Object.entries(formData).forEach(([key, value]) => {
          if (value !== undefined && value !== null) {
            data.append(key, value.toString());
          }
        });
        
        // Append the file if it exists
        if (selectedFile) {
          data.append('Image', selectedFile);
        } else if (previewImage && typeof previewImage === 'string') {
          // If no new file but has existing image URL
          data.append('Image', previewImage);
        }
    
        formAction(data);
      })}
      encType="multipart/form-data"
    >
      {/* Form Header */}
      <div className="mb-8">
        <h1 className="text-2xl font-semibold text-[#1c3464]">
          {type === "create" ? "Nouvel Établissement" : "Modifier Établissement"}
        </h1>
        <p className="text-[#57709d] mt-1">
          {type === "create" 
            ? "Remplissez les détails pour enregistrer un nouvel établissement" 
            : "Mettez à jour les informations de l'établissement ci-dessous"}
        </p>
      </div>

      {/* Image Upload */}
      <div className="mb-6">
        <label className="block text-sm font-medium text-[#1c3464] mb-2">
          Image de l'établissement
        </label>
        <div className="flex items-center gap-4">
          <div className="relative w-20 h-20 rounded-lg overflow-hidden border border-[#afbad4]">
            {previewImage ? (
              <Image
                src={previewImage}
                alt="Preview"
                fill
                className="object-cover"
                sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
              />
            ) : (
              <div className="absolute inset-0 bg-gradient-to-br from-[#afbad4] to-[#57709d] flex items-center justify-center text-white">
                <span className="text-lg font-medium">
                  {data?.Nom?.charAt(0).toUpperCase() || "A"}
                </span>
              </div>
            )}
          </div>
          <label className="cursor-pointer">
            <div className="px-4 py-2 border border-[#afbad4] rounded-lg bg-white text-[#57709d] hover:bg-gray-50 transition-colors">
              {previewImage ? "Changer" : "Ajouter une image"}
            </div>
            <input
              type="file"
              accept="image/*"
              className="hidden"
              onChange={handleImageChange}
            />
          </label>
        </div>
      </div>

      {/* Institution Information Section */}
      <div className="mb-8">
        <div className="flex items-center mb-4">
          <div className="h-px bg-gray-200 flex-1"></div>
          <span className="px-3 text-sm font-medium text-[#57709d] bg-white">
            DÉTAILS DE L'ÉTABLISSEMENT
          </span>
          <div className="h-px bg-gray-200 flex-1"></div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <input type="hidden" name="idE" value={data?.idE} />
          
          <InputField
            label="Nom de l'établissement"
            name="Nom"
            defaultValue={data?.Nom}
            register={register}
            error={errors?.Nom}
            className="focus:ring-2 focus:ring-[#fc996e] focus:border-[#fc996e] border-[#afbad4]"
          />

          <InputField
            label="Adresse"
            name="Adresse"
            defaultValue={data?.Adresse}
            register={register}
            error={errors?.Adresse}
            className="focus:ring-2 focus:ring-[#fc996e] focus:border-[#fc996e] border-[#afbad4]"
          />

          <InputField
            label="Email"
            name="Email"
            type="email"
            defaultValue={data?.Email}
            register={register}
            error={errors?.Email}
            className="focus:ring-2 focus:ring-[#fc996e] focus:border-[#fc996e] border-[#afbad4]"
          />

          <div className="space-y-2">
            <label className="block text-sm font-medium text-[#1c3464]">Région</label>
            <select
              className={`w-full px-4 py-2.5 text-[#57709d] bg-white border ${
                errors.Region ? 'border-red-300' : 'border-[#afbad4]'
              } rounded-lg focus:outline-none focus:ring-2 focus:ring-[#fc996e] focus:border-[#fc996e] transition-all`}
              {...register("Region")}
              defaultValue={data?.Region}
            >
              <option value="">Sélectionnez une région</option>
              <option value="Jendouba">Jendouba</option>
              <option value="Kef">Kef</option>
              <option value="Tabarka">Tabarka</option>
              <option value="Siliana">Siliana</option>
              <option value="Beja">Béja</option>
              <option value="Medjez_El_Bab">Medjez El Bab</option>
            </select>
            {errors.Region?.message && (
              <p className="mt-1 text-sm text-red-500">
                {errors.Region.message.toString()}
              </p>
            )}
          </div>

          <div className="md:col-span-2">
            <InputField
              label="Description"
              name="Description"
              defaultValue={data?.Description}
              register={register}
              error={errors?.Description}
              type="textarea"
              className="focus:ring-2 focus:ring-[#fc996e] focus:border-[#fc996e] border-[#afbad4]"
            />
          </div>
        </div>
      </div>

      {/* Form Actions */}
      <div className="flex justify-end space-x-4 pt-4 border-t border-gray-100">
        <button
          type="button"
          onClick={() => setOpen(false)}
          className="px-6 py-2.5 text-sm font-medium text-[#1c3464] bg-white border border-[#afbad4] rounded-lg hover:bg-gray-50 transition-colors"
        >
          Annuler
        </button>
        <button
          type="submit"
          className="px-6 py-2.5 text-sm font-medium text-white bg-gradient-to-r from-[#fc996e] to-[#ee7c54] rounded-lg hover:shadow-md transition-colors"
        >
          {type === "create" ? "Ajouter" : "Modifier"}
        </button>
      </div>

      {state.error && (
        <div className="mt-4 p-3 bg-red-50 text-red-600 rounded-lg text-sm border border-red-100">
          {state.error}
        </div>
      )}
    </form>
  );
};

export default EtablissementForm;