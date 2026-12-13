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
  FiFilter,
  FiEye,
  FiTool,
  FiCpu,
  FiKey,
  FiMail,
  FiHome,
  FiChevronDown,
  FiUsers,
  FiSearch,
  FiPlus,
} from "react-icons/fi";

type TechnicienList = User & {
  technicien: {
    specialite: String;
  };
  etablissement: {
    Nom: String;
    idE: number;
  };
  bureau: {
    numero: String;
  };
};

const columns = [
  {
    header: "Informations",
    accessor: "info",
    className: "w-1/4 min-w-[200px]",
    icon: <FiTool className="mr-2 text-emerald-600" />,
  },
  {
    header: "Email",
    accessor: "Email",
    className: "hidden md:table-cell w-1/4 min-w-[180px]",
    icon: <FiMail className="mr-2 text-emerald-600" />,
  },
  {
    header: "Mot de passe",
    accessor: "Mot de passe",
    className: "hidden lg:table-cell w-1/6 min-w-[140px]",
    icon: <FiKey className="mr-2 text-blue-600" />,
  },
  {
    header: "Spécialité",
    accessor: "Spécialité",
    className: "hidden lg:table-cell w-1/4 min-w-[160px]",
    icon: <FiCpu className="mr-2 text-blue-600" />,
  },
  {
    header: "Bureau",
    accessor: "Bureau",
    className: "hidden lg:table-cell w-1/6 min-w-[120px]",
    icon: <FiHome className="mr-2 text-blue-600" />,
  },
];

// Composant client pour le dropdown de filtrage
const FilterDropdown = ({ searchParams }: { searchParams: any }) => {
  return (
    <div className="relative group">
      <button className="flex items-center gap-2 px-3 py-2 rounded-lg bg-white border border-gray-300 hover:bg-gray-50 transition-colors text-gray-700 shadow-sm whitespace-nowrap">
        <FiFilter className="w-4 h-4" />
        <span className="text-sm">Filtrer</span>
        <FiChevronDown className="w-4 h-4 transition-transform group-hover:rotate-180 duration-200" />
      </button>

      {/* Menu dropdown avec focus-within pour maintenir l'ouverture */}
      <div className="absolute top-full right-0 mt-2 w-80 opacity-0 invisible group-hover:opacity-100 group-hover:visible group-focus-within:opacity-100 group-focus-within:visible transition-all duration-200 z-[100]">
        <div className="bg-white rounded-lg shadow-xl border border-gray-200 overflow-hidden">
          <div className="p-1">
            <div className="px-3 py-2 text-xs font-medium text-gray-500 uppercase tracking-wide border-b border-gray-100">
              Filtrer par spécialité
            </div>
            <Link
              href="?"
              className="flex items-center gap-3 px-3 py-2 text-sm text-gray-700 hover:bg-gray-50 rounded-md transition-colors mt-1 focus:bg-gray-50 focus:outline-none"
            >
              <div className="w-2 h-2 bg-gray-400 rounded-full" />
              Toutes les spécialités
            </Link>
            {Object.entries({
              Reseaux_et_telecommunications: {
                label: "Réseaux et télécommunications",
                color: "bg-blue-500"
              },
              Support_et_assistance_informatique: {
                label: "Support informatique", 
                color: "bg-green-500"
              },
              Systemes_et_serveurs: {
                label: "Systèmes et serveurs",
                color: "bg-purple-500"
              },
              Securite_informatique: {
                label: "Sécurité informatique",
                color: "bg-red-500"
              },
            }).map(([value, {label, color}]) => (
              <Link
                key={value}
                href={`?specialite=${value}`}
                className={`flex items-center gap-3 px-3 py-2 text-sm rounded-md transition-colors focus:bg-gray-50 focus:outline-none ${
                  searchParams.specialite === value
                    ? "bg-blue-50 text-blue-800 font-medium"
                    : "text-gray-700 hover:bg-gray-50"
                }`}
              >
                <div className={`w-2 h-2 ${color} rounded-full`} />
                {label}
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

const TechnicienPageList = async ({
  searchParams,
}: {
  searchParams: { [key: string]: string | undefined };
}) => {
  const { role, currentUserId } = await getUserInfo();
  const user = await currentUser();

  const renderRow = (item: TechnicienList) => (
    <tr
      key={item.id}
      className="group border-b border-gray-100/60 hover:bg-gradient-to-r hover:from-emerald-50/50 hover:to-blue-50/30 transition-all duration-300 ease-out hover:shadow-sm"
    >
      <td className="p-5">
        <div className="flex items-center gap-4">
          <div className="relative">
            <div className="w-3 h-12 rounded-full bg-gradient-to-b from-emerald-500 to-emerald-600 group-hover:from-emerald-600 group-hover:to-emerald-700 transition-all duration-300 shadow-sm" />
            <div className="absolute -top-1 -left-1 w-5 h-5 rounded-full bg-emerald-100 group-hover:bg-emerald-200 transition-colors duration-300 opacity-0 group-hover:opacity-100" />
          </div>
          <div className="flex flex-col">
            <h3 className="font-semibold text-gray-800 group-hover:text-emerald-700 transition-colors duration-300 text-base">
              {item.nom}
            </h3>
            <span className="text-xs text-gray-500 font-medium uppercase tracking-wide">
              Technicien
            </span>
          </div>
        </div>
      </td>
      <td className="hidden lg:table-cell p-5">
        <div className="flex items-center text-sm text-gray-600 group-hover:text-gray-700 transition-colors duration-300">
          <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-blue-100 group-hover:bg-blue-200 transition-colors duration-300 mr-3">
            <FiMail className="text-blue-600 w-4 h-4" />
          </div>
          <span className="font-medium">{item.email}</span>
        </div>
      </td>
      <td className="hidden lg:table-cell p-5">
        <div className="flex items-center text-sm text-gray-600 group-hover:text-gray-700 transition-colors duration-300">
          <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-purple-100 group-hover:bg-purple-200 transition-colors duration-300 mr-3">
            <FiKey className="text-purple-600 w-4 h-4" />
          </div>
          <span className="font-mono text-xs bg-gray-100 px-2 py-1 rounded-md group-hover:bg-gray-200 transition-colors duration-300">
            {item.mot_de_passe}
          </span>
        </div>
      </td>
      <td className="hidden lg:table-cell p-5">
        <div className="flex items-center text-sm text-gray-600 group-hover:text-gray-700 transition-colors duration-300">
          <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-orange-100 group-hover:bg-orange-200 transition-colors duration-300 mr-3">
            <FiCpu className="text-orange-600 w-4 h-4" />
          </div>
          <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-emerald-100 text-emerald-800 group-hover:bg-emerald-200 transition-colors duration-300">
            {item.technicien?.specialite}
          </span>
        </div>
      </td>
      <td className="hidden lg:table-cell p-5">
        <div className="flex items-center text-sm text-gray-600 group-hover:text-gray-700 transition-colors duration-300">
          <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-indigo-100 group-hover:bg-indigo-200 transition-colors duration-300 mr-3">
            <FiHome className="text-indigo-600 w-4 h-4" />
          </div>
          <span className="font-medium">
            {item.bureau?.numero ? (
              <span className="inline-flex items-center px-2 py-1 rounded-md text-xs font-medium bg-indigo-100 text-indigo-800 group-hover:bg-indigo-200 transition-colors duration-300">
               {item.bureau.numero}
              </span>
            ) : (
              <span className="inline-flex items-center px-2 py-1 rounded-md text-xs font-medium bg-gray-100 text-gray-600 group-hover:bg-gray-200 transition-colors duration-300">
                Non assigné
              </span>
            )}
          </span>
        </div>
      </td>
      <td className="p-5">
        <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
          {user?.publicMetadata.role == "directeur" && (
            <>
              <FormContainer table="Technicien" type="update" data={item} />
              <FormModel table="Technicien" type="delete" id={item.id} />
            </>
          )}
        </div>
      </td>
    </tr>
  );

  const { page, search, ...queryParams } = searchParams;
  const p = page ? parseInt(page) : 1;
  
  // Construction de la requête avec correction
  const query: Prisma.UserWhereInput = {
    role: "Technicien",
    technicien: { isNot: null },
  };

  if (search) {
    query.OR = [
      { nom: { contains: search, mode: "insensitive" } },
      { email: { contains: search, mode: "insensitive" } },
    ];
  }

  // Correction du filtrage par spécialité
  if (queryParams.specialite) {
    query.technicien = {
      ...query.technicien,
      is : {
      specialite: { equals: queryParams.specialite },}
    };
  }

  // Autres filtres
  if (queryParams) {
    for (const [key, value] of Object.entries(queryParams)) {
      if (value !== undefined) {
        switch (key) {
          case "idE":
            query.idE = value;
            break;
          case "idB":
            query.idB = value;
            break;
        }
      }
    }
  }

  // Filtrage par rôle
  if (role === "responsable") {
    const responsable = await prisma.user.findUnique({
      where: { id: currentUserId },
    });
    if (responsable?.idE) {
      query.idE = responsable.idE;
    }
  } else if (role === "directeur") {
    const directeur = await prisma.user.findUnique({
      where: { id: currentUserId },
    });
    if (directeur?.idE) {
      query.idE = directeur.idE;
    }
  }

  const [techniciens, count] = await prisma.$transaction([
    prisma.user.findMany({
      where: query,
      include: {
        technicien: {
          select: {
            specialite: true,
          },
        },
        etablissement: {
          select: {
            Nom: true,
            idE: true,
          },
        },
        bureau: {
          select: {
            numero: true,
            idB: true,
          },
        },
      },
      take: ITEM_PER_PAGE,
      skip: (p - 1) * ITEM_PER_PAGE,
    }),
    prisma.user.count({
      where: query,
    }),
  ]);

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
      {/* Header */}
      <div className="px-6 py-5 border-b border-gray-200 bg-gray-50">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-3">
              <div className="bg-blue-600 text-white p-2 rounded-lg">
                <FiTool className="w-5 h-5" />
              </div>
              <span>Gestion des Techniciens</span>
              <span className="bg-blue-100 text-blue-800 text-sm font-medium px-2 py-1 rounded-full">
                {count}
              </span>
            </h1>
            <p className="text-sm text-gray-600 mt-2">
              Visualisez et gérez l'ensemble des techniciens de maintenance
            </p>
            {/* Indicateur de filtre actif */}
            {searchParams.specialite && (
              <div className="mt-2 flex items-center gap-2">
                <span className="text-xs text-gray-500">Filtré par:</span>
                <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                  {Object.entries({
                    Reseaux_et_telecommunications: "Réseaux et télécommunications",
                    Support_et_assistance_informatique: "Support informatique",
                    Systemes_et_serveurs: "Systèmes et serveurs",
                    Securite_informatique: "Sécurité informatique",
                  }).find(([key]) => key === searchParams.specialite)?.[1]}
                </span>
                <Link
                  href="?"
                  className="text-xs text-gray-500 hover:text-gray-700 underline"
                >
                  Effacer
                </Link>
              </div>
            )}
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            {/* Barre de recherche */}
            <div className="relative min-w-[280px]">
              <TableSearch />
            </div>

            {/* Conteneur des boutons */}
            <div className="flex items-center gap-2 relative z-50">
              {/* Filtre par spécialité */}
              <FilterDropdown searchParams={searchParams} />

              {/* Bouton d'ajout */}
              {user?.publicMetadata.role == "directeur" && (
                <div className="relative z-50">
                  <FormContainer table="Technicien" type="create" />
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Tableau */}
      <div className="overflow-x-auto">
        <div className="min-w-full">
          <Table columns={columns} renderRow={renderRow} data={techniciens} />
        </div>
      </div>

      {/* Pagination */}
      <div className="px-6 py-4 border-t border-gray-200 bg-gray-50">
        <Pagination page={p} count={count} />
      </div>
    </div>
  );
};

export default TechnicienPageList;