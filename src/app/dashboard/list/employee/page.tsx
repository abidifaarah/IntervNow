import FormContainer from "@/components/FormContainer";
import FormModel from "@/components/FormModel";
import Pagination from "@/components/Pagination";
import Table from "@/components/Table";
import TableSearch from "@/components/TableSearch";
import prisma from "@/lib/prisma";
import { ITEM_PER_PAGE } from "@/lib/settings";
import { getUserInfo } from "@/lib/utils";
import { currentUser } from "@clerk/nextjs/server";
import { Prisma, User } from "@prisma/client";
import Image from "next/image";
import Link from "next/link";
import { 
  FiEye, 
  FiFilter, 
  FiUser, 
  FiMail, 
  FiKey, 
  FiBriefcase, 
  FiHome, 
  FiChevronDown,
  FiUsers,
  FiSettings,
  FiMapPin,
  FiX
} from "react-icons/fi";

type PersonnelList = User & {
  personnel: {
    fonction: String;
  };
  etablissement: {
    Nom: String;
  };
  bureau: {
    numero: String;
  };
};

const columns = [
  {
    header: "Informations Employé",
    accessor: "info",
    className: "w-1/4",
    icon: <FiUser className="mr-2 text-blue-600" />,
  },
  {
    header: "Email",
    accessor: "Email",
    className: "hidden md:table-cell w-1/4",
    icon: <FiMail className="mr-2 text-blue-600" />,
  },
  {
    header: "Mot de passe",
    accessor: "Mot de passe",
    className: "hidden lg:table-cell w-1/6",
    icon: <FiKey className="mr-2 text-blue-600" />,
  },
  {
    header: "Fonction",
    accessor: "Fonction",
    className: "hidden lg:table-cell w-1/5",
    icon: <FiBriefcase className="mr-2 text-blue-600" />,
  },
  {
    header: "Bureau",
    accessor: "Bureau",
    className: "hidden lg:table-cell w-1/6",
    icon: <FiHome className="mr-2 text-blue-600" />,
  },
];

const FilterDropdown = ({ searchParams }: { searchParams: any }) => {
  const functionColors = {
    Assistant_Administratif: {
      label: "Assistant Administratif",
      color: "bg-blue-500",
      lightBg: "bg-blue-50",
      textColor: "text-blue-700",
      borderColor: "border-blue-200"
    },
    Comptable: {
      label: "Comptable", 
      color: "bg-emerald-500",
      lightBg: "bg-emerald-50",
      textColor: "text-emerald-700",
      borderColor: "border-emerald-200"
    },
    Controleur_de_Gestion: {
      label: "Contrôleur de Gestion",
      color: "bg-purple-500",
      lightBg: "bg-purple-50",
      textColor: "text-purple-700",
      borderColor: "border-purple-200"
    },
    Developpeur: {
      label: "Développeur",
      color: "bg-orange-500",
      lightBg: "bg-orange-50",
      textColor: "text-orange-700",
      borderColor: "border-orange-200"
    },
    Responsable_de_Production: {
      label: "Responsable de Production",
      color: "bg-red-500",
      lightBg: "bg-red-50",
      textColor: "text-red-700",
      borderColor: "border-red-200"
    },
    Charge_de_Clientele: {
      label: "Chargé de Clientèle",
      color: "bg-pink-500",
      lightBg: "bg-pink-50",
      textColor: "text-pink-700",
      borderColor: "border-pink-200"
    },
    Responsable_Qualite: {
      label: "Responsable Qualité",
      color: "bg-indigo-500",
      lightBg: "bg-indigo-50",
      textColor: "text-indigo-700",
      borderColor: "border-indigo-200"
    },
  };

  return (
    <div className="relative group">
      <button className="flex items-center gap-2 px-4 py-2.5 rounded-lg bg-white border border-slate-300 hover:border-blue-400 hover:bg-blue-50 transition-all duration-200 text-slate-700 shadow-sm hover:shadow-md">
        <FiFilter className="w-4 h-4 text-blue-600" />
        <span className="text-sm font-medium">Filtrer</span>
        <FiChevronDown className="w-4 h-4 transition-transform group-hover:rotate-180 duration-200 text-slate-500" />
      </button>

      {/* Enhanced dropdown */}
      <div className="absolute top-full right-0 mt-2 w-80 opacity-0 invisible group-hover:opacity-100 group-hover:visible group-focus-within:opacity-100 group-focus-within:visible transition-all duration-200 z-[100]">
        <div className="bg-white rounded-xl shadow-xl border border-stone-200 overflow-hidden">
          <div className="p-1">
            {/* Header */}
            <div className="px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider border-b border-slate-100 bg-gradient-to-r from-slate-50 to-blue-50">
              <div className="flex items-center gap-2">
                <FiFilter className="w-3 h-3 text-blue-600" />
                Filtrer par fonction
              </div>
            </div>
            
            {/* All functions option */}
            <Link
              href="?"
              className="flex items-center gap-3 px-4 py-3 text-sm text-slate-700 hover:bg-slate-50 rounded-lg transition-colors duration-200 mt-2 mx-2 focus:bg-slate-50 focus:outline-none"
            >
              <div className="w-3 h-3 bg-slate-400 rounded-full" />
              <span className="font-medium">Toutes les fonctions</span>
            </Link>
            
            {/* Function options */}
            {Object.entries(functionColors).map(([value, config]) => (
              <Link
                key={value}
                href={`?fonction=${value}`}
                className={`flex items-center gap-3 px-4 py-3 text-sm rounded-lg transition-all duration-200 mx-2 focus:outline-none ${
                  searchParams.fonction === value
                    ? `${config.lightBg} ${config.textColor} font-semibold ${config.borderColor} border transform scale-[1.02]`
                    : "text-slate-700 hover:bg-slate-50 hover:translate-x-1"
                }`}
              >
                <div className={`w-3 h-3 ${config.color} rounded-full shadow-sm`} />
                <span className="font-medium">{config.label}</span>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

const PersonnelPageList = async ({
  searchParams,
}: {
  searchParams: { [key: string]: string | undefined };
}) => {
  const { role, currentUserId } = await getUserInfo();
  const user = await currentUser();

  const renderRow = (item: PersonnelList) => (
    <tr
      key={item.id}
      className="border-b border-slate-100 hover:bg-gradient-to-r hover:from-blue-50 hover:to-slate-50 transition-all duration-300 group"
    >
      <td className="p-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center shadow-sm group-hover:shadow-md transition-all duration-300">
            <FiUser className="w-5 h-5 text-white" />
          </div>
          <div className="flex flex-col">
            <h3 className="font-semibold text-slate-900 group-hover:text-blue-700 transition-colors duration-300">
              {item.nom}
            </h3>
          </div>
        </div>
      </td>

      <td className="hidden md:table-cell p-4">
        <div className="flex items-center text-sm">
          <div className="w-8 h-8 rounded-lg bg-emerald-100 flex items-center justify-center mr-3 group-hover:bg-emerald-200 transition-colors duration-300">
            <FiMail className="text-emerald-600 w-4 h-4" />
          </div>
          <span className="text-slate-700 group-hover:text-emerald-700 transition-colors duration-300">{item.email}</span>
        </div>
      </td>

      <td className="hidden lg:table-cell p-4">
        <div className="flex items-center text-sm">
          <div className="w-8 h-8 rounded-lg bg-orange-100 flex items-center justify-center mr-3 group-hover:bg-orange-200 transition-colors duration-300">
            <FiKey className="text-orange-600 w-4 h-4" />
          </div>
          <span className="font-mono text-xs bg-slate-100 px-3 py-1.5 rounded-lg text-slate-600 group-hover:bg-orange-50 group-hover:text-orange-700 transition-all duration-300">
            {item.mot_de_passe}
          </span>
        </div>
      </td>
      
      <td className="hidden lg:table-cell p-4">
        <div className="flex items-center text-sm">
          <div className="w-8 h-8 rounded-lg bg-purple-100 flex items-center justify-center mr-3 group-hover:bg-purple-200 transition-colors duration-300">
            <FiBriefcase className="text-purple-600 w-4 h-4" />
          </div>
          <span className="bg-slate-100 text-slate-700 px-3 py-1.5 rounded-lg text-xs font-medium group-hover:bg-purple-50 group-hover:text-purple-700 transition-all duration-300">
            {item.personnel?.fonction?.replace(/_/g, ' ') || 'Non défini'}
          </span>
        </div>
      </td>

      <td className="hidden lg:table-cell p-4">
        <div className="flex items-center text-sm">
          <div className="w-8 h-8 rounded-lg bg-pink-100 flex items-center justify-center mr-3 group-hover:bg-pink-200 transition-colors duration-300">
            <FiHome className="text-pink-600 w-4 h-4" />
          </div>
          <span className="font-medium">
            {item.bureau?.numero ? (
              <span className="inline-flex items-center px-3 py-1.5 rounded-lg text-xs font-medium bg-blue-50 text-blue-700 border border-blue-200 group-hover:bg-blue-100 transition-all duration-300">
                {item.bureau.numero}
              </span>
            ) : (
              <span className="inline-flex items-center px-3 py-1.5 rounded-lg text-xs font-medium bg-slate-100 text-slate-600 group-hover:bg-slate-200 transition-all duration-300">
                Non assigné
              </span>
            )}
          </span>
        </div>
      </td>

       <td className="p-6">
        <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
           {user?.publicMetadata.role == "directeur" && (
            <>
              <FormContainer table="Personnel" type="update" data={item} />
              <FormModel table="Personnel" type="delete" id={item.id} />
            </>
          )}
        </div>
      </td>
    </tr>
  );

  const { page, search, ...queryParams } = searchParams;
  const p = page ? parseInt(page) : 1;
  
  // Base query for personnel users
  const query: Prisma.UserWhereInput = {
    role: "Personnel",
    personnel: { isNot: null },
  };
  
  // Search functionality
  if (search) {
    query.OR = [
      { nom: { contains: search, mode: "insensitive" } },
      { email: { contains: search, mode: "insensitive" } },
    ];
  }

  // Function filter - Fixed implementation
  if (queryParams.fonction) {
    query.personnel = {
      ...query.personnel,
      is: {
        fonction: { equals: queryParams.fonction },
      }
    };
  }

  // Establishment filter
  if (queryParams.idE) {
    query.idE = { equals: queryParams.idE };
  }

  // Role-based filtering for directeur
  if (role === "directeur") {
    const directeur = await prisma.user.findUnique({
      where: { id: currentUserId },
      select: { idE: true }
    });
    if (directeur?.idE) {
      query.idE = directeur.idE;
    }
  }

  const [personnels, count] = await prisma.$transaction([
    prisma.user.findMany({
      where: query,
      include: {
        personnel: {
          select: {
            fonction: true,
          },
        },
        etablissement: {
          select: {
            Nom: true,
            idE: true,
          },
        },
        bureau: {
          select: { numero: true },
        },
      },
      take: ITEM_PER_PAGE,
      skip: (p - 1) * ITEM_PER_PAGE,
      orderBy: { nom: 'asc' },
    }),
    prisma.user.count({
      where: query,
    }),
  ]);

  const functionLabels = {
    Assistant_Administratif: "Assistant Administratif",
    Comptable: "Comptable",
    Controleur_de_Gestion: "Contrôleur de Gestion",
    Developpeur: "Développeur",
    Responsable_de_Production: "Responsable de Production",
    Charge_de_Clientele: "Chargé de Clientèle",
    Responsable_Qualite: "Responsable Qualité",
  };

  return (
    <div className="bg-white rounded-xl shadow-lg border border-slate-200 overflow-hidden">
      {/* Professional Header with subtle gradient */}
      <div className="px-6 py-5 border-b border-slate-200 bg-gradient-to-r from-slate-50 via-white to-blue-50">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="bg-gradient-to-br from-blue-500 to-blue-600 text-white p-3 rounded-xl shadow-md">
              <FiBriefcase className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-slate-900">
                Gestion du Personnel Administratif
              </h1>
              <p className="text-sm text-slate-600 mt-1 font-medium">
                Visualisez et gérez l'ensemble des personnels de votre établissement
              </p>
              
              {/* Active filter indicator */}
              {searchParams.fonction && (
              <div className="mt-2 flex items-center gap-2">
                  <span className="text-xs text-slate-500 font-medium">Filtré par:</span>
                  <span className="inline-flex items-center px-3 py-1.5 rounded-full text-xs font-semibold bg-blue-50 text-blue-700 border border-blue-200 shadow-sm">
                    {functionLabels[searchParams.fonction as keyof typeof functionLabels]}
                  </span>
                  <Link
                    href="?"
                    className="inline-flex items-center gap-1 px-2 py-1 rounded-md text-xs font-medium text-red-600 hover:text-red-700 hover:bg-red-50 transition-colors duration-200"
                  >
                    <FiX className="w-3 h-3" />
                    Effacer
                  </Link>
                </div>
              )}
            </div>
          </div>

          <div className="flex items-center gap-3">
            {/* Search */}
            <div className="relative">
              <TableSearch />
            </div>

            {/* Controls */}
            <div className="flex items-center gap-2 relative z-50">
              {/* Filter dropdown */}
              <FilterDropdown searchParams={searchParams} />

              {/* Add personnel button */}
              {user?.publicMetadata.role == "directeur" && (
                <div className="relative z-40">
                  <FormContainer table="Personnel" type="create" />
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Table Container */}
      <div className="overflow-hidden">
        <Table columns={columns} renderRow={renderRow} data={personnels} />
      </div>

      {/* Footer with subtle gradient */}
      <div className="px-6 py-4 border-t border-slate-200 bg-gradient-to-r from-slate-50 to-blue-50">
       
          <Pagination page={p} count={count} />
      </div>
    </div>
  );
};

export default PersonnelPageList;