import FormModel from "@/components/FormModel";
import Pagination from "@/components/Pagination";
import prisma from "@/lib/prisma";
import { ITEM_PER_PAGE } from "@/lib/settings";
import { getUserInfo } from "@/lib/utils";
import { currentUser } from "@clerk/nextjs/server";
import { Prisma, Reclamation } from "@prisma/client";
import Link from "next/link";
import { FiEye } from "react-icons/fi";
import { IoMdTime } from "react-icons/io";
import { MdOutlineComputer, MdOutlineMeetingRoom } from "react-icons/md";

type ReclamationList = Reclamation & {
  personnel: {
    id: string;
    user: {
      idE: string;
      nom: string;
      bureau: {
        numero: string;
      };
    };
  };
  equipement: {
    type: string;
  };
  etablissement: {
    idE: string;
    Nom: string;
  };
};

const statusGroups = [
  {
    id: "En_attente",
    name: "En Attente",
    color: "bg-gradient-to-br from-gray-100 to-gray-200",
    textColor: "text-gray-700",
    borderColor: "border-gray-300",
    accent: "bg-gray-400",
  },
  {
    id: "En_cours",
    name: "En Cours",
    color: "bg-gradient-to-br from-amber-50 to-amber-100",
    textColor: "text-amber-700",
    borderColor: "border-amber-400",
    accent: "bg-amber-400",
  },
  {
    id: "Resolu",
    name: "Résolu",
    color: "bg-gradient-to-br from-emerald-50 to-emerald-100",
    textColor: "text-emerald-700",
    borderColor: "border-emerald-400",
    accent: "bg-emerald-400",
  },
  {
    id: "Rejeter",
    name: "Rejeté",
    color: "bg-gradient-to-br from-rose-50 to-rose-100",
    textColor: "text-rose-700",
    borderColor: "border-rose-400",
    accent: "bg-rose-400",
  },
];

export default async function EtatPage({
  searchParams,
}: {
  searchParams: { [key: string]: string | undefined };
}) {
  const { role, currentUserId } = await getUserInfo();
  const user = await currentUser();

  const { page, ...queryParams } = searchParams;
  const p = page ? parseInt(page) : 1;

  // Construction de la requête
  const query: Prisma.ReclamationWhereInput = {};
  if (queryParams) {
    for (const [key, value] of Object.entries(queryParams)) {
      if (value !== undefined) {
        switch (key) {
          case "idPersonnel":
            query.idPersonnel = { equals: value };
            break;
          case "idE":
            query.personnel = {
              user: {
                etablissement: {
                  idE: { equals: value },
                  Nom: { equals: value },
                },
              },
            };
            break;
          case "search":
            query.Titre = { contains: value, mode: "insensitive" };
            break;
        }
      }
    }
  }

  // Conditions selon le rôle
  if (role === "personnel") {
    query.personnel = {
      userId: currentUserId,
    };
  } else if (role === "responsable") {
    const responsable = await prisma.user.findUnique({
      where: { id: currentUserId },
    });
    if (responsable?.idE) {
      query.equipement = {
        bureau: {
          etablissement: {
            idE: responsable.idE,
          },
        },
      };
    }
  }

  // Récupération des données
  const [reclamations, count] = await prisma.$transaction([
    prisma.reclamation.findMany({
      where: query,
      include: {
        personnel: {
          include: {
            user: {
              include: {
                etablissement: true,
                bureau: true,
              },
            },
          },
        },
        equipement: {
          include: {
            bureau: {
              include: {
                etablissement: true,
              },
            },
          },
        },
      },
      take: ITEM_PER_PAGE,
      skip: (p - 1) * ITEM_PER_PAGE,
    }),
    prisma.reclamation.count({ where: query }),
  ]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 p-4 md:p-8">
      {/* En-tête avec effet verre */}
      <div className="backdrop-blur-lg bg-white/80 p-6 rounded-3xl shadow-sm border border-white/20 mb-8">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="space-y-2">
            <h1 className="text-3xl font-bold bg-gradient-to-r from-[#841423] to-purple-600 bg-clip-text text-transparent">
              Tableau de Bord des Réclamations
            </h1>
            <p className="text-gray-600 font-medium">
              Suivez et gérez les demandes de maintenance en temps réel
            </p>
          </div>
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-full bg-[#841423]/10 flex items-center justify-center">
              <span className="text-[#841423] font-bold text-lg">
                {reclamations.length}
              </span>
            </div>
            <div className="hidden md:block h-10 w-px bg-gray-300"></div>
            <div className="text-sm text-gray-500">
              Dernière mise à jour : {new Date().toLocaleTimeString()}
            </div>
          </div>
        </div>
      </div>

      {/* Tableau Kanban moderne */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5 mb-8">
        {statusGroups.map((status) => (
          <div key={status.id} className="flex flex-col h-full">
            <div className={`p-4 rounded-t-2xl ${status.color} border-t-4 ${status.borderColor} shadow-sm flex items-center justify-between`}>
              <div className="flex items-center gap-3">
                <div className={`w-3 h-3 rounded-full ${status.accent} shadow-inner`} />
                <h2 className={`text-sm font-bold ${status.textColor} uppercase tracking-wider`}>
                  {status.name}
                </h2>
              </div >
              <span className={`text-xs font-bold ${status.textColor} bg-white/80 px-2.5 py-1 rounded-full`}>
                {reclamations.filter(r => r.etat === status.id).length}
              </span>
            </div>
            
            <div className={`p-3 space-y-3 min-h-[200px] ${status.color} rounded-b-2xl grow`}>
              {reclamations
                .filter((reclamation) => reclamation.etat === status.id)
                .map((reclamation) => (
                  <div
                    key={reclamation.idRec}
                    className="group p-4 rounded-xl bg-white border border-gray-100 shadow-sm hover:shadow-md transition-all hover:-translate-y-0.5"
                  >
                    <div className="flex justify-between items-start mb-2">
                      <h3 className="font-bold text-gray-900 line-clamp-2">
                        {reclamation.Titre}
                      </h3>
                    </div>
                    
                    <div className="flex items-center gap-2 mb-3">
                      <span className="text-xs font-mono font-bold text-gray-400">
                        #{reclamation.idRec}
                      </span>
                      <div className="h-1 w-1 rounded-full bg-gray-300"></div>
                      <div className="flex items-center gap-1 text-xs text-gray-500">
                        <IoMdTime className="w-3 h-3" />
                        <span>
                          {new Date(reclamation.DateR).toLocaleDateString('fr-FR', {
                            day: 'numeric',
                            month: 'short'
                          })}
                        </span>
                      </div>
                    </div>
                    
                    <div className="space-y-2">
                      <div className="flex items-center gap-2 text-xs">
                        <div className="p-1.5 rounded-lg bg-gray-100 text-gray-700">
                          <MdOutlineComputer className="w-4 h-4" />
                        </div>
                        <span className="font-medium truncate">
                          {reclamation.equipement.type}
                        </span>
                      </div>
                      
                      <div className="flex items-center gap-2 text-xs">
                        <div className="p-1.5 rounded-lg bg-gray-100 text-gray-700">
                          <MdOutlineMeetingRoom className="w-4 h-4" />
                        </div>
                        <span className="font-medium">
                          Bureau {reclamation.personnel.user.bureau.numero}
                        </span>
                      </div>
                    </div>
                    
                    <div className="mt-4 flex justify-end">
                      <Link href={`/dashboard/list/reclamation/${reclamation.idRec}`}>
                        <button className="px-3 py-1.5 rounded-lg bg-[#841423]/10 text-[#841423] hover:bg-[#841423]/20 transition-colors flex items-center gap-1.5 text-sm font-medium">
                          <FiEye className="w-4 h-4" />
                          <span>Détails</span>
                        </button>
                      </Link>
                    
                    </div>
                  </div>
                ))}
            </div>
          </div>
        ))}
      </div>

      {/* Pagination moderne */}
      <div className="backdrop-blur-lg bg-white/80 p-4 rounded-2xl shadow-sm border border-white/20">
        <Pagination page={p} count={count} />
      </div>
    </div>
  );
}