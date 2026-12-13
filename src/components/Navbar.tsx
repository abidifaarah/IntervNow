"use client";
import { UserButton } from "@clerk/nextjs";
import Image from "next/image";
import { useUser } from "@clerk/nextjs";
import NotificationFeed from "./NotificationFeed";

const Navbar = () => {
  const { user } = useUser();
  return (
    <div className='flex items-center justify-between px-6 py-3 bg-white border-b border-gray-100 shadow-sm'>
      {/* Search Bar */}
      <div className='hidden md:flex items-center'>
       
      </div>

      {/* Icons and User */}
      <div className='flex items-center gap-5'>

        <NotificationFeed />

        <div className="flex items-center gap-3">
          <div className="text-right hidden sm:block">
            <span className="text-sm font-medium text-gray-800 block leading-tight">
              {user?.fullName}
            </span>
            <span className="text-xs text-[#801721] font-medium capitalize">
              {user?.publicMetadata.role as string}
            </span>
          </div>
          
          <div >
            <UserButton appearance={{
              elements: {
                userButtonAvatarBox: "w-9 h-9",
                userButtonPopoverCard: "shadow-lg rounded-xl border border-gray-100"
              }
            }} />
          </div>
        </div>
      </div>
    </div>
  )
}

export default Navbar;