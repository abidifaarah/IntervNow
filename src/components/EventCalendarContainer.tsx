import EventCalendar from "./EventCalendar"
import EventList from "./EventList"

const EventCalendarContainer = async ({
  searchParams
}: {
  searchParams: { [key: string]: string | undefined }
}) => {
  const { date } = searchParams;

  return (
    <div className="bg-white p-4 flex flex-col md:flex-row gap-4 rounded-md shadow-sm">
    <div className="flex-1">
      <EventCalendar />
    </div>
    <div className="flex-1 flex flex-col">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-semibold">Interventions</h1>
      </div>
      <EventList dateParam={date} />
    </div>
  </div>
  )
}

export default EventCalendarContainer;