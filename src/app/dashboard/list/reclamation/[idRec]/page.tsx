import EventCalendarContainer from "@/components/EventCalendarContainer";
import FormContainer from "@/components/FormContainer";
import { EtatUpdateForm } from "@/components/forms/EtatUpdateForm";
import prisma from "@/lib/prisma";
import { getUserInfo } from "@/lib/utils";
import { currentUser } from "@clerk/nextjs/server";
import { Reclamation } from "@prisma/client";
import { FiCalendar, FiUser, FiTool, FiAlertCircle, FiMail, FiHash, FiClock, FiChevronRight, FiExternalLink } from "react-icons/fi";
import Link from "next/link";
import { notFound } from "next/navigation";

// Priorités basées sur le type d'équipement
const priorityMap = {
  Ordinateur_de_bureau: 1,
  Ordinateur_portable: 1,
  Ecran_Moniteur: 2,
  Imprimante: 2,
  Souris_et_Clavier: 3,
  Photocopieur: 2,
  Casque_audio_et_microphone: 3,
  Webcam: 3,
  Telephone_fixe: 3,
  Routeur_WiFi: 1,
  Switch_reseau: 1,
  Cable_ethernet: 3,
  Video_projecteur: 2,
  Onduleur: 1
};

type ReclamationList = Reclamation & {
  equipement: {
    modele: string;
    type: keyof typeof priorityMap;
  };
  personnel: {
    user: {
      nom: string;
    };
  };
  interventions: {
    dateInt: Date;
  }[];
};

const statusColors: Record<string, { bg: string; text: string; pulse: string }> = {
  En_attente: {
    bg: "bg-amber-500/10",
    text: "text-amber-600",
    pulse: "animate-pulse"
  },
  En_cours: {
    bg: "bg-blue-500/10",
    text: "text-blue-600",
    pulse: ""
  },
  Resolu: {
    bg: "bg-emerald-500/10",
    text: "text-emerald-600",
    pulse: ""
  },
  Rejete: {
    bg: "bg-rose-500/10",
    text: "text-rose-600",
    pulse: ""
  },
};

const SingleRéclamationPage = async ({ params }: { params: { idRec: string } }) => {
  const { idRec } = await params;
  if (!idRec) return notFound();

  const reclamation = await prisma.reclamation.findUnique({
    where: { idRec },
    include: {
      equipement: true,
      personnel: { include: { user: true } },
      interventions: {
        select: {
          dateInt: true,
        },
        orderBy: {
          dateInt: 'asc',
        },
        take: 1,
      },
    },
  });

  if (!reclamation) return notFound();

  const { role } = await getUserInfo();
  const user = await currentUser();
  // Déterminer la priorité
  const priority = priorityMap[reclamation.equipement.type] || 3;
  const priorityText = 
    priority === 1 ? "Haute" : 
    priority === 2 ? "Moyenne" : "Basse";

  return (
    <div className="flex-1 p-4 md:p-6 flex flex-col gap-6 bg-gray-50/50">
      {/* En-tête */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-lg bg-[#5e81ac]/10 text-[#5e81ac]">
            <FiAlertCircle size={20} />
          </div>
          <h1 className="text-2xl font-bold text-gray-900 tracking-tight">
            Réclamation <span className="text-[#5e81ac]">#{reclamation.idRec}</span>
          </h1>
        </div>
        <div className="flex items-center gap-4">
          <span className={`px-3 py-1 rounded-full text-xs font-semibold ${statusColors[reclamation.etat]?.bg} ${statusColors[reclamation.etat]?.text} ${statusColors[reclamation.etat]?.pulse}`}>
            {reclamation.etat.replace("_", " ")}
          </span>
          <Link href="/reclamation" className="flex items-center gap-1 text-sm text-[#5e81ac] hover:text-[#4c6a8a]">
            Retour à la liste <FiExternalLink size={14} />
          </Link>
        </div>
      </div>

      {/* Grille principale */}
      <div className="grid grid-cols-1 gap-6">
        {/* Section Détails */}
        <div className="space-y-6">
          {/* Carte Titre */}
          <div className="bg-white rounded-xl shadow-xs border border-gray-200/70 overflow-hidden">
            <div className="p-5">
              <h2 className="text-xl font-semibold text-gray-800 mb-2">{reclamation.Titre}</h2>
              <p className="text-gray-600">{reclamation.description}</p>
            </div>
            <div className="border-t border-gray-200/70 p-3 bg-gray-50/50 flex justify-end">
              <span className="text-xs text-gray-500">
                Créée le : {new Intl.DateTimeFormat("fr-FR", { dateStyle: 'medium' }).format(reclamation.DateR)}
              </span>
            </div>
          </div>

          {/* Cartes Informations */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {/* Carte Équipement */}
            <div className="bg-white rounded-xl shadow-xs border border-gray-200/70 p-4">
              <div className="flex items-center gap-2 mb-3">
                <div className="p-1.5 rounded-lg bg-[#d08770]/10 text-[#d08770]">
                  <FiTool size={18} />
                </div>
                <h3 className="font-medium text-gray-800">Équipement</h3>
              </div>
              <div className="space-y-3">
                <div>
                  <p className="text-xs text-gray-500 uppercase tracking-wider mb-1">Modèle</p>
                  <p className="font-medium text-sm">{reclamation.equipement?.modele || "Non spécifié"}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-500 uppercase tracking-wider mb-1">Type</p>
                  <p className="font-medium text-sm">
                    {reclamation.equipement?.type.replace(/_/g, ' ') || "Non spécifié"}
                  </p>
                </div>
              </div>
            </div>

            {/* Carte Détails */}
            <div className="bg-white rounded-xl shadow-xs border border-gray-200/70 p-4">
              <div className="flex items-center gap-2 mb-3">
                <div className="p-1.5 rounded-lg bg-[#b48ead]/10 text-[#b48ead]">
                  <FiHash size={18} />
                </div>
                <h3 className="font-medium text-gray-800">Détails</h3>
              </div>
              <div className="space-y-3">
                <div>
                  <p className="text-xs text-gray-500 uppercase tracking-wider mb-1">Type</p>
                  <p className="font-medium text-sm">{reclamation.Type}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-500 uppercase tracking-wider mb-1">Priorité</p>
                  <div className="flex items-center gap-2">
                    <div className={`w-2 h-2 rounded-full ${
                      priority === 1 ? 'bg-red-500' : 
                      priority === 2 ? 'bg-amber-500' : 'bg-gray-400'
                    }`} />
                    <p className="font-medium text-sm">{priorityText}</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Carte Personnel */}
            <div className="bg-white rounded-xl shadow-xs border border-gray-200/70 p-4">
              <div className="flex items-center gap-2 mb-3">
                <div className="p-1.5 rounded-lg bg-[#a3be8c]/10 text-[#a3be8c]">
                  <FiUser size={18} />
                </div>
                <h3 className="font-medium text-gray-800">Personnel</h3>
              </div>
              <div className="space-y-3">
                <div>
                  <p className="text-xs text-gray-500 uppercase tracking-wider mb-1">Créée par</p>
                  <p className="font-medium text-sm">
                    {reclamation.personnel?.user.nom || "Non assigné"}
                  </p>
                </div>
              
              </div>
            </div>

            {/* Carte Chronologie */}
            <div className="bg-white rounded-xl shadow-xs border border-gray-200/70 p-4">
              <div className="flex items-center gap-2 mb-3">
                <div className="p-1.5 rounded-lg bg-[#ebcb8b]/10 text-[#ebcb8b]">
                  <FiClock size={18} />
                </div>
                <h3 className="font-medium text-gray-800">Chronologie</h3>
              </div>
              <div className="space-y-3">
                <div className="flex items-start gap-2">
                  <div className="mt-1 w-2 h-2 rounded-full bg-[#5e81ac]"></div>
                  <div>
                    <p className="text-sm font-medium">Créée</p>
                    <p className="text-xs text-gray-500">
                      {new Intl.DateTimeFormat("fr-FR", { dateStyle: 'short' }).format(reclamation.DateR)}
                    </p>
                  </div>
                </div>
                <div className={`flex items-start gap-2 ${reclamation.interventions.length > 0 ? "" : "opacity-50"}`}>
                  <div className={`mt-1 w-2 h-2 rounded-full ${reclamation.interventions.length > 0 ? "bg-[#a3be8c]" : "bg-gray-300"}`}></div>
                  <div>
                    <p className="text-sm font-medium">Intervention</p>
                    <p className="text-xs text-gray-500">
                      {reclamation.interventions.length > 0 ? 
                        new Intl.DateTimeFormat("fr-FR", { dateStyle: 'short' }).format(reclamation.interventions[0].dateInt) : 
                        "En attente"}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Cartes Actions */}
        {user?.publicMetadata.role === "responsable" && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Mise à jour Statut */}
            <div className="bg-white rounded-xl shadow-xs border border-gray-200/70 p-4">
              <div className="flex items-center gap-2 mb-4">
                <div className="p-1.5 rounded-lg bg-[#5e81ac]/10 text-[#5e81ac]">
                  <FiMail size={18} />
                </div>
                <h3 className="font-medium text-gray-800">Mettre à jour le statut</h3>
              </div>
              <EtatUpdateForm 
                currentEtat={reclamation.etat} 
                idRec={reclamation.idRec} 
              />
            </div>

            {/* Planifier Intervention */}
            {reclamation.etat === "En_cours" && (
      <div className="bg-white rounded-xl shadow-xs border border-gray-200/70 p-4">
        <div className="flex items-center gap-2 mb-4">
          <div className="p-1.5 rounded-lg bg-[#d08770]/10 text-[#d08770]">
            <FiCalendar size={18} />
          </div>
          <h3 className="font-medium text-gray-800">Planifier une intervention</h3>
        </div>
        <FormContainer table="Intervention" type="create" />
      </div>
    )}
  </div>
)}
        {/* Section Calendrier */}
        {user?.publicMetadata.role === "responsable" && (
          <div className="bg-white rounded-xl shadow-xs border border-gray-200/70 overflow-hidden">
            <div className="p-4 border-b border-gray-200/70">
              <div className="flex items-center gap-2">
                <div className="p-1.5 rounded-lg bg-[#a3be8c]/10 text-[#a3be8c]">
                  <FiClock size={18} />
                </div>
                <h3 className="font-medium text-gray-800">Calendrier des interventions</h3>
              </div>
            </div>
            <div className="h-[400px] p-2">
              <EventCalendarContainer searchParams={params} />
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default SingleRéclamationPage;