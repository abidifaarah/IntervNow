import FormContainer from "@/components/FormContainer";
import FormModel from "@/components/FormModel";
import Pagination from "@/components/Pagination";
import TableSearch from "@/components/TableSearch";
import prisma from "@/lib/prisma";
import { ITEM_PER_PAGE } from "@/lib/settings";
import { getUserInfo } from "@/lib/utils";
import { currentUser } from "@clerk/nextjs/server";
import { Bureau, Equipement, Personnel, User, Prisma } from "@prisma/client";
import Link from "next/link";
import { 
  FiFilter, FiEye, FiUsers, 
  FiHardDrive, FiHome, FiMapPin, 
  FiCpu, FiUser, FiPlus, FiLayers, 
  FiChevronDown
} from "react-icons/fi";

type BureauList = Bureau & {
  equipements: Equipement[];
  users: (User & { personnel?: Personnel })[];
  etablissement: {
    idE: String;
    Nom: String;
  };
};

export const BureauPageList = async ({
  searchParams,
}: {
  searchParams: { [key: string]: string | undefined };
}) => {
  const { role,  currentUserId } = await getUserInfo();
  const user = await currentUser();

  const { page, search, type, ...queryParams } = searchParams;
  const p = page ? parseInt(page) : 1;
  const query: Prisma.BureauWhereInput = {};

  if (search) {
    // Try to convert search string to number
    const searchNumber = Number(search);
    
    if (!isNaN(searchNumber)) {
      // If search is a valid number, do exact match
      query.numero = { equals: searchNumber };
    } else {
      // If search is not a valid number, return empty results
      query.numero = { equals: -1 }; // No matches since it's not a number
    }
  }

  if (type) {
    query.type = { equals: type };
  }
  if (queryParams) {
    for (const [key, value] of Object.entries(queryParams)) {
      if (value !== undefined) {
        switch (key) {
          case "idE":
            query.etablissement = {
              is: {
                idE: { equals: value },
              },
            };
            break;
        }
      }
    }
  }

  if (role === "directeur") {
    const directeur = await prisma.user.findUnique({
      where: { id: currentUserId },
      select: { idE: true },
    });
    if (directeur?.idE) {
      query.etablissement = {
        idE: directeur.idE,
      };
    }
  }

  const [bureaux, count] = await prisma.$transaction([
    prisma.bureau.findMany({
      where: query,
      include: {
        equipements: {
          select: {
            idEq: true,
            type: true,
            numero_serie: true,
          },
        },
        users: {
          select: {
            id: true,
            nom: true,
            role: true,
            personnel: true,
          },
        },
        etablissement: {
          select: {
            Nom: true,
            idE: true,
          },
        },
      },
      take: ITEM_PER_PAGE,
      skip: (p - 1) * ITEM_PER_PAGE,
    }),
    prisma.bureau.count({ where: query }),
  ]);

  // Color variants for different bureau types
  const typeColors: Record<string, string> = {
    "Standard": "bg-emerald-100 text-emerald-800",
    "Direction": "bg-purple-100 text-purple-800",
    "Réunion": "bg-amber-100 text-amber-800",
    "Technique": "bg-blue-100 text-blue-800",
    "Open Space": "bg-rose-100 text-rose-800",
    "default": "bg-gray-100 text-gray-800"
  };

  return (
    <div className="bg-white rounded-xl shadow-lg border border-gray-200 overflow-hidden">
      {/* Header */}
      <div className="px-6 py-5 border-b border-gray-200 bg-gradient-to-r from-purple-50 to-blue-50">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-800 flex items-center gap-3">
              <div className="bg-gradient-to-br from-purple-600 to-blue-600 text-white p-2 rounded-lg">
                <FiHome className="w-5 h-5" />
              </div>
              <span>Gestion des Bureaux</span>
            </h1>
            <p className="text-sm text-gray-600 mt-2">
              Visualisez et gérez l'ensemble des bureaux de l'établissement
            </p>
          </div>
          <div className="flex items-center gap-3">
          {/* Search input */}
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
                <span className="sr-only">Filtrer par type</span>
              </button>
  
              <div className="fixed z-50 hidden group-hover:block mt-1 w-56 rounded-md bg-white shadow-lg border border-gray-200 transform translate-x-[-50%]">
                <div className="py-1">
                  <Link
                    href="?"
                    className="block px-4 py-2 text-sm text-gray-700 hover:bg-blue-50"
                  >
                    Touts les types
                  </Link>
                  {Object.entries({
                    Seul: "Seul",
                    Binome: "Binome",
                  }).map(([value, label]) => (
                    <Link
                      key={value}
                      href={`?type=${value}`}
                      className={`block px-4 py-2 text-sm ${
                        searchParams.type === value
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
  
            {/* Add button - now properly aligned with filter */}
            <FormContainer table="Bureau" type="create" />
          </div>
        </div>
      </div>
    </div>

      {/* Cards Grid */}
      <div className="p-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {bureaux.map((bureau) => {
          const typeColor = typeColors[bureau.type as string] || typeColors["default"];
          return (
            <div
              key={bureau.idB}
              className="bg-white rounded-lg border border-gray-200 shadow-sm hover:shadow-md transition-shadow overflow-hidden group"
            >
              {/* Card Header */}
              <div className="bg-gradient-to-r from-gray-50 to-white px-4 py-3 border-b border-gray-200 flex justify-between items-center">
                <div className="flex items-center gap-2">
                  <FiHome className="text-purple-500 group-hover:text-purple-600 transition-colors" />
                  <h3 className="font-semibold text-gray-800 group-hover:text-purple-600 transition-colors">
                    Bureau {bureau.numero}
                  </h3>
                </div>
                <span className={`text-xs px-2 py-1 ${typeColor} rounded-full font-medium`}>
                  {bureau.type}
                </span>
              </div>

              {/* Card Body */}
              <div className="p-4">
                {/* Etablissement */}
                <div className="mb-4 flex items-start gap-2">
                  <FiMapPin className="text-emerald-500 mt-0.5 flex-shrink-0" />
                  <div>
                    <p className="text-xs text-gray-500 mb-1">Établissement</p>
                    <p className="text-sm font-medium text-gray-700">{bureau.etablissement.Nom}</p>
                  </div>
                </div>

                {/* Équipements */}
                <div className="mb-4">
                  <div className="flex items-center gap-2 text-gray-500 mb-2">
                    <FiCpu className="w-3.5 h-3.5 text-blue-500" />
                    <span className="text-xs">Équipements ({bureau.equipements.length})</span>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {bureau.equipements.length > 0 ? (
                      bureau.equipements.slice(0, 3).map((equipement) => (
                        <span
                          key={equipement.idEq}
                          className="inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs bg-blue-50 text-blue-700 border border-blue-100"
                        >
                          <FiHardDrive className="w-3 h-3" />
                          {equipement.type}
                        </span>
                      ))
                    ) : (
                      <span className="text-xs text-gray-400">Aucun équipement</span>
                    )}
                    {bureau.equipements.length > 3 && (
                      <span className="text-xs text-blue-600">
                        +{bureau.equipements.length - 3} autres
                      </span>
                    )}
                  </div>
                </div>

                {/* Personnel */}
                <div className="mb-4">
                  <div className="flex items-center gap-2 text-gray-500 mb-2">
                    <FiUsers className="w-3.5 h-3.5 text-amber-500" />
                    <span className="text-xs">Personnel ({bureau.users.length})</span>
                  </div>
                  {bureau.users.length > 0 ? (
                    <div className="flex items-center gap-2">
                      <div className="flex -space-x-2">
                        {bureau.users.slice(0, 3).map((user) => (
                          <div
                            key={user.id}
                            className="w-8 h-8 rounded-full bg-gradient-to-br from-purple-100 to-blue-100 flex items-center justify-center text-purple-700 text-xs font-medium border-2 border-white shadow-sm"
                          >
                            {user.nom.charAt(0)}
                          </div>
                        ))}
                      </div>
                      {bureau.users.length > 3 && (
                        <span className="text-xs text-purple-600">
                          +{bureau.users.length - 3} autres
                        </span>
                      )}
                    </div>
                  ) : (
                    <span className="text-xs text-gray-400">Aucun personnel</span>
                  )}
                </div>
              </div>

              {/* Card Footer */}
              <div className="px-4 py-3 bg-gray-50 border-t border-gray-200 flex justify-between items-center">
                
                {user?.publicMetadata.role == "directeur" && (
                  <div className="flex gap-2">
                    <FormContainer
                      table="Bureau"
                      type="update"
                      data={bureau}
                    />
                    <FormModel
                      table="Bureau"
                      type="delete"
                      id={bureau.idB}
                    />
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Pagination */}
      <div className="px-6 py-4 border-t border-gray-200 bg-gradient-to-r from-purple-50 to-blue-50">
        <Pagination page={p} count={count} />
      </div>
    </div>
  );
};

export default BureauPageList;