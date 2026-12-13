import { FiCalendar, FiUser, FiTool, FiAlertCircle, FiFileText, FiClock, FiEdit2, FiCheckCircle, FiAlertTriangle, FiMail, FiSettings, FiZap, FiCpu, FiMonitor, FiHardDrive } from "react-icons/fi";
import FormContainer from "@/components/FormContainer";
import { EtatUpdateIntervForm } from "@/components/forms/EtatUpdateIntervForm";
import EventCalendarContainer from "@/components/EventCalendarContainer";
import { getUserInfo } from "@/lib/utils";
import { currentUser } from "@clerk/nextjs/server";
import { notFound } from "next/navigation";
import prisma from "@/lib/prisma";
import Link from "next/link";
import { Intervention } from "@prisma/client";

type InterventionList = Intervention & {
  reclamation: {
    idRec: string;
    titre: string;
    description: string;
    equipement: {
      modele: string;
      type: string;
      numero_serie?: string;
      bureau: {
        numero: Number;
      }
    };
    personnel: {
      user: {
        nom: string;
        email: string;
      };
    };
  };
  technicien: {
    user: {
      nom: string;
      email: string;
    };
  };
  rapports: {
    date: Date;
    fileUrl: string;
    fileName: string;
  }[];
};

const statusColors: Record<string, { bg: string; text: string; icon: JSX.Element }> = {
  En_attente: {
    bg: "bg-orange-400/10 border-orange-400/30",
    text: "text-orange-500",
    icon: <FiClock className="text-orange-400" />
  },
  En_cours: {
    bg: "bg-blue-500/10 border-blue-500/30",
    text: "text-blue-600",
    icon: <FiTool className="text-blue-500 animate-pulse" />
  },
  Resolu: {
    bg: "bg-green-500/10 border-green-500/30",
    text: "text-green-600",
    icon: <FiCheckCircle className="text-green-500" />
  },
  Rejete: {
    bg: "bg-red-500/10 border-red-500/30",
    text: "text-red-600",
    icon: <FiAlertTriangle className="text-red-500" />
  },
};

const SingleInterventionPage = async ({ params }: { params: { idInterv: string } }) => {
  const { idInterv } = await params;
  if (!idInterv) return notFound();

  const intervention = await prisma.intervention.findUnique({
    where: { idInterv },
    include: {
      reclamation: {
        include: {
          equipement: {
            include: {
              bureau: true,
            }
          },
          personnel: { include: { user: true } }
        }
      },
      technicien: { include: { user: true } },
      rapports: true
    }
  });

  if (!intervention) return notFound();

  const rapport = intervention.rapports[0] || null;
  const { role } = await getUserInfo();
  const user = await currentUser();
  const statusConfig = statusColors[intervention.etat] || {
    bg: "bg-gray-100 border-gray-200",
    text: "text-gray-800",
    icon: <FiAlertCircle className="text-gray-500" />
  };

  // Function to get equipment icon based on type
  const getEquipmentIcon = (type: string) => {
    const typeLC = type.toLowerCase();
    if (typeLC.includes('ordinateur') || typeLC.includes('pc')) return <FiMonitor className="text-slate-600" />;
    if (typeLC.includes('serveur') || typeLC.includes('server')) return <FiCpu className="text-slate-600" />;
    if (typeLC.includes('disque') || typeLC.includes('storage')) return <FiHardDrive className="text-slate-600" />;
    if (typeLC.includes('réseau') || typeLC.includes('network')) return <FiZap className="text-slate-600" />;
    return <FiSettings className="text-slate-600" />;
  };

  return (
    <div className="flex-1 p-4 md:p-6 flex flex-col gap-6 bg-gray-50">
      {/* Intervention Status Banner */}
      <div className={`${statusConfig.bg} border-2 ${statusConfig.text} rounded-xl p-5 flex items-center gap-4 shadow-sm`}>
        <div className="text-3xl">
          {statusConfig.icon}
        </div>
        <div className="flex-1">
          <h1 className="text-2xl font-bold">Intervention Technique #{intervention.idInterv}</h1>
          <p className="text-base font-medium mt-1">{intervention.Titre}</p>
        </div>
        <div className="flex items-center gap-3">
          <span className={`px-4 py-2 rounded-full text-sm font-bold uppercase tracking-wider border-2 ${statusConfig.bg.replace('bg-', 'border-')} ${statusConfig.text}`}>
            {intervention.etat.replace("_", " ")}
          </span>
        </div>
      </div>

     {/* Grille d'intervention */}
           <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
             <div className="lg:col-span-2 space-y-6">
               {/* Détails de l'intervention technique */}
               <div className="bg-white border border-gray-200 rounded-xl shadow-sm overflow-hidden">
                 <div className="p-5 border-b border-gray-200 bg-gradient-to-r from-blue-50 to-indigo-50">
                   <h2 className="font-bold text-gray-800 flex items-center gap-3">
                     <FiTool className="text-blue-600 text-xl" />
                     <span>Détails de l'intervention technique</span>
                   </h2>
                 </div>
                 <div className="p-6">
                   <p className="text-gray-700 mb-6 text-base leading-relaxed">{intervention.description}</p>
                   <div className="grid grid-cols-2 gap-6">
                     <div className="bg-gray-50 p-4 rounded-lg">
                       <p className="text-xs text-gray-500 uppercase tracking-wider mb-2 flex items-center gap-1">
                         <FiCalendar size={12} />
                         Date d'intervention
                       </p>
                       <p className="font-semibold text-gray-800">
                         {new Intl.DateTimeFormat("fr-FR", { dateStyle: 'full', timeStyle: 'short' }).format(intervention.dateInt)}
                       </p>
                     </div>
                     <div className="bg-gray-50 p-4 rounded-lg">
                       <p className="text-xs text-gray-500 uppercase tracking-wider mb-2 flex items-center gap-1">
                         <FiZap size={12} />
                         État de fonctionnement
                       </p>
                       <p className="font-semibold flex items-center gap-2">
                         {intervention.etat === "Resolu" ? (
                           <>
                             <FiCheckCircle className="text-green-500" />
                             <span className="text-green-600">Opérationnel</span>
                           </>
                         ) : (
                           <>
                             <FiAlertTriangle className="text-red-500" />
                             <span className="text-red-600">Hors service</span>
                           </>
                         )}
                       </p>
                     </div>
                   </div>
                 </div>
               </div>
     
               {/* Carte de l'équipement technique */}
               <div className="bg-white border border-gray-200 rounded-xl shadow-sm overflow-hidden">
                 <div className="p-5 border-b border-gray-200 bg-gradient-to-r from-slate-50 to-gray-50">
                   <h2 className="font-bold text-gray-800 flex items-center gap-3">
                     {getEquipmentIcon(intervention.reclamation.equipement.type)}
                     <span>Équipement sous maintenance</span>
                   </h2>
                 </div>
                 <div className="p-6">
                   <div className="grid grid-cols-2 gap-6">
                     <div className="bg-slate-50 p-4 rounded-lg border border-slate-200">
                       <p className="text-xs text-slate-500 uppercase tracking-wider mb-2 flex items-center gap-1">
                         <FiSettings size={12} />
                         Modèle d'équipement
                       </p>
                       <p className="font-semibold text-slate-800">{intervention.reclamation.equipement.modele}</p>
                     </div>
                     <div className="bg-slate-50 p-4 rounded-lg border border-slate-200">
                       <p className="text-xs text-slate-500 uppercase tracking-wider mb-2 flex items-center gap-1">
                         <FiTool size={12} />
                         Type d'équipement
                       </p>
                       <p className="font-semibold text-slate-800">{intervention.reclamation.equipement.type}</p>
                     </div>
                     <div className="bg-slate-50 p-4 rounded-lg border border-slate-200">
                       <p className="text-xs text-slate-500 uppercase tracking-wider mb-2 flex items-center gap-1">
                         <FiMonitor size={12} />
                         Localisation
                       </p>
                       <p className="font-semibold text-slate-800">Bureau {intervention.reclamation.equipement.bureau.numero.toString()}</p>
                     </div>
                     {intervention.reclamation.equipement.numero_serie && (
                       <div className="bg-slate-50 p-4 rounded-lg border border-slate-200">
                         <p className="text-xs text-slate-500 uppercase tracking-wider mb-2 flex items-center gap-1">
                           <FiCpu size={12} />
                           Numéro de série
                         </p>
                         <p className="font-mono font-semibold text-slate-800 text-sm">{intervention.reclamation.equipement.numero_serie}</p>
                       </div>
                     )}
                   </div>
                 </div>
               </div>
             </div>
     
             {/* Technicien & actions */}
             <div className="space-y-6">
               <div className="bg-white border border-gray-200 rounded-xl shadow-sm overflow-hidden">
                 <div className="p-5 border-b border-gray-200 bg-gradient-to-r from-green-50 to-green-100">
                   <h2 className="font-bold text-gray-800 flex items-center gap-3">
                     <FiUser className="text-green-800 text-xl" />
                     <span>Technicien en charge</span>
                   </h2>
                 </div>
                 <div className="p-6">
                   <div className="flex items-center gap-4 mb-4">
                     <div className="w-12 h-12 rounded-full bg-gradient-to-br from-green-50 to-green-100 flex items-center justify-center text-green-800 border-2 border-green-200">
                       <FiTool size={20} />
                     </div>
                     <div>
                       <p className="font-semibold text-gray-800">{intervention.technicien.user.nom}</p>
                       <p className="text-sm text-gray-600 flex items-center gap-1">
                         <FiMail size={12} />
                         {intervention.technicien.user.email}
                       </p>
                     </div>
                   </div>
                 </div>
               </div>
     
               {/* Mise à jour de l'intervention */}
               {user?.publicMetadata.role === "technicien" && (
                 <div className="bg-white border border-gray-200 rounded-xl shadow-sm overflow-hidden">
                   <div className="p-5 border-b border-gray-200 bg-gradient-to-r from-pink-50 to-pink-100">
                     <h2 className="font-bold text-gray-800 flex items-center gap-3">
                       <FiEdit2 className="text-[#811720] text-xl" />
                       <span>Mettre à jour l'intervention</span>
                     </h2>
                   </div>
                   <div className="p-6">
                     <EtatUpdateIntervForm currentEtat={intervention.etat} idInterv={intervention.idInterv} />
                   </div>
                 </div>
               )}
             </div>
           </div>
     
           {/* Rapport technique */}
           <div className="bg-white border border-gray-200 rounded-xl shadow-sm overflow-hidden">
             <div className="p-5 border-b border-gray-200 bg-gradient-to-r from-purple-50 to-indigo-50">
               <h2 className="font-bold text-gray-800 flex items-center gap-3">
                 <FiFileText className="text-purple-600 text-xl" />
                 <span>Rapport technique d'intervention</span>
               </h2>
             </div>
             <div className="p-6">
               {rapport ? (
                 <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-purple-50 p-5 rounded-lg border border-purple-200">
                   <div className="flex items-center gap-3">
                     <div className="w-12 h-12 rounded-full bg-purple-100 flex items-center justify-center text-purple-600">
                       <FiFileText size={20} />
                     </div>
                     <div>
                       <p className="font-semibold text-gray-800">{rapport.fileName}</p>
                       <p className="text-sm text-gray-600 mt-1 flex items-center gap-1">
                         <FiClock size={12} />
                         Rapport généré le : {new Intl.DateTimeFormat("fr-FR", { dateStyle: 'medium', timeStyle: 'short' }).format(rapport.date)}
                       </p>
                     </div>
                   </div>
                   <Link href={`/dashboard/list/rapports/${encodeURIComponent(rapport.fileUrl)}`} target="_blank" className="px-5 py-3 bg-purple-600 hover:bg-purple-700 text-white rounded-lg flex items-center justify-center gap-2 text-sm font-semibold transition-all duration-200 hover:shadow-md">
                     <FiFileText size={16} />
                     Consulter le rapport
                   </Link>
                 </div>
               ) : (
                 <div className="text-center py-8 bg-gray-50 rounded-lg border-2 border-dashed border-gray-300">
                   <FiFileText className="mx-auto text-gray-400 text-4xl mb-3" />
                   <p className="text-gray-500 mb-4">Aucun rapport technique disponible</p>
                 </div>
               )}
             </div>
           </div>
     
           {/* Planification des interventions */}
           {user?.publicMetadata.role === "technicien" && (
             <div className="bg-white border border-gray-200 rounded-xl shadow-sm overflow-hidden">
               <div className="p-5 border-b border-gray-200 bg-gradient-to-r from-teal-50 to-cyan-50">
                 <h2 className="font-bold text-gray-800 flex items-center gap-3">
                   <FiCalendar className="text-teal-600 text-xl" />
                   <span>Planning des interventions techniques</span>
                 </h2>
               </div>
               <div className="p-6 h-[500px]">
                 <EventCalendarContainer searchParams={params} />
               </div>
             </div>
           )}
         </div>
       );
     };
     
     export default SingleInterventionPage;