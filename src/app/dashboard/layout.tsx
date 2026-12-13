import Link from "next/link";
import Image from "next/image";
import Menu from "@/components/Menu";
import Navbar from "@/components/Navbar";

import { ToastContainer } from'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

export default function DashboardLayout({
    children,
  }: Readonly<{
    children: React.ReactNode;
  }>) {
    return <div className="h-screen flex">
      {/*LEFT*/}
      <div className="w-[14%] md:w-[8%] lg:w-[16%] xl:w-[14%] p-4">
        <Link href ="/" className="items-center justify-center lg:justify-start ">
        <Image src="/logo.png" alt="logo" width={300} height={300}/>
        </Link>
      
      <Menu/>
      </div>  
      {/*RIGHT*/}
      <div className="w-[86%] md:w-[92%] lg:w-[84%] xl:w-[86%] bg-[#F7F8FA] overflow-scroll">
        <Navbar/>
        {children} <ToastContainer  position="bottom-right" theme="dark"/>

      </div>
    </div>
  }