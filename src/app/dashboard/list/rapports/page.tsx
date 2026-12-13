import FormContainer from "@/components/FormContainer";
import FormModel from "@/components/FormModel";
import Pagination from "@/components/Pagination";
import TableSearch from "@/components/TableSearch";
import prisma from "@/lib/prisma";
import { ITEM_PER_PAGE } from "@/lib/settings";
import { getUserInfo } from "@/lib/utils";
import { currentUser } from "@clerk/nextjs/server";
import { Prisma, Rapport } from "@prisma/client";
import Link from "next/link";
import { FiFilter, FiPlus, FiFileText, FiDownload, FiTool } from "react-icons/fi";

type RapportList = Rapport & {
  technicien: {
    user: {
      nom: string;
      imageUrl?: string;
    }
  },
  intervention: {
    Titre: string;
    dateInt: Date;
  },
};

const RapportPageList = async ({
  searchParams,
}: {
  searchParams: { [key: string]: string | undefined };
}) => {
  const { role, currentUserId } = await getUserInfo();
  const user = await currentUser();

  const renderReportCard = (item: RapportList) => (
    <div key={item.idRap} className="bg-white rounded-lg border border-gray-200 overflow-hidden shadow-sm hover:shadow-md transition-all duration-200 h-full flex flex-col">
      {/* Document header */}
      <div className="bg-gray-50 px-5 py-4 border-b border-gray-200 flex items-center gap-3">
        <div className={`p-2 rounded-lg ${item.fileUrl ? 'bg-emerald-100 text-emerald-600' : 'bg-amber-100 text-amber-600'}`}>
          <FiFileText className="w-5 h-5" />
        </div>
        <div className="min-w-0">
          <h3 className="font-semibold text-gray-900 truncate">{item.Titre}</h3>
          <p className="text-xs text-gray-500">
            {new Date(item.date).toLocaleDateString('fr-FR')}
          </p>
        </div>
      </div>

      {/* Document content */}
      <div className="p-5 flex-grow">
        {/* Intervention info */}
        <div className="mb-4">
          <p className="text-xs font-medium text-gray-500 uppercase tracking-wider mb-1">Intervention</p>
          <div className="flex items-center gap-2">
            <FiTool className="w-4 h-4 text-blue-500 flex-shrink-0" />
            <p className="font-medium text-gray-800 truncate">{item.intervention.Titre}</p>
          </div>
        </div>

        {/* Technician info */}
        <div className="mb-4">
          <p className="text-xs font-medium text-gray-500 uppercase tracking-wider mb-1">Technicien</p>
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 flex-shrink-0">
              <span className="text-sm font-medium">
                {item.technicien.user.nom.charAt(0).toUpperCase()}
              </span>
            </div>
            <p className="font-medium text-gray-800 truncate">{item.technicien.user.nom}</p>
          </div>
        </div>
      </div>

      {/* Document footer */}
      <div className="px-5 py-3 border-t border-gray-100 bg-gray-50">
        <div className="flex items-center justify-between">
          <span className={`text-xs font-medium px-2 py-1 rounded-full ${item.fileUrl ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'}`}>
            {item.fileUrl ? 'Document joint' : 'En attente'}
          </span>
          
          {item.fileUrl && (
            <Link
              href={item.fileUrl}
              download
              className="p-2 rounded-lg bg-blue-100 hover:bg-blue-200 transition-colors text-blue-700"
              title="Télécharger"
            >
              <FiDownload className="w-4 h-4" />
            </Link>
          )}
        </div>
      </div>
    </div>
  );

  const { page, search, ...queryParams } = searchParams;
  const p = page ? parseInt(page) : 1;
  const query: Prisma.RapportWhereInput = {};

  if (search) {
    query.OR = [
      { intervention : { Titre: { contains: search, mode: "insensitive" }} },
      { technicien : {
        user :
        { nom: { contains: search, mode: "insensitive" }}} },

    ];
  }

  if (queryParams) {
    for (const [key, value] of Object.entries(queryParams)) {
      if (value !== undefined) {
        switch (key) {
          case "idInterv":
            query.idInterv = { equals: value };
            break;
          case "idTechnicien":
            query.idTechnicien = { equals: value };
            break;
          case "idE":
            query.technicien = {
              user: {
                etablissement: {
                  idE: { equals: value },
                },
              },
            };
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
      where: { id: currentUserId }
    });
    if (responsable?.idE) {
      query.etablissement = {
        idE: responsable.idE,
      };
    }
  }

  const [rapports, count] = await prisma.$transaction([
    prisma.rapport.findMany({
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
        intervention: {
          select: {
            idInterv: true,
            Titre: true,
          },
        }
      },
      take: ITEM_PER_PAGE,
      skip: (p - 1) * ITEM_PER_PAGE,
    }),
    prisma.rapport.count({ where: query }),
  ]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
      {/* Header */}
      <div className="px-6 py-5 border-b border-gray-100 bg-gradient-to-r from-blue-50 to-white">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
              <h1 className="text-2xl font-bold text-gray-900">Rapports Techniques</h1>
              <p className="text-gray-500 mt-1">
                Consultation des rapports d'intervention
              </p>
            </div>
            
            <div className="flex flex-col sm:flex-row gap-3">
              <div className="relative flex-1 min-w-[200px]">
                <TableSearch />
              </div>
              
              <div className="flex items-center gap-2">
               
                
                {role === "technicien" && (
                  <FormContainer
                    table="Rapport" 
                    type="create" 
                  />
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Reports Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
        {rapports.map(renderReportCard)}
      </div>

      {/* Pagination */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200/70 p-4">
        <Pagination page={p} count={count} />
      </div>
    </div>
  );
};

export default RapportPageList;