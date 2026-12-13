import FormContainer from "@/components/FormContainer";
import FormModel from "@/components/FormModel";
import Pagination from "@/components/Pagination";
import Table from "@/components/Table";
import TableSearch from "@/components/TableSearch";
import prisma from "@/lib/prisma";
import { ITEM_PER_PAGE } from "@/lib/settings";
import { getUserInfo } from "@/lib/utils";
import { currentUser } from "@clerk/nextjs/server";
import { Intervention, Prisma } from "@prisma/client";
import Image from "next/image";
import Link from "next/link";
import { FiFilter, FiPlus, FiEye, FiTrash2, FiClock, FiUser, FiTool, FiAlertTriangle, FiCheckCircle, FiChevronDown } from "react-icons/fi";

type InterventionList = Intervention & {
  technicien: {
    id: String;
    user: {
      nom: string;
    };
  };
  reclamation: {
    idRec: String;
    titre: string;
  };
};

const statusColors: Record<string, { bg: string; text: string; icon: JSX.Element }> = {
  En_attente: {
    bg: "bg-amber-50 border-amber-100",
    text: "text-amber-600",
    icon: <FiAlertTriangle className="text-amber-500" />
  },
  En_cours: {
    bg: "bg-blue-50 border-blue-100",
    text: "text-blue-600",
    icon: <FiClock className="text-blue-500 animate-pulse" />
  },
  Resolu: {
    bg: "bg-emerald-50 border-emerald-100",
    text: "text-emerald-600",
    icon: <FiCheckCircle className="text-emerald-500" />
  },
  Rejete: {
    bg: "bg-rose-50 border-rose-100",
    text: "text-rose-600",
    icon: <FiAlertTriangle className="text-rose-500" />
  },
};

const columns = [
  {
    header: "Intervention",
    accessor: "info",
    className: "",
  },
  {
    header: "Statut",
    accessor: "etat",
    className: "hidden md:table-cell",
  },
  {
    header: "Date",
    accessor: "dateInt",
    className: "hidden lg:table-cell",
  },
  {
    header: "Technicien",
    accessor: "Technicien",
    className: "hidden md:table-cell",
  },
 
];

const InterventionPageList = async ({
  searchParams,
}: {
  searchParams: { [key: string]: string | undefined };
}) => {
  const { role, currentUserId } = await getUserInfo();
  const user = await currentUser();

  const renderRow = (item: InterventionList) => {
    const statusConfig = statusColors[item.etat] || {
      bg: "bg-gray-50 border-gray-100",
      text: "text-gray-600",
      icon: <FiAlertTriangle className="text-gray-500" />
    };

    return (
      <tr
        key={item.idInterv}
        className="border-b border-gray-100 hover:bg-gray-50 transition-colors"
      >
        <td className="p-4">
          <div className="flex items-center gap-4">
            <div className={`p-2 rounded-lg ${statusConfig.bg} border ${statusConfig.text}`}>
              <FiTool className="w-5 h-5" />
            </div>
            <div className="flex flex-col">
              <h3 className="font-medium text-gray-900">
                {item.Titre}
              </h3>
              <p className="text-sm text-gray-500">{item.reclamation.titre}</p>
            </div>
          </div>
        </td>

        <td className="hidden md:table-cell p-4">
          <div className="flex items-center gap-2">
            {statusConfig.icon}
            <span className={`text-sm font-medium ${statusConfig.text}`}>
              {item.etat.replace("_", " ")}
            </span>
          </div>
        </td>

        <td className="hidden lg:table-cell p-4">
          <div className="flex items-center gap-2 text-sm text-gray-600">
            <FiClock className="w-4 h-4" />
            <span>{new Date(item.dateInt).toLocaleDateString('fr-FR')}</span>
          </div>
        </td>

        <td className="hidden md:table-cell p-4">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-full bg-blue-50 flex items-center justify-center text-blue-600">
              <FiUser className="w-4 h-4" />
            </div>
            <span className="text-sm text-gray-600">{item.technicien.user.nom}</span>
          </div>
        </td>


        <td className="p-4">
          <div className="flex justify-end items-center gap-2">
            <Link href={`/dashboard/list/intervention/${item.idInterv}`}>
              <button className="p-2 rounded-lg bg-gray-100 hover:bg-blue-100 hover:text-blue-600 transition-colors text-gray-600">
                <FiEye className="w-4 h-4" />
              </button>
            </Link>
            {user?.publicMetadata.role == "responsable" && (
              <button >
                <FormModel table="Intervention" type="delete" id={item.idInterv} />
              </button>
            )}
          </div>
        </td>
      </tr>
    );
  };

  const { page, search, etat, ...queryParams } = searchParams;

  const p = page ? parseInt(page) : 1;
  const query: Prisma.InterventionWhereInput = {};

  if (search) {
    query.OR = [
      { Titre: { contains: search, mode: "insensitive" } },
      { technicien : {
        user : {
          nom : {contains: search, mode: "insensitive"}
        }
      }}
    ];
  }

  if (etat) {
    query.etat = { equals: etat };
  }

  if (queryParams) {
    for (const [key, value] of Object.entries(queryParams)) {
      if (value !== undefined) {
        switch (key) {
          case "idTechnicien":
            query.idTechnicien = { equals: value };
            break;
          case "idE":
            query.technicien = {
              is: {
                user: {
                  is: {
                    etablissement: {
                      idE: { equals: value },
                    },
                  },
                },
              },
            };
            break;
          default:
            break;
        }
      }
    }
  }

  if (role === "technicien") {
    query.technicien = {
      userId: currentUserId,
    };
  } else if (role === "responsable") {
    const responsable = await prisma.user.findUnique({
      where: { id: currentUserId },
    });
    if (responsable?.idE) {
      query.etablissement = {
        idE: responsable.idE,
      };
    }
  }

  const [interventions, count] = await prisma.$transaction([
    prisma.intervention.findMany({
      where: query,
      include: {
        technicien: {
          include: {
            user: {
              include: {
                etablissement: true,
              },
            },
          },
        },
        reclamation: {
          select: { 
            idRec: true,
            Titre: true
          },
        },
      },
      take: ITEM_PER_PAGE,
      skip: (p - 1) * ITEM_PER_PAGE,
    }),
    prisma.intervention.count({ where: query }),
  ]);

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
      {/* Header */}
      <div className="px-6 py-5 border-b border-gray-100 bg-gradient-to-r from-blue-50 to-white">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Gestion des Interventions</h1>
            <p className="text-sm text-gray-600">
              Suivi et gestion des interventions techniques
            </p>
          </div>
          
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative">
              <TableSearch />
            </div>
            
            {/* Filter and Add buttons container */}
                     <div className="flex items-center gap-2">
                       {/* Specialty filter dropdown */}
                       <div className="relative group">
                         <button className="flex items-center gap-1 p-2.5 rounded-lg bg-white border border-blue-200 hover:bg-blue-50 transition-colors text-[#57709d] shadow-sm hover:shadow-md">
                           <FiFilter className="w-4 h-4" />
                           <FiChevronDown className="w-4 h-4 transition-transform group-hover:rotate-180" />
                           <span className="sr-only">Filtrer par etat</span>
                         </button>
             
                         <div className="fixed z-50 hidden group-hover:block mt-1 w-56 rounded-md bg-white shadow-lg border border-gray-200 transform translate-x-[-50%]">
                           <div className="py-1">
                             <Link
                               href="?"
                               className="block px-4 py-2 text-sm text-gray-700 hover:bg-blue-50"
                             >
                               Touts les etats
                             </Link>
                             {Object.entries({
                               En_cours: "En cours",
                               En_attente: "En attente",
                               Resolu: "Resolu",
                             }).map(([value, label]) => (
                               <Link
                                 key={value}
                                 href={`?etat=${value}`}
                                 className={`block px-4 py-2 text-sm ${
                                   searchParams.etat === value
                                     ? "bg-blue-100 text-[#57709d]"
                                     : "text-gray-700 hover:bg-blue-50"
                                 }`}
                               >
                                 {label}
                               </Link>
                             ))}
                           </div>
                         </div>
                       </div>
          </div>
        </div>
      </div>
      </div>

      {/* Table */}
      <Table 
        columns={columns} 
        renderRow={renderRow} 
        data={interventions}
      />

      {/* Pagination */}
      <div className="px-6 py-4 border-t border-gray-100">
        <Pagination page={p} count={count} />
      </div>
    </div>
  );
};

export default InterventionPageList;