import FormContainer from "@/components/FormContainer";
import FormModel from "@/components/FormModel";
import Pagination from "@/components/Pagination";
import TableSearch from "@/components/TableSearch";
import prisma from "@/lib/prisma";
import { ITEM_PER_PAGE } from "@/lib/settings";
import { getUserInfo } from "@/lib/utils";
import { currentUser } from "@clerk/nextjs/server";
import { Prisma, Intervention } from "@prisma/client";
import Image from "next/image";
import Link from "next/link";
import { FiEye, FiUser } from "react-icons/fi";
import { IoMdTime } from "react-icons/io";
import { MdOutlineComputer } from "react-icons/md";

type InterventionList = Intervention & {
  reclamation: {
    Titre: string;
    description: string;
    personnel: {
      user: {
        nom: string;
        bureau: {
          numero: string;
        };
      };
    };
    equipement: {
      type: string;
    };
  };
  technicien: {
    user: {
      nom: string;
    };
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
];

export default async function InterventionEtatPage({
  searchParams,
}: {
  searchParams: { [key: string]: string | undefined };
}) {
  const { role, currentUserId } = await getUserInfo();
  const user = await currentUser();

  const { page, ...queryParams } = searchParams;
  const p = page ? parseInt(page) : 1;

  // Build query based on role
  const query: Prisma.InterventionWhereInput = {};
  if (role === "technicien") {
    // Case 1: Only fetch reclamations made by this personnel
    query.technicien = {
      userId: currentUserId,
    };
  } else if (role === "responsable") {
    // Case 2: Fetch reclamations from the same etablissement
    const responsable = await prisma.user.findUnique({
      where: { id: currentUserId },
    });
    if (responsable?.idE) {
      query.etablissement = {
        idE: responsable.idE,
      };
    }
  }

  if (queryParams.search) {
    query.OR = [
      {
        reclamation: {
          Titre: { contains: queryParams.search, mode: "insensitive" },
        },
      },
      {
        reclamation: {
          description: { contains: queryParams.search, mode: "insensitive" },
        },
      },
    ];
  }

  // Fetch data
  const [interventions, count] = await prisma.$transaction([
    prisma.intervention.findMany({
      where: query,
      include: {
        reclamation: {
          include: {
            personnel: {
              include: {
                user: {
                  include: {
                    bureau: true,
                  },
                },
              },
            },
            equipement: true,
          },
        },
        technicien: {
          include: {
            user: true,
          },
        },
      },
      take: ITEM_PER_PAGE,
      skip: (p - 1) * ITEM_PER_PAGE,
    }),
    prisma.intervention.count({ where: query }),
  ]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 p-4 md:p-8">
      {/* Top section */}
      <div className="backdrop-blur-lg bg-white/80 p-6 rounded-3xl shadow-sm border border-white/20 mb-8">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="space-y-2">
            <h1 className="text-3xl font-bold bg-gradient-to-r from-[#841423] to-purple-600 bg-clip-text text-transparent">
              Tableau de Bord des Interventions
            </h1>
            <p className="text-gray-600 font-medium">
              Suivez et gérez les interventions en temps réel
            </p>
          </div>
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-full bg-[#841423]/10 flex items-center justify-center">
              <span className="text-[#841423] font-bold text-lg">
                {interventions.length}
              </span>
            </div>
            <div className="hidden md:block h-10 w-px bg-gray-300"></div>
            <div className="text-sm text-gray-500">
              Dernière mise à jour : {new Date().toLocaleTimeString()}
            </div>
          </div>
        </div>
      </div>

      {/* Trello-style board */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 mb-8">
        {statusGroups.map((etat) => (
          <div key={etat.id} className="flex flex-col h-full">
            <div
              className={`p-4 rounded-t-2xl ${etat.color} border-t-4 ${etat.borderColor} shadow-sm flex items-center justify-between`}
            >
              <div className="flex items-center gap-3">
                <div
                  className={`w-3 h-3 rounded-full ${etat.accent} shadow-inner`}
                />
                <h2
                  className={`text-sm font-bold ${etat.textColor} uppercase tracking-wider`}
                >
                  {etat.name}
                </h2>
              </div>
              <span
                className={`text-xs font-bold ${etat.textColor} bg-white/80 px-2.5 py-1 rounded-full`}
              >
                {interventions.filter((r) => r.etat === etat.id).length}
              </span>
            </div>

            <div
              className={`p-3 space-y-3 min-h-[200px] ${etat.color} rounded-b-2xl grow`}
            >
              {interventions
                .filter((intervention) => intervention.etat === etat.id)
                .map((intervention) => (
                  <div
                    key={intervention.idInterv}
                    className="group p-4 rounded-xl bg-white border border-gray-100 shadow-sm hover:shadow-md transition-all hover:-translate-y-0.5"
                  >
                    <div className="flex justify-between items-start mb-2">
                      <h3 className="font-bold text-gray-900 line-clamp-2">
                        {intervention.reclamation.Titre}
                      </h3>
                    </div>

                    <div className="flex items-center gap-2 mb-3">
                      <span className="text-xs font-mono font-bold text-gray-400">
                        #{intervention.idInterv}
                      </span>
                      <div className="h-1 w-1 rounded-full bg-gray-300"></div>

                      <div className="flex items-center gap-1 text-xs text-gray-500">
                        <IoMdTime className="w-3 h-3" />
                        <span>
                          {new Date(intervention.dateInt).toLocaleDateString(
                            "fr-FR",
                            {
                              day: "numeric",
                              month: "short",
                            }
                          )}
                        </span>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <div className="flex items-center gap-2 text-xs">
                        <div className="p-1.5 rounded-lg bg-gray-100 text-gray-700">
                          <MdOutlineComputer className="w-4 h-4" />
                        </div>
                        <span className="font-medium truncate">
                          {intervention.reclamation.equipement.type}
                        </span>
                      </div>
                      <div className="flex items-center gap-2 text-xs">
                        <div className="p-1.5 rounded-lg bg-gray-100 text-gray-700">
                          <FiUser className="w-4 h-4" />
                        </div>
                        <span className="font-medium truncate">
                          {intervention.technicien.user.nom}
                        </span>
                      </div>
                    </div>

                    <div className="mt-4 flex justify-end">
                      <Link
                        href={`/dashboard/list/intervention/${intervention.idInterv}`}
                      >
                        <button className="px-3 py-1.5 rounded-lg bg-[#841423]/10 text-[#841423] hover:bg-[#841423]/20 transition-colors flex items-center gap-1.5 text-sm font-medium">
                          <FiEye className="w-4 h-4" />
                          <span>Details</span>
                        </button>
                      </Link>
                    
                    </div>
                  </div>
                ))}
            </div>
          </div>
        ))}
      </div>

      {/* Pagination */}
      <div className="backdrop-blur-lg bg-white/80 p-4 rounded-2xl shadow-sm border border-white/20">
      <Pagination page={p} count={count} /></div>
    </div>
  );
}
