import CountChart from "@/components/CountChart"
import EfficiencyChart from "@/components/EfficiencyChart"
import StatisticsSummary from "@/components/StatisticsSummary"
import { currentUser } from "@clerk/nextjs/server"
import Link from "next/link"
import { BarChart3, TrendingUp, Calendar, Eye } from "lucide-react"
import StatisticsDashboard from "@/components/StatisticsDashboard"

const DirecteurPage = async () => {
  const user = await currentUser();
  const idE = user?.publicMetadata.idE as string;
  
  return (
    <div className='p-4 flex gap-4 flex-col'>
      {/* Header Section */}
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Director Dashboard</h1>
          <p className="text-gray-600">Overview of your establishment's performance</p>
        </div>
      
      </div>


      {/* Main Content Grid */}
      <div className='flex gap-4 flex-col xl:flex-row'>
        
        {/* Left Column - Charts */}
        <div className='w-full xl:w-2/3 flex flex-col gap-6'>
          
          {/* First Row - Count and Intervention Charts */}
          <div className="flex gap-4 flex-col lg:flex-row">
            <div className="w-full lg:w-[430px]">
              <div className="bg-white rounded-lg shadow-lg p-4 h-[700px]">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-semibold text-gray-900">Count Overview</h3>
                  <TrendingUp className="h-5 w-5 text-blue-600" />
                </div>
                <CountChart />
              </div>
            </div>
            
           
          </div>

          {/* Second Row - Additional Charts */}
          <div className="flex gap-4 flex-col lg:flex-row">
            <div className="w-full">
                <EfficiencyChart />
            </div>
            
          </div>
        </div>

        {/* Right Column - Stats and Quick Actions */}
        <div className='w-full flex flex-col gap-6'>
          <StatisticsDashboard/>
        </div>
      </div>
    </div>
  )
}

export default DirecteurPage