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
import Link from "next/link";
import { FiEye, FiFilter, FiUser, FiKey, FiMail, FiHome, FiBriefcase, FiPlus } from "react-icons/fi";

type DirecteurList = User & {
  etablissement: {
    Nom: String;
  };
  bureau: {
    numero: String;
  };
};

const columns = [
  {
    header: "Informations",
    accessor: "info",
    className: "min-w-[220px]",
  },
  {
    header: "Email",
    accessor: "email",
    className: "hidden md:table-cell",
    icon: <FiMail className="mr-1" />,
  },
  {
    header: "Mot de passe",
    accessor: "Mot de passe",
    className: "hidden lg:table-cell",
    icon: <FiKey className="mr-1" />,
  },
  {
    header: "Bureau",
    accessor: "Bureau",
    className: "hidden lg:table-cell",
    icon: <FiBriefcase className="mr-1" />,
  },
  {
    header: "Établissement",
    accessor: "Etablissement",
    className: "hidden lg:table-cell",
    icon: <FiHome className="mr-1" />,
  },
];

const DirecteurPageList = async ({
  searchParams,
}: {
  searchParams: { [key: string]: string | undefined };
}) => {
  const { role, currentUserId } = await getUserInfo();
  const user = await currentUser();

  const renderRow = (item: DirecteurList) => (
    <tr
      key={item.id}
      className="border-b border-gray-100 hover:bg-gray-50 transition-colors group"
    >
      <td className="p-4">
        <div className="flex items-center gap-3">
          <div 
            className="w-2 h-10 rounded-full bg-[#811720]"
          />
          <div className="flex flex-col">
            <h3 className="font-medium text-gray-900 group-hover:text-[#811720] transition-colors duration-300">
              {item.nom}
            </h3>
           
          </div>
        </div>
      </td>

      <td className="hidden md:table-cell p-4">
        <div className="flex items-center text-sm text-gray-600">
          <FiMail className="mr-2 text-[#811720]" />
          {item.email}
        </div>
      </td>
      
      <td className="hidden lg:table-cell p-4">
        <div className="flex items-center text-sm text-gray-600">
          <FiKey className="mr-2 text-[#811720]" />
          {item.mot_de_passe}
        </div>
      </td>
      
      <td className="hidden lg:table-cell p-4">
        <div className="flex items-center text-sm text-gray-600">
          <FiBriefcase className="mr-2 text-[#811720]" />
          {item.bureau?.numero || "Non assigné"}
        </div>
      </td>
      
      <td className="hidden lg:table-cell p-4">
        <div className="flex items-center text-sm text-gray-600">
          <FiHome className="mr-2 text-[#811720]" />
          {item.etablissement?.Nom || "Non assigné"}
        </div>
      </td>

      <td className="p-4">
        <div className="flex items-center gap-2">

          {user?.publicMetadata.role == "admin" && (
            <>
              <FormContainer table="Directeur" type="update" data={item} />
              <FormModel table="Directeur" type="delete" id={item.id} />
            </>
          )}
        </div>
      </td>
    </tr>
  );

  const { page, search, ...queryParams } = searchParams;
  const p = page ? parseInt(page) : 1;

 const query: Prisma.UserWhereInput = {
    role: "Directeur",
    directeur: { isNot: null },
  };
  
  if (search) {
    query.OR = [
      { nom: { contains: search, mode: "insensitive" } },
      { email: { contains: search, mode: "insensitive" } },
      {etablissement : {
        Nom : { contains : search, mode: "insensitive" }
      }
      }
    ];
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



  const [directeurs, count] = await prisma.$transaction([
    prisma.user.findMany({
      where: query,
      include: {
        etablissement: {
          select: { Nom: true },
        },
        bureau: {
          select: { numero: true },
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
    <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
      {/* Enhanced Header */}
      <div className="px-6 py-5 border-b border-gray-100 bg-white relative overflow-hidden">
        {/* Decorative elements */}
        <div className="absolute top-0 left-0 w-full h-full opacity-5">
          <div className="absolute top-0 right-0 w-32 h-32 bg-[#811720] rounded-full transform translate-x-16 -translate-y-16"></div>
          <div className="absolute bottom-0 left-0 w-40 h-40 bg-[#811720] rounded-full transform -translate-x-20 translate-y-20"></div>
        </div>
        
        <div className="relative z-10 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
              <span className="bg-[#811720] text-white p-2 rounded-lg">
                <FiUser className="w-5 h-5" />
              </span>
              <span>Gestion des Directeurs</span>
            </h1>
            <p className="text-sm text-gray-600 mt-2 ml-1">
              Visualisez et gérez l'ensemble des directeurs de votre établissement
            </p>
          </div>
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative">
              <TableSearch />
            </div>
            <div className="flex items-center gap-2">
              {user?.publicMetadata.role == "admin" && (
                <FormContainer table="Directeur" type="create"/>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Table Container */}
      <div className="overflow-x-auto">
        <div className="min-w-full">
          <Table columns={columns} renderRow={renderRow} data={directeurs} />
        </div>
      </div>

      {/* Pagination */}
      <div className="px-6 py-4 border-t border-gray-100 bg-gray-50/50">
        <Pagination page={p} count={count} />
      </div>
    </div>
  );
};

export default DirecteurPageList;