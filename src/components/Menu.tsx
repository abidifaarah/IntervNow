"use client";
import { useUser } from "@clerk/nextjs";
import Link from "next/link";
import Image from "next/image";
import { currentUser } from "@clerk/nextjs/server";
import { usePathname } from "next/navigation";
const roleDashboardPaths = {
  admin: "/dashboard/admin",
  responsable: "/dashboard/responsable",
  personnel: "/dashboard/personnel",
  technicien: "/dashboard/technicien",
  directeur: "/dashboard/directeur"
};

const menuItems = [
  {
    title: "MENU",
    items: [
      {
        icon: (
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
          </svg>
        ),
        label: "Acceuil",
        href: "dashboard",
        visible: ["admin","responsable", "personnel","technicien","directeur"],
        color: "text-blue-600 bg-blue-100"
      },
      {
        icon: (
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
          </svg>
        ),
        label: "Techniciens",
        href: "/dashboard/list/technicien",
        visible: ["admin", "directeur"],
        color: "text-purple-600 bg-purple-100"
      },
      {
        icon: (
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v3m0 0v3m0-3h3m-3 0H9m12 0a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        ),
        label: "Ajouter équipement",
        href: "/dashboard/list/ajouterEquipement",
        visible: ["personnel"],
        color: "text-green-600 bg-green-100"
      },
      {
        icon: (
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
          </svg>
        ),
        label: "Responsables",
        href: "/dashboard/list/responsable",
        visible: ["admin","directeur"],
        color: "text-red-600 bg-red-100"
      },
      {
        icon: (
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
          </svg>
        ),
        label: "Personnels",
        href: "/dashboard/list/employee",
        visible: ["admin","directeur"],
        color: "text-orange-600 bg-orange-100"
      },
      {
        icon: (
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
          </svg>
        ),
        label: "Directeurs",
        href: "/dashboard/list/directeur",
        visible: ["admin"],
        color: "text-green-600 bg-green-100"
      },
      {
        icon: (
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
          </svg>
        ),
        label: "Bureaux",
        href: "/dashboard/list/bureau",
        visible: ["directeur"],
        color: "text-indigo-600 bg-indigo-100"
      },
      {
        icon: (
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
          </svg>
        ),
        label: "Etablissements",
        href: "/dashboard/list/etablissements",
        visible: ["admin"],
        color: "text-pink-600 bg-pink-100"
      },
      {
        icon: (
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
          </svg>
        ),
        label: "Réclamations",
        href: "/dashboard/list/reclamation",
        visible: ["personnel", "responsable"],
        color: "text-yellow-600 bg-yellow-100"
      },
      {
        icon: (
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
          </svg>
        ),
        label: "Interventions",
        href: "/dashboard/list/intervention",
        visible: ["technicien", "responsable"],
        color: "text-teal-600 bg-teal-100"
      },
      {
        icon: (
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
          </svg>
        ),
        label: "Rapports",
        href: "/dashboard/list/rapports",
        visible: ["technicien", "responsable"],
        color: "text-cyan-600 bg-cyan-100"
      },
      {
        icon: (
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 8h14M5 8a2 2 0 110-4h14a2 2 0 110 4M5 8v10a2 2 0 002 2h10a2 2 0 002-2V8m-9 4h4" />
          </svg>
        ),
        label: "Equipements",
        href: "/dashboard/list/equipement",
        visible: ["responsable"],
        color: "text-gray-600 bg-gray-100"
      },
      {
        icon: (
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
          </svg>
        ),
        label: "Suivre état réclamation",
        href: "/dashboard/list/suivreEtatRec",
        visible: ["personnel"],
        color: "text-lime-600 bg-lime-100"
      },{
        icon: (
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
          </svg>
        ),
        label: "Suivre état intervention",
        href: "/dashboard/list/suivreEtatInterv",
        visible: ["responsable"],
        color: "text-lime-600 bg-lime-100"
      },
    ],
  }
];


// Update the Menu component render logic:
const Menu = () => {
  const { user } = useUser();
  const pathname = usePathname();
  const role = user?.publicMetadata?.role as string || '';

  if (!role) return (
    <div className="mt-4 flex items-center justify-center">
      <div className="animate-spin rounded-full h-8 w-8 border-4 border-t-blue-500 border-gray-200"></div>
    </div>
  );

  // Fonction pour obtenir le dashboard selon le rôle
  const getDashboardPath = () => {
    return roleDashboardPaths[role as keyof typeof roleDashboardPaths] || "/dashboard";
  };

  return (
    <div className="mt-4 px-2 space-y-2">
      {menuItems.map((group) => (
        <div className="flex flex-col gap-1" key={group.title}>
          <span className="hidden lg:block text-xs font-medium text-gray-400 uppercase tracking-wider px-3 py-2">
            {group.title}
          </span>
          {group.items.map((item) => {
            if (item.visible.includes(role)) {
              // Correction ici: utilisez le chemin du dashboard pour l'accueil
              const href = item.label === "Acceuil" 
                ? getDashboardPath()
                : item.href;
              
              const isActive = pathname === href || 
                (item.label === "Acceuil" && pathname.startsWith("/dashboard") && 
                 !pathname.includes("/list/"));

              return (
                <Link 
                  href={href}
                  key={item.label}
                  className={`flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all
                    ${isActive 
                      ? 'bg-blue-50 border-l-4 border-blue-500 text-blue-600 font-medium' 
                      : 'text-gray-600 hover:bg-gray-50 hover:translate-x-1'}`
                  }
                >
                  <div className={`p-2 rounded-lg ${item.color} ${isActive ? '!bg-blue-100' : ''}`}>
                    {item.icon}
                  </div>
                  <span className="hidden lg:block text-sm">{item.label}</span>
                </Link>
              );
            }
            return null;
          })}
        </div>
      ))}
    </div>
  );
};
export default Menu;