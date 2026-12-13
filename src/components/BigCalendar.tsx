"use client";
import { Calendar, momentLocalizer, Views } from "react-big-calendar";
import moment from "moment";
import "react-big-calendar/lib/css/react-big-calendar.css";
import { useState } from "react";
import { View } from "react-big-calendar";

const localizer = momentLocalizer(moment);

interface CalendarEvent {
  id: string;
  title: string;
  start: Date;
  end: Date;
  technicien: string;
  technicienId: string;
}

interface BigCalendarProps {
  data: {
    idInterv: string;
    Titre: string;
    dateInt: Date;
    technicien: {
      id: string;
      user: {
        id: string;
        nom: string;
      };
    };
  }[];
  technicians?: {
    id: string;
    nom: string;
  }[];
}

const BigCalendar = ({ data, technicians }: BigCalendarProps) => {
  const [view, setView] = useState<View>(Views.WORK_WEEK);
  const [selectedTechnician, setSelectedTechnician] = useState<string | null>(null);

  // Transform data into calendar events format
  const events = data.map((intervention) => {
    const date = new Date(intervention.dateInt);
    date.setHours(9, 0, 0, 0); // Default to 9AM
    
    return {
      id: intervention.idInterv,
      title: intervention.Titre,
      start: date,
      end: new Date(date.getTime() + 60 * 60 * 1000), // 1 hour duration
      technicien: intervention.technicien.user.nom,
      technicienId: intervention.technicien.id
    };
  });

  // Filter events based on selected technician
  const filteredEvents = selectedTechnician
    ? events.filter(event => event.technicienId === selectedTechnician)
    : events;

  const handleOnChangeView = (selectedView: View) => {
    setView(selectedView);
  };

  return (
    <div className="h-full flex flex-col gap-2">
      {technicians && technicians.length > 0 && (
        <div className="flex flex-wrap gap-2 mb-4">
          <button
            className={`px-4 py-2 rounded-md ${
              !selectedTechnician 
                ? 'bg-blue-500 text-white' 
                : 'bg-gray-100 hover:bg-gray-200'
            }`}
            onClick={() => setSelectedTechnician(null)}
          >
            All
          </button>
          {technicians.map(tech => (
            <button
              key={tech.id}
              className={`px-4 py-2 rounded-md ${
                selectedTechnician === tech.id 
                  ? 'bg-blue-500 text-white' 
                  : 'bg-gray-100 hover:bg-gray-200'
              }`}
              onClick={() => setSelectedTechnician(tech.id)}
            >
              {tech.nom}
            </button>
          ))}
        </div>
      )}
      
      <Calendar
        localizer={localizer}
        events={filteredEvents}
        startAccessor="start"
        endAccessor="end"
        views={["work_week", "day"]}
        view={view}
        style={{ height: "calc(100% - 50px)" }}
        onView={handleOnChangeView}
        min={new Date(2025, 1, 0, 8, 0, 0)}
        max={new Date(2025, 1, 0, 18, 0, 0)}
        eventPropGetter={() => ({
          style: {
            backgroundColor: "#3b82f6",
            color: "white",
            borderRadius: "4px",
          },
        })}
      />
    </div>
  );
};

export default BigCalendar;