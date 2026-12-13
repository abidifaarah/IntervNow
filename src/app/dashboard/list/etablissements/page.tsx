import FormContainer from "@/components/FormContainer";
import FormModel from "@/components/FormModel";
import Pagination from "@/components/Pagination";
import Table from "@/components/Table";
import TableSearch from "@/components/TableSearch";
import prisma from "@/lib/prisma";
import { ITEM_PER_PAGE } from "@/lib/settings";
import { getUserInfo } from "@/lib/utils";
import { currentUser } from "@clerk/nextjs/server";
import { Etablissement, Prisma } from "@prisma/client";
import Image from "next/image";
import Link from "next/link";
import { FiFilter, FiEye, FiChevronDown } from "react-icons/fi";

type EtablissementList = Etablissement;

const columns = [
  {
    header: "Etablissement",
    accessor: "info",
    className: "min-w-[220px]",
  },
  {
    header: "Email",
    accessor: "Email",
    className: "hidden md:table-cell",
  },
  {
    header: "Adresse",
    accessor: "Adresse",
    className: "hidden lg:table-cell",
  },
  {
    header: "Region",
    accessor: "region",
    className: "hidden lg:table-cell",
  },
];

const EtablissementPageList = async ({
  searchParams,
}: {
  searchParams: { [key: string]: string | undefined };
}) => {
  const { role, currentUserId } = await getUserInfo();
  const user = await currentUser();

  const renderRow = (item: EtablissementList) => (
    <tr
      key={item.idE}
      className="border-b border-gray-100 hover:bg-gray-50 transition-colors group"
    >
      <td className="p-4">
        <div className="flex items-center gap-3">
          <div className="relative w-10 h-10 rounded-full overflow-hidden bg-gradient-to-br from-[#afbad4] to-[#57709d]">
            {item.Image ? (
              <Image
                src={item.Image}
                alt={item.Nom}
                fill
                className="object-cover"
              />
            ) : (
              <span className="absolute inset-0 flex items-center justify-center text-white font-medium">
                {item.Nom.charAt(0).toUpperCase()}
              </span>
            )}
          </div>
          <div className="flex flex-col">
            <h3 className="font-medium text-gray-900 group-hover:text-[#fc996e] transition-colors">
              {item.Nom}
            </h3>
          </div>
        </div>
      </td>
      <td className="hidden lg:table-cell p-4">
        <span className="text-sm text-[#57709d]">{item.Email}</span>
      </td>
      <td className="hidden lg:table-cell p-4 text-sm text-[#57709d]">
        {item.Adresse}
      </td>
      <td className="hidden lg:table-cell p-4">
        <span className="px-2 py-1 text-xs rounded-full bg-[#f2afa4] text-[#95483b]">
          {item.Region}
        </span>
      </td>
      <td className="p-4">
        <div className="flex items-center gap-2">
          {user?.publicMetadata.role == "admin" && (
            <>
              <FormModel table="Etablissement" type="update" data={item} />
              <FormModel table="Etablissement" type="delete" id={item.idE} />
            </>
          )}
        </div>
      </td>
    </tr>
  );

  const { page, search,region, ...queryParams } = searchParams;
  const p = page ? parseInt(page) : 1;

  const query: Prisma.EtablissementWhereInput = {};

  if (search) {
    query.OR = [
      { Nom: { contains: search, mode: "insensitive" } },
      { Email: { contains: search, mode: "insensitive" } },
    ];
  }

  if (region) {
    query.Region = { equals: region };
  }

    if (queryParams) {
      for (const [key, value] of Object.entries(queryParams)) {
        if (value !== undefined) {
          switch (key) {
            case "idE":
              query.idE = value;
              break;
          }
        }
      }
    }
  

  const [etablissements, count] = await prisma.$transaction([
    prisma.etablissement.findMany({
      where: query,
      take: ITEM_PER_PAGE,
      skip: (p - 1) * ITEM_PER_PAGE,
    }),
    prisma.etablissement.count({ where: query }),
  ]);

  return (
    <div className="bg-white rounded-xl shadow-md border border-gray-200 overflow-hidden">
    {/* Top Section */}
    <div className="px-6 py-4 border-b border-gray-100 bg-gradient-to-r from-[#fc996e]/5 to-white">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-xl font-semibold text-[#1c3464]">Établissements</h1>
          <p className="text-sm text-[#57709d]">
            Gérer et suivre tous les établissements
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
                <span className="sr-only">Filtrer par region</span>
              </button>
  
              <div className="fixed z-50 hidden group-hover:block mt-1 w-56 rounded-md bg-white shadow-lg border border-gray-200 transform translate-x-[-50%]">
                <div className="py-1">
                  <Link
                    href="?"
                    className="block px-4 py-2 text-sm text-gray-700 hover:bg-blue-50"
                  >
                    Toutes les regions
                  </Link>
                  {Object.entries({
                    Kef: "Kef",
                    Tabarka: "Tabarka",
                    Jendouba: "Jendouba",
                    Siliana: "Siliana",
                    Beja: "Beja",
                    Medjez_El_Bab: "Medjez El Bab",
                  }).map(([value, label]) => (
                    <Link
                      key={value}
                      href={`?region=${value}`}
                      className={`block px-4 py-2 text-sm ${
                        searchParams.region === value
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
            <FormContainer table="Etablissement" type="create" />
          </div>
        </div>
      </div>
    </div>

      {/* Tableau */}
      <div className="overflow-x-auto">
        <Table columns={columns} renderRow={renderRow} data={etablissements} />
      </div>

      {/* Pagination */}
      <div className="px-6 py-4 border-t border-gray-200 bg-blue-50/50">
        <Pagination page={p} count={count} />
      </div>
    </div>
  );
};

export default EtablissementPageList;