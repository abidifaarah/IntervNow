
export const ITEM_PER_PAGE = 5

type RouteAccessMap ={
    [key: string]: string[];
};


export const routeAccessMap: RouteAccessMap = {
    "/dashboard/admin(.*)" : ["admin"],
    "/dashboard/responsable(.*)" : ["responsable"],
    "/dashboard/technicien(.*)" : ["technicien"],
    "/dashboard/personnel(.*)" : ["personnel"],
    "/dashboard/directeur(.*)" : ["directeur"],
    "/dashboard/list/etablissement(.*)" : ["admin"],
    "/dashboard/list/bureau(.*)" : ["directeur"],
    "/dashboard/list/responsable(.*)" : ["admin", "directeur"],
    "/dashboard/list/equipement(.*)" : ["responsable"],
    "/dashboard/list/suivreEtatRec(.*)" : ["responsable", "personnel"],
    "/dashboard/list/suivreEtatInterv(.*)" : ["responsable", "technicien"],
    "/dashboard/list/ajouterEquipement(.*)" : ["personnel"],
    "/dashboard/list/technicien(.*)" : ["admin", "responsable", "directeur"],
    "/dashboard/list/personnel(.*)" : ["admin", "directeur"],
    "/dashboard/list/directeur(.*)" : ["admin"],
    "/dashboard/list/reclamation(.*)" : ["responsable", "personnel"],
    "/dashboard/list/intervention(.*)" : ["responsable", "technicien"],
    "/dashboard/list/rapports(.*)" : ["responsable", "technicien"],
    "/dashboard/list/equipements(.*)" : ["responsable", "personnel"],









}