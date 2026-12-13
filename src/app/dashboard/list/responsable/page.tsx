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
  FiMail,
  FiKey,
  FiBriefcase,
  FiHome,
  FiChevronDown,
  FiUsers,
  FiSearch,
  FiUserCheck,
  FiShield,
} from "react-icons/fi";

type ResponsableList = User & {
  responsable: {
    service: String;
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
    icon: <FiUserCheck className="mr-2 text-[#811720]" />,
  },
  {
    header: "Email",
    accessor: "Email",
    className: "hidden md:table-cell w-1/4 min-w-[180px]",
    icon: <FiMail className="mr-2 text-[#811720]" />,
  },
  {
    header: "Mot de passe",
    accessor: "Mot de passe",
    className: "hidden lg:table-cell w-1/6 min-w-[140px]",
    icon: <FiKey className="mr-2 text-amber-700" />,
  },
  {
    header: "Service",
    accessor: "Service",
    className: "hidden lg:table-cell w-1/4 min-w-[160px]",
    icon: <FiBriefcase className="mr-2 text-amber-700" />,
  },
  {
    header: "Bureau",
    accessor: "Bureau",
    className: "hidden lg:table-cell w-1/6 min-w-[120px]",
    icon: <FiHome className="mr-2 text-amber-700" />,
  },
];

// Composant client pour le dropdown de filtrage
const FilterDropdown = ({ searchParams }: { searchParams: any }) => {
  return (
    <div className="relative group">
      <button className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white border border-stone-200 hover:border-[#811720]/30 hover:bg-rose-50/50 transition-all duration-200 text-stone-700 shadow-sm whitespace-nowrap hover:shadow-md">
        <FiFilter className="w-4 h-4 text-[#811720]" />
        <span className="text-sm font-medium">Filtrer</span>
        <FiChevronDown className="w-4 h-4 transition-transform group-hover:rotate-180 duration-200 text-stone-500" />
      </button>

      {/* Menu dropdown avec focus-within pour maintenir l'ouverture */}
      <div className="absolute top-full right-0 mt-2 w-80 opacity-0 invisible group-hover:opacity-100 group-hover:visible group-focus-within:opacity-100 group-focus-within:visible transition-all duration-200 z-[100]">
        <div className="bg-white rounded-xl shadow-xl border border-stone-200 overflow-hidden backdrop-blur-sm">
          <div className="p-1">
            <div className="px-4 py-3 text-xs font-semibold text-stone-500 uppercase tracking-wider border-b border-stone-100 bg-stone-50/50">
              Filtrer par service
            </div>
            <Link
              href="?"
              className="flex items-center gap-3 px-4 py-3 text-sm text-stone-700 hover:bg-stone-50 rounded-lg transition-colors mt-2 mx-2 focus:bg-stone-50 focus:outline-none"
            >
              <div className="w-2.5 h-2.5 bg-stone-400 rounded-full" />
              <span className="font-medium">Tous les services</span>
            </Link>
            {Object.entries({
              Ressources_Humaines: {
                label: "Ressources Humaines",
                color: "bg-[#811720]"
              },
              Juridique_et_Conformite: {
                label: "Juridique et Conformité", 
                color: "bg-indigo-600"
              },
              Comptabilite: {
                label: "Comptabilité",
                color: "bg-emerald-600"
              },
              Support_et_Maintenance_IT: {
                label: "Support et Maintenance IT",
                color: "bg-amber-600"
              },
              Securite_Informatique: {
                label: "Sécurité informatique",
                color: "bg-rose-600"
              },
            }).map(([value, {label, color}]) => (
              <Link
                key={value}
                href={`?service=${value}`}
                className={`flex items-center gap-3 px-4 py-3 text-sm rounded-lg transition-colors mx-2 focus:bg-stone-50 focus:outline-none ${
                  searchParams.service === value
                    ? "bg-[#811720]/10 text-[#811720] font-semibold border border-[#811720]/20"
                    : "text-stone-700 hover:bg-stone-50"
                }`}
              >
                <div className={`w-2.5 h-2.5 ${color} rounded-full shadow-sm`} />
                <span className="font-medium">{label}</span>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

const ResponsablePageList = async ({
  searchParams,
}: {
  searchParams: { [key: string]: string | undefined };
}) => {
  const { role, currentUserId } = await getUserInfo();
  const user = await currentUser();

  const renderRow = (item: ResponsableList) => (
    <tr
      key={item.id}
      className="group border-b border-stone-100 hover:bg-gradient-to-r hover:from-[#811720]/5 hover:to-rose-50/30 transition-all duration-300 ease-out hover:shadow-sm"
    >
      <td className="p-6">
        <div className="flex items-center gap-4">
          <div className="relative">
            <div className="w-3 h-12 rounded-full bg-gradient-to-b from-[#811720] to-[#a01d2a] group-hover:from-[#a01d2a] group-hover:to-[#811720] transition-all duration-300 shadow-sm" />
            <div className="absolute -top-1 -left-1 w-5 h-5 rounded-full bg-[#811720]/20 group-hover:bg-[#811720]/30 transition-colors duration-300 opacity-0 group-hover:opacity-100" />
          </div>
          <div className="flex flex-col">
            
            <span className=" text-stone-800 font-normal  tracking-wide flex items-center gap-1">
              {item.nom}
            </span>
          </div>
        </div>
      </td>
      <td className="hidden md:table-cell p-6">
        <div className="flex items-center text-sm text-stone-600 group-hover:text-stone-700 transition-colors duration-300">
          <div className="flex items-center justify-center w-9 h-9 rounded-xl bg-[#811720]/10 group-hover:bg-[#811720]/20 transition-colors duration-300 mr-3 shadow-sm">
            <FiMail className="text-[#811720] w-4 h-4" />
          </div>
          <span className="font-medium">{item.email}</span>
        </div>
      </td>
      <td className="hidden lg:table-cell p-6">
        <div className="flex items-center text-sm text-stone-600 group-hover:text-stone-700 transition-colors duration-300">
          <div className="flex items-center justify-center w-9 h-9 rounded-xl bg-amber-50 group-hover:bg-amber-100 transition-colors duration-300 mr-3 shadow-sm">
            <FiKey className="text-amber-700 w-4 h-4" />
          </div>
          <span className="font-mono text-xs bg-stone-100 px-3 py-1.5 rounded-lg group-hover:bg-stone-200 transition-colors duration-300 border border-stone-200">
            {item.mot_de_passe }
          </span>
        </div>
      </td>
      <td className="hidden lg:table-cell p-6">
        <div className="flex items-center text-sm text-stone-600 group-hover:text-stone-700 transition-colors duration-300">
          <div className="flex items-center justify-center w-9 h-9 rounded-xl bg-rose-50 group-hover:bg-rose-100 transition-colors duration-300 mr-3 shadow-sm">
            <FiBriefcase className="text-rose-700 w-4 h-4" />
          </div>
          <span className="inline-flex items-center px-3 py-1.5 rounded-full text-xs font-semibold bg-[#811720]/10 text-[#811720] group-hover:bg-[#811720]/20 transition-colors duration-300 border border-[#811720]/20 shadow-sm">
            {item.responsable?.service}
          </span>
        </div>
      </td>
      <td className="hidden lg:table-cell p-6">
        <div className="flex items-center text-sm text-stone-600 group-hover:text-stone-700 transition-colors duration-300">
          <div className="flex items-center justify-center w-9 h-9 rounded-xl bg-emerald-50 group-hover:bg-emerald-100 transition-colors duration-300 mr-3 shadow-sm">
            <FiHome className="text-emerald-700 w-4 h-4" />
          </div>
          <span className="font-medium">
            {item.bureau?.numero ? (
              <span className="inline-flex items-center px-3 py-1.5 rounded-lg text-xs font-semibold bg-emerald-50 text-emerald-700 group-hover:bg-emerald-100 transition-colors duration-300 border border-emerald-200 shadow-sm">
               {item.bureau.numero}
              </span>
            ) : (
              <span className="inline-flex items-center px-3 py-1.5 rounded-lg text-xs font-semibold bg-stone-100 text-stone-600 group-hover:bg-stone-200 transition-colors duration-300 border border-stone-200">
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
              <FormContainer table="Responsable" type="update" data={item} />
              <FormModel table="Responsable" type="delete" id={item.id} />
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
    role: "Responsable",
    responsable: { isNot: null },
  };

  if (search) {
    query.OR = [
      { nom: { contains: search, mode: "insensitive" } },
      { email: { contains: search, mode: "insensitive" } },
    ];
  }

  // Correction du filtrage par service
  if (queryParams.service) {
    query.responsable = {
      ...query.responsable,
      is: {
        service: { equals: queryParams.service },
      }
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
  if (role === "directeur") {
    const directeur = await prisma.user.findUnique({
      where: { id: currentUserId },
      select: { idE: true },
    });
    if (directeur?.idE) {
      query.idE = directeur.idE;
    }
  }

  const [responsables, count] = await prisma.$transaction([
    prisma.user.findMany({
      where: query,
      include: {
        responsable: {
          select: {
            service: true,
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
      orderBy: { nom: 'asc' },
    }),
    prisma.user.count({
      where: query,
    }),
  ]);

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
      {/* Header */}
      <div className="px-8 py-6 border-b border-stone-200/60 bg-gradient-to-r from-stone-50/80 to-rose-50/50">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-stone-900 flex items-center gap-3">
              <div className="bg-gradient-to-br from-[#811720] to-[#a01d2a] text-white p-2.5 rounded-xl shadow-lg">
                <FiUsers className="w-5 h-5" />
              </div>
              <span className="bg-gradient-to-r from-stone-900 to-stone-700 bg-clip-text text-transparent">
                Gestion des Responsables
              </span>
              <span className="bg-[#811720]/10 text-[#811720] text-sm font-semibold px-3 py-1.5 rounded-full border border-[#811720]/20 shadow-sm">
                {count}
              </span>
            </h1>
            <p className="text-sm text-stone-600 mt-2 font-medium">
              Visualisez et gérez l'ensemble des responsables de votre établissement
            </p>
            {/* Indicateur de filtre actif */}
            {searchParams.service && (
              <div className="mt-3 flex items-center gap-2">
                <span className="text-xs text-stone-500 font-medium">Filtré par:</span>
                <span className="inline-flex items-center px-3 py-1.5 rounded-full text-xs font-semibold bg-[#811720]/10 text-[#811720] border border-[#811720]/20 shadow-sm">
                  {Object.entries({
                    Ressources_Humaines: "Ressources Humaines",
                    Juridique_et_Conformite: "Juridique et Conformité",
                    Comptabilite: "Comptabilité",
                    Support_et_Maintenance_IT: "Support et Maintenance IT",
                    Securite_Informatique: "Sécurité informatique",
                  }).find(([key]) => key === searchParams.service)?.[1]}
                </span>
                <Link
                  href="?"
                  className="text-xs text-[#811720] hover:text-[#a01d2a] underline font-semibold transition-colors"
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
            <div className="flex items-center gap-3 relative z-50">
              {/* Filtre par service */}
              <FilterDropdown searchParams={searchParams} />

              {/* Bouton d'ajout */}
              {user?.publicMetadata.role == "directeur" && (
                <div className="relative z-50">
                  <FormContainer table="Responsable" type="create" />
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Tableau */}
      <div className="overflow-x-auto">
        <div className="min-w-full">
          <Table columns={columns} renderRow={renderRow} data={responsables} />
        </div>
      </div>

      {/* Pagination */}
      <div className="px-8 py-5 border-t border-stone-200/60 bg-gradient-to-r from-stone-50/50 to-rose-50/30">
        <Pagination page={p} count={count} />
      </div>
    </div>
  );
};

export default ResponsablePageList;