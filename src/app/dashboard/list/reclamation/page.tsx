import FormContainer from "@/components/FormContainer";
import FormModel from "@/components/FormModel";
import Pagination from "@/components/Pagination";
import Table from "@/components/Table";
import TableSearch from "@/components/TableSearch";
import prisma from "@/lib/prisma";
import { ITEM_PER_PAGE } from "@/lib/settings";
import { getUserInfo } from "@/lib/utils";
import { currentUser } from "@clerk/nextjs/server";
import { Prisma, Reclamation } from "@prisma/client";
import Link from "next/link";
import { FiFilter, FiPlus, FiEye, FiTrash2, FiAlertTriangle, FiClock, FiCheckCircle, FiXCircle, FiChevronDown } from "react-icons/fi";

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

const statusColors: Record<string, { bg: string; text: string; icon: JSX.Element }> = {
  En_attente: {
    bg: "bg-amber-50",
    text: "text-amber-600",
    icon: <FiClock className="w-4 h-4 mr-1" />
  },
  En_cours: {
    bg: "bg-blue-50",
    text: "text-blue-600",
    icon: <FiAlertTriangle className="w-4 h-4 mr-1" />
  },
  Resolu: {
    bg: "bg-emerald-50",
    text: "text-emerald-600",
    icon: <FiCheckCircle className="w-4 h-4 mr-1" />
  },
  Rejeter: {
    bg: "bg-rose-50",
    text: "text-rose-600",
    icon: <FiXCircle className="w-4 h-4 mr-1" />
  },
};

const columns = [
  {
    header: "Informations",
    accessor: "info",
    className: "min-w-[220px]",
  },
  {
    header: "Statut",
    accessor: "etat",
    className: "hidden md:table-cell",
  },
  {
    header: "Type",
    accessor: "Type",
    className: "hidden lg:table-cell",
  },
  {
    header: "Date",
    accessor: "dateR",
    className: "hidden lg:table-cell",
  },
  {
    header: "Équipement",
    accessor: "Equipement",
    className: "hidden lg:table-cell",
  },
  {
    header: "Bureau",
    accessor: "Bureau",
    className: "hidden lg:table-cell",
  },
  
];

const ReclamationPageList = async ({
  searchParams,
}: {
  searchParams: { [key: string]: string | undefined };
}) => {
  const { role, currentUserId } = await getUserInfo();
  const user = await currentUser();

  const renderRow = (item: ReclamationList) => {
    const status = statusColors[item.etat] || { bg: "bg-gray-50", text: "text-gray-600", icon: null };
    
    return (
      <tr 
        key={item.idRec} 
        className="border-b border-gray-100 hover:bg-[#FFF5F5] transition-colors group"
      >
        <td className="p-4">
          <div className="flex items-center gap-3">
            <div className={`w-2 h-10 rounded-full ${status.bg.replace("bg-", "bg-")}`}></div>
            <div className="flex flex-col">
              <h3 className="font-medium text-gray-900 group-hover:text-[#E74C3C] transition-colors">
                {item.Titre}
              </h3>
            </div>
          </div>
        </td>
        
        <td className="hidden md:table-cell p-4">
          <div className={`flex items-center px-2.5 py-1 rounded-full text-xs font-medium ${status.bg} ${status.text}`}>
            {status.icon}
            {item.etat.replace("_", " ")}
          </div>
        </td>
       
        <td className="hidden lg:table-cell p-4">
          <span className="text-sm text-gray-600">{item.Type}</span>
        </td>
        
        <td className="hidden lg:table-cell p-4">
          <div className="flex items-center gap-2 text-sm text-gray-600">
            <span>{item.DateR.toISOString().split('T')[0]}</span>
          </div>
        </td>
        
        <td className="hidden lg:table-cell p-4 text-sm text-gray-600">
          {item.equipement.type}
        </td>
        
        <td className="hidden lg:table-cell p-4 text-sm text-gray-600">
          {item.personnel.user.bureau.numero}
        </td>
        
        <td className="p-4">
          <div className="flex items-center gap-2">
            <Link href={`/dashboard/list/reclamation/${item.idRec}`}>
              <button className="w-8 h-8 flex items-center justify-center rounded-full bg-gray-100 hover:bg-[#E74C3C] hover:text-white transition-colors text-gray-600">
                <FiEye className="w-4 h-4" />
              </button>
            </Link>
            {user?.publicMetadata.role == "responsable" && (
              <button className="w-8 h-8 flex items-center justify-center rounded-full bg-gray-100 hover:bg-rose-500 hover:text-white transition-colors text-gray-600">
                <FormModel table="Reclamation" type="delete" id={item.idRec} />
              </button>
            )}
          </div>
        </td>
      </tr>
    );
  };

  const { page, search, etat, ...queryParams } = searchParams;
  const p = page ? parseInt(page) : 1;

  const query: Prisma.ReclamationWhereInput = {};

  if (search) {
    query.OR = [
      { Titre: { contains: search, mode: "insensitive" } },
    ];
  }

  if (etat) {
    query.etat = { equals: etat };
  }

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

  // Role conditions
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
    <div className="space-y-6">
      {/* Formulaire de création - maintenant en pleine largeur */}
      
      {/* Tableau principal */}
      <div className="bg-white rounded-2xl shadow-xl border border-gray-200/70 overflow-hidden px-7 py-5 border-b ">
        {/* En-tête avec effet de verre */}
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-5">
            <div>
              <h1 className="text-2xl font-bold text-gray-900 flex items-center">
                <FiAlertTriangle className="w-6 h-6 text-[#E3170A] mr-3" />
                Tableau des Réclamations
              </h1>
              <p className="text-sm text-gray-600 mt-1.5">
                Visualisation et gestion des demandes en cours
              </p>
            </div>
            
            <div className="flex flex-col sm:flex-row gap-3">
              <div className="relative">
                <TableSearch/>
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
                    Rejeter: "Rejeter",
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
              {user?.publicMetadata.role == "personnel" && (
        <div >
          <FormContainer 
            table="Reclamation" 
            type="create" 
          />
        </div>
      )}
            </div>
          </div>
          </div>

        {/* Tableau */}
        <div className="overflow-x-auto">
          <Table
            columns={columns}
            renderRow={renderRow}
            data={reclamations}
          />
        </div>

        {/* Pagination avec effet de verre */}
        <div className="px-7 py-4 border-t border-gray-200/70 bg-white/80 backdrop-blur-lg">
          <Pagination page={p} count={count} />
        </div>
      </div>
    </div>
  );
};

export default ReclamationPageList;