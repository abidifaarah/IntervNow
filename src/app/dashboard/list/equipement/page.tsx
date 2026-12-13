import FormContainer from "@/components/FormContainer";
import FormModel from "@/components/FormModel";
import Pagination from "@/components/Pagination";
import Table from "@/components/Table";
import TableSearch from "@/components/TableSearch";
import prisma from "@/lib/prisma";
import { ITEM_PER_PAGE } from "@/lib/settings";
import { getUserInfo } from "@/lib/utils";
import { currentUser } from "@clerk/nextjs/server";
import { Equipement, Prisma } from "@prisma/client";
import Image from "next/image";
import Link from "next/link";
import { FiFilter, FiEye, FiHardDrive, FiPrinter, FiMonitor, FiServer, FiLayers, FiBattery, FiAirplay, FiLink, FiWifi, FiPhone, FiVideo, FiHeadphones, FiMousePointer, FiChevronDown } from "react-icons/fi";

type EquipementList = Equipement & {
  bureau: {
    numero: String;
  }
};

const getEquipmentIcon = (type: string) => {
  switch(type.toLowerCase().replace(/_/g, ' ')) {
    case 'ordinateur de bureau':
    case 'ordinateur portable':
      return <FiHardDrive className="text-blue-500" size={18} />;
    
    case 'ecran moniteur':
      return <FiMonitor className="text-green-500" size={18} />;
    
    case 'imprimante':
    case 'photocopieur':
      return <FiPrinter className="text-purple-500" size={18} />;
    
    case 'souris et clavier':
      return <FiMousePointer className="text-orange-500" size={18} />;
    
    case 'casque audio et microphone':
      return <FiHeadphones className="text-pink-500" size={18} />;
    
    case 'webcam':
      return <FiVideo className="text-cyan-500" size={18} />;
    
    case 'telephone fixe':
      return <FiPhone className="text-teal-500" size={18} />;
    
    case 'routeur wifi':
    case 'switch reseau':
      return <FiWifi className="text-indigo-500" size={18} />;
    
    case 'cable ethernet':
      return <FiLink className="text-gray-600" size={18} />;
    
    case 'video projecteur':
      return <FiAirplay className="text-red-500" size={18} />;
    
    case 'onduleur':
      return <FiBattery className="text-yellow-500" size={18} />;
    
    case 'serveur':
      return <FiServer className="text-red-500" size={18} />;
    
    default:
      return <FiLayers className="text-gray-500" size={18} />;
  }
};

const columns = [
  {
    header: "Informations de l'équipement",
    accessor: "info",
    className: "min-w-[220px]",
  },
  {
    header: "Numéro de série",
    accessor: "NumeroSerie",
    className: "hidden md:table-cell",
  },
  {
    header: "Modèle",
    accessor: "Modèle",
    className: "hidden md:table-cell",
  },
  {
    header: "Bureau N°",
    accessor: "Bureau N°",
    className: "hidden lg:table-cell",
  },
];

const EquipementsPageList = async ({
  searchParams,
}: {
  searchParams: { [key: string]: string | undefined };
}) => {
  const { role, currentUserId } = await getUserInfo();
  const user = await currentUser();

  const renderRow = (item: EquipementList) => (
    <tr 
      key={item.idEq}  
      className="border-b border-gray-200 hover:bg-gray-50 transition-all duration-200 group hover:shadow-sm"
    >
      <td className="p-4">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-lg bg-gray-100 group-hover:bg-blue-50 transition-colors">
            {getEquipmentIcon(item.type)}
          </div>
          <div className="flex flex-col">
            <h3 className="font-medium text-gray-900 group-hover:text-blue-600 transition-colors flex items-center gap-2">
              {item.type}
              <span className="text-xs bg-blue-100 text-blue-800 px-2 py-1 rounded-full">
                #{item.idEq}
              </span>
            </h3>
          </div>
        </div>
      </td>
      <td className="hidden lg:table-cell p-4">
        <div className="flex items-center gap-2">
          <FiHardDrive className="text-gray-400" />
          <span className="text-sm text-gray-600 font-mono">{item.numero_serie}</span>
        </div>
      </td>
      <td className="hidden lg:table-cell p-4">
        <span className="text-sm text-gray-600 bg-gray-100 px-3 py-1 rounded-full">
          {item.modele}
        </span>
      </td>
      <td className="hidden lg:table-cell p-4">
        <div className="flex items-center gap-2">
          <span className={`px-3 py-1 rounded-full text-sm ${
            item.bureau?.numero 
              ? "bg-green-100 text-green-800" 
              : "bg-gray-100 text-gray-800"
          }`}>
            {item.bureau?.numero || "Non attribué"}
          </span>
        
       
        </div>
      </td>
    </tr>
  );


  const { page, search, type, ...queryParams } = searchParams;
  const p = page ? parseInt(page) : 1;
  const query: Prisma.EquipementWhereInput = {};

  if (search) {
    // Try to convert search string to number
    const searchNumber = Number(search);
    
    if (!isNaN(searchNumber)) {
      // If search is a valid number, do exact match
      query.numero_serie = { equals: searchNumber };
    } else {
      // If search is not a valid number, return empty results
      query.numero_serie = { equals: -1 }; // No matches since it's not a number
    }
  }

  if (type) {
    query.type = { equals: type };
  }

  if (queryParams) {
    for (const [key, value] of Object.entries(queryParams)) {
      if (value !== undefined) {
        switch (key) {
          case "numero":
            query.bureau = { numero: { equals: parseInt(value) } };
            break;
          case "numero_serie":
            query.numero_serie = { equals: parseInt(value) };
            break;
          case "idE":
            query.bureau = {
              etablissement: {
                idE: { equals: value },
              },
            };
            break;
        }
      }
    }
  }

  if (role === "personnel") {
    query.personnel = {
      userId: currentUserId,
    };
  } else if (role === "responsable") {
    const responsable = await prisma.user.findUnique({
      where: { id: currentUserId }
    });
    if (responsable?.idE) {
      query.bureau = {
        idE: responsable.idE,
      };
    }
  }

  const [equipements, count] = await prisma.$transaction([
    prisma.equipement.findMany({
      where: query,
      include: {
        bureau: {
          include: {
            etablissement: true,
          },
        },
      },
      take: ITEM_PER_PAGE,
      skip: (p - 1) * ITEM_PER_PAGE,
    }),
    prisma.equipement.count({ where: query }),
  ]);

  return (
    <div className="bg-white rounded-lg border border-gray-200 overflow-hidden shadow-sm hover:shadow-md transition-shadow">
      {/* Header with technical aesthetic */}
      <div className="px-6 py-4 border-b border-gray-200 bg-gradient-to-r from-blue-50 to-gray-50">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h1 className="text-xl font-bold text-gray-800 flex items-center gap-2">
              <FiServer className="text-blue-600" />
              Inventaire des Équipements
            </h1>
            <p className="text-sm text-gray-600 mt-1">
              {count} équipements enregistrés dans le système
            </p>
          </div>
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative">
              <TableSearch  />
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
                    Touts les types
                  </Link>
                  {Object.entries({
                    Ordinateur_de_bureau : "Ordinateur de bureau",
                    Ordinateur_portable : "Ordinateur portable",
                    Ecran_Moniteur : "Ecran Moniteur",
                    Imprimante : "Imprimante",
                    Souris_et_Clavier : "Souris et Clavier",
                    Photocopieur : "Photocopieur",
                    Casque_audio_et_microphone : "Casque",
                    Webcam : "Webcam",
                    Telephone_fixe : "Telephone fixe",
                    Routeur_WiFi : "Routeur WiFi",
                    Switch_reseau : "Switch reseau",
                    Cable_ethernet : "Cable ethernet",
                    Video_projecteur : "Video projecteur",
                    Onduleur : "Onduleur",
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
              {user?.publicMetadata.role == "personnel" && (
                <FormContainer table="Equipement" type="create" />
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Liste */}
      <div className="overflow-x-auto">
        <Table columns={columns} renderRow={renderRow} data={equipements} />
      </div>

      {/* Pagination */}
      <div className="px-6 py-4 border-t border-gray-100 bg-gray-50">
        <Pagination page={p} count={count} />
      </div>
    </div>
  );
};

export default EquipementsPageList;